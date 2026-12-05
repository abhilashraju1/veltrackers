import { requireAuthSecret, verifyAdminToken } from './auth';

export const STAFF_ROLES = [
  'OWNER_ADMIN',
  'PLATFORM_ADMIN',
  'OFFICE_ADMIN',
  'INSTALLER_OWN',
] as const;

export type StaffRole = (typeof STAFF_ROLES)[number];

export type Permission =
  | 'crm:read'
  | 'crm:write'
  | 'products:read_drafts'
  | 'products:create'
  | 'products:edit'
  | 'products:delete'
  | 'products:stock_toggle'
  | 'installations:read_all'
  | 'installations:read_assigned'
  | 'installations:allocate'
  | 'installations:update_status'
  | 'installations:finish'
  | 'fleet:read_live';

const ROLE_PERMISSIONS: Record<StaffRole, ReadonlySet<Permission>> = {
  OWNER_ADMIN: new Set<Permission>([
    'crm:read',
    'crm:write',
    'products:read_drafts',
    'products:create',
    'products:edit',
    'products:delete',
    'products:stock_toggle',
    'installations:read_all',
    'installations:read_assigned',
    'installations:allocate',
    'installations:update_status',
    'installations:finish',
    'fleet:read_live',
  ]),
  PLATFORM_ADMIN: new Set<Permission>([
    'crm:read',
    'crm:write',
    'products:read_drafts',
    'products:create',
    'products:edit',
    'products:delete',
    'products:stock_toggle',
    'installations:read_all',
    'installations:read_assigned',
    'installations:allocate',
    'installations:update_status',
    'installations:finish',
    'fleet:read_live',
  ]),
  OFFICE_ADMIN: new Set<Permission>([
    'crm:read',
    'crm:write',
    'products:read_drafts',
    'products:create',
    'products:edit',
    'products:stock_toggle',
    'installations:read_all',
    'installations:read_assigned',
    'installations:allocate',
    'installations:update_status',
    'installations:finish',
    'fleet:read_live',
  ]),
  INSTALLER_OWN: new Set<Permission>([
    'installations:read_assigned',
    'installations:update_status',
    'installations:finish',
  ]),
};

export interface AuthenticatedStaff {
  id: string;
  email: string;
  name: string;
  role: StaffRole;
}

export function isRecognisedRole(role: string): role is StaffRole {
  return (STAFF_ROLES as readonly string[]).includes(role);
}

export function hasPermission(role: StaffRole, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.has(permission) ?? false;
}

export async function authenticateStaffFromDb(
  db: D1Database,
  authHeader: string | undefined,
  secret?: string,
): Promise<{ status: 'ok'; staff: AuthenticatedStaff } | { status: 'unauthenticated' } | { status: 'forbidden'; message: string }> {
  const tokenPayload = await verifyAdminToken(authHeader, secret);
  if (!tokenPayload) {
    return { status: 'unauthenticated' };
  }

  const dbUser = await db
    .prepare('SELECT id, email, name, role FROM users WHERE id = ?')
    .bind(tokenPayload.id)
    .first<{ id: string; email: string; name: string; role: string }>();

  if (!dbUser || dbUser.email.toLowerCase() !== tokenPayload.email.toLowerCase()) {
    return { status: 'unauthenticated' };
  }

  if (!isRecognisedRole(dbUser.role)) {
    return { status: 'forbidden', message: 'Forbidden: Unrecognised staff role' };
  }

  return {
    status: 'ok',
    staff: {
      id: dbUser.id,
      email: dbUser.email,
      name: dbUser.name,
      role: dbUser.role,
    },
  };
}

export function canAccessInstallation(
  staff: AuthenticatedStaff,
  job: { installer?: string | null },
): boolean {
  if (hasPermission(staff.role, 'installations:read_all')) {
    return true;
  }
  if (staff.role === 'INSTALLER_OWN') {
    return Boolean(job?.installer && staff.name && job.installer === staff.name);
  }
  return false;
}

// --- Scoped Customer Access Tokens (Stateless HMAC-SHA256) ---

export interface CustomerAccessScope {
  typ: 'customer_access';
  bookingId?: string;
  quoteId?: string;
  invoiceId?: string;
  iat: number;
  exp: number;
}

const CUSTOMER_TOKEN_TTL_MS = 30 * 86400 * 1000;

function toBase64Url(bytes: Uint8Array): string {
  let str = '';
  for (let i = 0; i < bytes.length; i++) str += String.fromCharCode(bytes[i]);
  return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(input: string): Uint8Array<ArrayBuffer> {
  const pad = input.length % 4 === 0 ? '' : '='.repeat(4 - (input.length % 4));
  const b64 = input.replace(/-/g, '+').replace(/_/g, '/') + pad;
  const bin = atob(b64);
  const out = new Uint8Array(new ArrayBuffer(bin.length));
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export async function signCustomerAccessToken(
  scope: { bookingId?: string; quoteId?: string; invoiceId?: string },
  secret?: string,
  ttlMs: number = CUSTOMER_TOKEN_TTL_MS,
): Promise<string> {
  const validSecret = requireAuthSecret(secret);
  const now = Date.now();
  const payload: CustomerAccessScope = {
    typ: 'customer_access',
    ...scope,
    iat: now,
    exp: now + ttlMs,
  };
  const encoded = toBase64Url(new TextEncoder().encode(JSON.stringify(payload)));
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(validSecret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(encoded));
  return `${encoded}.${toBase64Url(new Uint8Array(sig))}`;
}

export async function verifyCustomerAccessToken(
  token: string | undefined,
  secret?: string,
): Promise<CustomerAccessScope | null> {
  if (!token || typeof token !== 'string') return null;
  let validSecret: string;
  try {
    validSecret = requireAuthSecret(secret);
  } catch {
    return null;
  }
  const clean = token.startsWith('Bearer ') ? token.slice(7).trim() : token.trim();
  const parts = clean.split('.');
  if (parts.length !== 2 || !parts[0] || !parts[1]) return null;
  const [encoded, sigB64] = parts;

  try {
    const key = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(validSecret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify'],
    );
    const valid = await crypto.subtle.verify(
      'HMAC',
      key,
      fromBase64Url(sigB64),
      new TextEncoder().encode(encoded),
    );
    if (!valid) return null;

    const payload = JSON.parse(new TextDecoder().decode(fromBase64Url(encoded))) as Partial<CustomerAccessScope>;
    const now = Date.now();
    if (
      !payload ||
      payload.typ !== 'customer_access' ||
      typeof payload.iat !== 'number' ||
      typeof payload.exp !== 'number' ||
      !Number.isFinite(payload.iat) ||
      !Number.isFinite(payload.exp) ||
      payload.iat > now + 60_000 ||
      now > payload.exp ||
      (!payload.bookingId && !payload.quoteId && !payload.invoiceId)
    ) {
      return null;
    }
    return payload as CustomerAccessScope;
  } catch {
    return null;
  }
}
