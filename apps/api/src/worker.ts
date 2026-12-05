import { OpenAPIHono, createRoute, z } from '@hono/zod-openapi';
import { Scalar } from '@scalar/hono-api-reference';
import { cors } from 'hono/cors';
import {
  AuthConfigError,
  requireAuthSecret,
  signAdminToken,
  verifyPassword,
  verifyPasswordConstantTimeFallback,
} from './auth';
import {
  AuthenticatedStaff,
  authenticateStaffFromDb,
  canAccessInstallation,
  hasPermission,
  signCustomerAccessToken,
  verifyCustomerAccessToken,
} from './authz';
import { buildSyntheticDemoTelemetry } from './fleet-demo';
import { authenticateDeviceRequest, validateTelemetryTimestamp } from './fleet-device-auth';
import { resolveAuthoritativeProductPrice } from './pricing';
import { recordNotificationSafely } from './notifications';

type Bindings = {
  DB: D1Database;
  ALLOWED_ORIGINS?: string;
  AUTH_SECRET?: string;
  DEVICE_CREDENTIALS_JSON?: string;
  STRIPE_WEBHOOK_SECRET?: string;
};

type Variables = {
  staff?: AuthenticatedStaff;
};

const app = new OpenAPIHono<{ Bindings: Bindings; Variables: Variables }>();

app.use('*', async (c, next) => {
  const allowed = c.env.ALLOWED_ORIGINS
    ? c.env.ALLOWED_ORIGINS.split(',').map((s) => s.trim()).filter(Boolean)
    : ['*'];
  const corsMiddleware = cors({
    origin: (origin) => {
      if (allowed.includes('*')) return origin || '*';
      return allowed.includes(origin) ? origin : allowed[0];
    },
    credentials: true,
    allowHeaders: ['Content-Type', 'Authorization', 'X-Customer-Token', 'X-Device-Key'],
    allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  });
  return corsMiddleware(c, next);
});

app.use('*', async (c, next) => {
  await next();
  c.header('X-Content-Type-Options', 'nosniff');
  c.header('Referrer-Policy', 'strict-origin-when-cross-origin');
  const p = c.req.path;
  if (p.startsWith('/api/crm/') || p.startsWith('/api/auth/')) {
    c.header('Cache-Control', 'no-store');
  }
});

// Protect admin & CRM routes (fail closed if AUTH_SECRET is missing/invalid)
app.use('/api/*', async (c, next) => {
  const path = c.req.path;
  const method = c.req.method;
  if (method === 'OPTIONS') return next();

  const isAdminRoute =
    path.startsWith('/api/crm/') ||
    (path.startsWith('/api/products') && method !== 'GET') ||
    (path.startsWith('/api/enquiries/') && path.endsWith('/accept')) ||
    path.startsWith('/api/quotations/') ||
    path.startsWith('/api/installations/') ||
    path.startsWith('/api/follow-ups/');

  if (isAdminRoute) {
    const authResult = await authenticateStaffFromDb(
      c.env.DB,
      c.req.header('Authorization'),
      c.env.AUTH_SECRET,
    );
    if (authResult.status === 'unauthenticated') {
      return c.json({ message: 'Unauthorized: Staff authentication required' }, 401);
    }
    if (authResult.status === 'forbidden') {
      return c.json({ message: authResult.message }, 403);
    }
    c.set('staff', authResult.staff);
  }
  return next();
});

async function authorizeCustomerOrStaff(
  c: any,
  expected: { bookingId?: string; quoteId?: string; invoiceId?: string },
): Promise<{ authorized: true } | { authorized: false; status: 401 | 403; message: string }> {
  const authHeader = c.req.header('Authorization');
  const rawCustomerToken = c.req.query('token') || c.req.header('X-Customer-Token');

  if (!rawCustomerToken && authHeader) {
    const staffResult = await authenticateStaffFromDb(c.env.DB, authHeader, c.env.AUTH_SECRET);
    if (staffResult.status === 'ok') {
      if (hasPermission(staffResult.staff.role, 'crm:read')) {
        return { authorized: true };
      }
      return { authorized: false, status: 403, message: 'Forbidden: Staff role lacks customer record permission' };
    }
  }

  const candidate = rawCustomerToken || authHeader;
  const scope = await verifyCustomerAccessToken(candidate, c.env.AUTH_SECRET);
  if (!scope) {
    return {
      authorized: false,
      status: 401,
      message: 'Unauthorized: Valid customer access token or staff session required',
    };
  }

  if (expected.bookingId && scope.bookingId === expected.bookingId) return { authorized: true };
  if (expected.quoteId && scope.quoteId === expected.quoteId) return { authorized: true };
  if (
    expected.invoiceId &&
    (scope.invoiceId === expected.invoiceId ||
      (expected.quoteId && scope.quoteId === expected.quoteId) ||
      (expected.bookingId && scope.bookingId === expected.bookingId))
  ) {
    return { authorized: true };
  }

  return {
    authorized: false,
    status: 403,
    message: 'Forbidden: Access token does not match the requested record',
  };
}

function mapProductRow(row: any, includeInternalCost = false) {
  const qtyOnHand = Number(row.qty_on_hand ?? (row.in_stock ? 12 : 0));
  const reservedQty = Number(row.reserved_qty ?? 0);
  const availableQty = Math.max(0, qtyOnHand - reservedQty);
  const base: Record<string, any> = {
    id: row.id,
    sku: row.sku,
    slug: row.slug,
    name: row.name,
    brand: row.brand,
    category: row.category,
    itemType: row.item_type || (row.install_required ? 'SERVICE' : 'GOODS'),
    status: row.status || 'ACTIVE',
    unit: row.unit || 'pcs',
    installRequired: Boolean(row.install_required),
    certification: row.certification,
    inStock: Boolean(row.in_stock) && availableQty > 0,
    qtyOnHand,
    reservedQty,
    availableQty,
    reorderPoint: Number(row.reorder_point ?? 3),
    dailyCapacity: Number(row.daily_capacity ?? 4),
    sellPrice: row.sell_price,
    wasPrice: row.was_price ?? undefined,
    fittingFee: row.fitting_fee,
    fittingMinutes: row.fitting_minutes,
    subscriptionPlan: row.subscription_plan,
    warrantyMonths: row.warranty_months,
    summary: row.summary,
    features: JSON.parse(row.features_json || '[]'),
    specs: row.specs_json ? JSON.parse(row.specs_json) : undefined,
    whatsInBox: row.whats_in_box_json ? JSON.parse(row.whats_in_box_json) : [],
    images: row.images_json ? JSON.parse(row.images_json) : [row.image_url],
    imageUrl: row.image_url,
  };
  if (includeInternalCost) {
    base.costPrice = row.cost_price;
  }
  return base;
}

async function addAudit(db: D1Database, actor: string, action: string, entity: string, detail: string) {
  await db
    .prepare('INSERT INTO audit_logs (id, actor, action, entity, detail, time) VALUES (?, ?, ?, ?, ?, ?)')
    .bind(`aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`, actor, action, entity, detail, new Date().toISOString())
    .run();
}

async function logEmail(db: D1Database, toEmail: string, subject: string, body: string, type: string) {
  return recordNotificationSafely(db, toEmail, subject, body, type);
}

app.openapi(
  createRoute({
    method: 'get',
    path: '/api/health',
    tags: ['System'],
    summary: 'Health check',
    responses: {
      200: {
        description: 'Service healthy',
        content: {
          'application/json': {
            schema: z.object({
              status: z.string(),
              service: z.string(),
              database: z.string(),
              timestamp: z.string(),
            }),
          },
        },
      },
    },
  }),
  (c) =>
    c.json({
      status: 'ok',
      service: 'veltrackers-cloudflare-hono-api',
      database: 'cloudflare-d1',
      timestamp: new Date().toISOString(),
    }),
);

app.openapi(
  createRoute({
    method: 'post',
    path: '/api/auth/login',
    tags: ['Auth'],
    summary: 'Staff CRM login',
    request: {
      body: {
        content: {
          'application/json': {
            schema: z.object({ email: z.string().email(), password: z.string().min(1) }),
          },
        },
      },
    },
    responses: {
      200: { description: 'Authenticated' },
      401: { description: 'Invalid credentials' },
      500: { description: 'Authentication service misconfigured' },
    },
  }),
  async (c) => {
    let secret: string;
    try {
      secret = requireAuthSecret(c.env.AUTH_SECRET);
    } catch (err) {
      if (err instanceof AuthConfigError) {
        return c.json({ message: 'Authentication service is not configured' }, 500);
      }
      throw err;
    }

    const { email, password } = c.req.valid('json');
    const row = await c.env.DB.prepare(
      'SELECT id, email, name, role, password FROM users WHERE LOWER(email) = LOWER(?)',
    )
      .bind(email.trim())
      .first<{ id: string; email: string; name: string; role: string; password: string }>();

    if (!row) {
      await verifyPasswordConstantTimeFallback(password);
      return c.json({ message: 'Invalid email or password' }, 401);
    }

    const validPassword = await verifyPassword(password, row.password);
    if (!validPassword) {
      return c.json({ message: 'Invalid email or password' }, 401);
    }

    const user = { id: row.id, email: row.email, name: row.name, role: row.role };
    await addAudit(c.env.DB, user.email, 'LOGIN', 'User', `Role ${user.role} signed in`);
    const token = await signAdminToken(user, secret);
    return c.json({ token, user }, 200);
  },
);

app.openapi(
  createRoute({
    method: 'get',
    path: '/api/products',
    tags: ['Products & Inventory'],
    summary: 'List products with URL-synced filters',
    request: {
      query: z.object({
        install: z.string().optional(),
        brand: z.string().optional(),
        category: z.string().optional(),
        cert: z.string().optional(),
        inStock: z.string().optional(),
        make: z.string().optional(),
        q: z.string().optional(),
        includeDraft: z.string().optional(),
      }),
    },
    responses: { 200: { description: 'Product list' } },
  }),
  async (c) => {
    const { install, brand, category, cert, inStock, make, q, includeDraft } = c.req.valid('query');
    const staffAuth = await authenticateStaffFromDb(
      c.env.DB,
      c.req.header('Authorization'),
      c.env.AUTH_SECRET,
    );
    const isAuthorizedAdmin =
      staffAuth.status === 'ok' && hasPermission(staffAuth.staff.role, 'products:read_drafts');
    const allowDrafts = includeDraft === 'true' && isAuthorizedAdmin;

    const res = await c.env.DB.prepare('SELECT * FROM products').all();
    let all = (res.results || []).map((r: any) => mapProductRow(r, isAuthorizedAdmin));
    if (!allowDrafts) {
      all = all.filter((p) => p.status === 'ACTIVE');
    }

    let items = [...all];
    if (install === 'with') items = items.filter((p) => p.installRequired);
    if (install === 'without') items = items.filter((p) => !p.installRequired);
    if (brand && brand !== 'ALL') items = items.filter((p) => p.brand === brand);
    if (category && category !== 'ALL') items = items.filter((p) => p.category === category);
    if (cert && cert !== 'ALL') items = items.filter((p) => p.certification.includes(cert));
    if (inStock === 'true') items = items.filter((p) => p.inStock);
    if (inStock === 'false') items = items.filter((p) => !p.inStock);
    if (make && make !== 'ALL') items = items.filter((p) => p.specs?.compatibleMakes?.includes(make));
    if (q && q.trim()) {
      const needle = q.trim().toLowerCase();
      items = items.filter(
        (p) =>
          p.name.toLowerCase().includes(needle) ||
          p.brand.toLowerCase().includes(needle) ||
          p.category.toLowerCase().includes(needle) ||
          p.summary.toLowerCase().includes(needle) ||
          p.sku.toLowerCase().includes(needle),
      );
    }

    return c.json({
      total: items.length,
      withoutInstallCount: all.filter((p) => !p.installRequired).length,
      withInstallCount: all.filter((p) => p.installRequired).length,
      items,
    });
  },
);

app.openapi(
  createRoute({
    method: 'get',
    path: '/api/products/{slug}',
    tags: ['Products & Inventory'],
    summary: 'Get single product by slug',
    request: { params: z.object({ slug: z.string() }) },
    responses: { 200: { description: 'Product' }, 404: { description: 'Not found' } },
  }),
  async (c) => {
    const { slug } = c.req.valid('param');
    const row = (await c.env.DB.prepare('SELECT * FROM products WHERE slug = ?').bind(slug).first()) as any;
    if (!row) return c.json({ message: 'Product not found' }, 404);

    const staffAuth = await authenticateStaffFromDb(
      c.env.DB,
      c.req.header('Authorization'),
      c.env.AUTH_SECRET,
    );
    const isAuthorizedAdmin =
      staffAuth.status === 'ok' && hasPermission(staffAuth.staff.role, 'products:read_drafts');
    if ((row.status || 'ACTIVE') !== 'ACTIVE' && !isAuthorizedAdmin) {
      return c.json({ message: 'Product not found' }, 404);
    }
    return c.json(mapProductRow(row, isAuthorizedAdmin), 200);
  },
);

app.openapi(
  createRoute({
    method: 'post',
    path: '/api/products',
    tags: ['Products & Inventory'],
    summary: 'Create inventory item / service / bundle',
    request: {
      body: {
        content: {
          'application/json': {
            schema: z.object({
              name: z.string().min(2),
              sku: z.string().optional(),
              brand: z.string().optional(),
              category: z.string().optional(),
              itemType: z.enum(['GOODS', 'SERVICE', 'BUNDLE']).optional(),
              status: z.enum(['ACTIVE', 'DRAFT']).optional(),
              unit: z.string().optional(),
              installRequired: z.boolean().optional(),
              fittingMinutes: z.number().optional(),
              qtyOnHand: z.number().int().min(0).optional(),
              reorderPoint: z.number().int().min(0).optional(),
              dailyCapacity: z.number().int().min(1).optional(),
              costPrice: z.number().min(0).optional(),
              sellPrice: z.number().positive().optional(),
              wasPrice: z.number().nullable().optional(),
              inStock: z.boolean().optional(),
              subscriptionPlan: z.string().optional(),
              warrantyMonths: z.number().int().min(0).optional(),
              certification: z.string().optional(),
              summary: z.string().optional(),
              imageUrl: z.string().optional(),
              images: z.array(z.string()).optional(),
            }),
          },
        },
      },
    },
    responses: { 200: { description: 'Created' }, 403: { description: 'Forbidden' }, 409: { description: 'Duplicate SKU' } },
  }),
  async (c) => {
    const staff = c.get('staff')!;
    if (!hasPermission(staff.role, 'products:create')) {
      return c.json({ message: 'Forbidden: Role cannot create products' }, 403);
    }
    const b = c.req.valid('json');
    const id = `prod-custom-${Date.now()}`;
    const sku = (b.sku || '').trim() || `VT-${Date.now().toString().slice(-4)}`;
    const dupSku = await c.env.DB.prepare('SELECT id FROM products WHERE sku = ?').bind(sku).first();
    if (dupSku) {
      return c.json({ message: `A product with SKU '${sku}' already exists` }, 409);
    }
    const slug = `${b.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}-${Date.now().toString().slice(-3)}`;
    const sellPrice = Number(b.sellPrice ?? 159);
    const qtyOnHand = b.qtyOnHand ?? (b.inStock === false ? 0 : 10);
    const primaryImage = b.imageUrl || b.images?.[0] || '/images/products/magnetic-pod.png';
    const imagesJson = JSON.stringify(b.images && b.images.length > 0 ? b.images : [primaryImage]);

    await c.env.DB.prepare(
      `INSERT INTO products (
        id, sku, slug, name, brand, category, item_type, status, unit, install_required, certification, in_stock,
        qty_on_hand, reserved_qty, reorder_point, daily_capacity,
        cost_price, sell_price, was_price, fitting_fee, fitting_minutes, subscription_plan,
        warranty_months, summary, features_json, specs_json, whats_in_box_json, images_json, image_url
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
      .bind(
        id,
        sku,
        slug,
        b.name,
        b.brand || 'TrackerShop',
        b.category || 'Magnetic GPS',
        b.itemType || (b.installRequired ? 'SERVICE' : 'GOODS'),
        b.status || 'ACTIVE',
        b.unit || 'pcs',
        b.installRequired ? 1 : 0,
        b.certification || 'UKCA / CE / RED',
        qtyOnHand > 0 ? 1 : 0,
        qtyOnHand,
        0,
        b.reorderPoint ?? 3,
        b.dailyCapacity ?? 4,
        b.costPrice ?? Math.round(sellPrice * 0.55),
        sellPrice,
        b.wasPrice ?? null,
        b.installRequired ? 80 : 0,
        b.fittingMinutes ?? (b.installRequired ? 90 : 0),
        b.subscriptionPlan || '£9.99/mo',
        b.warrantyMonths ?? 24,
        b.summary || `${b.name} added via VELTRACKERS Inventory console.`,
        JSON.stringify(['4G LTE UK/EU', 'Live GPS', 'App & Web Portal']),
        JSON.stringify({
          battery: '4G Hardware',
          ipRating: 'IP67',
          network: '4G LTE UK/EU',
          dimensions: 'Standard',
          compatibleMakes: ['All Vehicles'],
        }),
        JSON.stringify([`${b.name} Unit`, 'Pre-Installed SIM', 'VELTRACKERS Warranty']),
        imagesJson,
        primaryImage,
      )
      .run();

    await addAudit(c.env.DB, staff.email, 'CREATE_PRODUCT', 'Product', `Added ${sku} (${b.name})`);
    const created = await c.env.DB.prepare('SELECT * FROM products WHERE id = ?').bind(id).first();
    return c.json(mapProductRow(created, true), 200);
  },
);

app.openapi(
  createRoute({
    method: 'put',
    path: '/api/products/{id}',
    tags: ['Products & Inventory'],
    summary: 'Update inventory item (synced live to storefront)',
    request: {
      params: z.object({ id: z.string() }),
      body: {
        content: {
          'application/json': {
            schema: z.object({
              name: z.string().optional(),
              brand: z.string().optional(),
              category: z.string().optional(),
              itemType: z.enum(['GOODS', 'SERVICE', 'BUNDLE']).optional(),
              status: z.enum(['ACTIVE', 'DRAFT']).optional(),
              unit: z.string().optional(),
              installRequired: z.boolean().optional(),
              qtyOnHand: z.number().int().min(0).optional(),
              reorderPoint: z.number().int().min(0).optional(),
              dailyCapacity: z.number().int().min(1).optional(),
              fittingMinutes: z.number().int().min(0).optional(),
              costPrice: z.number().min(0).optional(),
              sellPrice: z.number().positive().optional(),
              wasPrice: z.number().nullable().optional(),
              subscriptionPlan: z.string().optional(),
              warrantyMonths: z.number().int().min(0).optional(),
              certification: z.string().optional(),
              summary: z.string().optional(),
              imageUrl: z.string().optional(),
              images: z.array(z.string()).optional(),
            }),
          },
        },
      },
    },
    responses: { 200: { description: 'Updated' }, 400: { description: 'Invalid stock or pricing' }, 403: { description: 'Forbidden' }, 404: { description: 'Not found' } },
  }),
  async (c) => {
    const staff = c.get('staff')!;
    if (!hasPermission(staff.role, 'products:edit')) {
      return c.json({ message: 'Forbidden: Role cannot edit products' }, 403);
    }
    const { id } = c.req.valid('param');
    const b = c.req.valid('json');
    const row = (await c.env.DB.prepare('SELECT * FROM products WHERE id = ?').bind(id).first()) as any;
    if (!row) return c.json({ message: 'Product not found' }, 404);

    const reserved = Number(row.reserved_qty || 0);
    const qty = b.qtyOnHand !== undefined ? b.qtyOnHand : Number(row.qty_on_hand);
    if (qty < reserved) {
      return c.json(
        { message: `Cannot reduce quantity on hand (${qty}) below reserved quantity (${reserved})` },
        400,
      );
    }
    const inStock = qty > reserved ? 1 : 0;
    const nextImagesJson = b.images !== undefined ? JSON.stringify(b.images) : null;

    await c.env.DB.prepare(
      `UPDATE products SET
        name = COALESCE(?, name),
        brand = COALESCE(?, brand),
        category = COALESCE(?, category),
        item_type = COALESCE(?, item_type),
        status = COALESCE(?, status),
        unit = COALESCE(?, unit),
        install_required = COALESCE(?, install_required),
        qty_on_hand = ?,
        in_stock = ?,
        reorder_point = COALESCE(?, reorder_point),
        daily_capacity = COALESCE(?, daily_capacity),
        fitting_minutes = COALESCE(?, fitting_minutes),
        cost_price = COALESCE(?, cost_price),
        sell_price = COALESCE(?, sell_price),
        was_price = ?,
        subscription_plan = COALESCE(?, subscription_plan),
        warranty_months = COALESCE(?, warranty_months),
        certification = COALESCE(?, certification),
        summary = COALESCE(?, summary),
        image_url = COALESCE(?, image_url),
        images_json = COALESCE(?, images_json)
      WHERE id = ?`,
    )
      .bind(
        b.name ?? null,
        b.brand ?? null,
        b.category ?? null,
        b.itemType ?? null,
        b.status ?? null,
        b.unit ?? null,
        b.installRequired !== undefined ? (b.installRequired ? 1 : 0) : null,
        qty,
        inStock,
        b.reorderPoint ?? null,
        b.dailyCapacity ?? null,
        b.fittingMinutes ?? null,
        b.costPrice ?? null,
        b.sellPrice ?? null,
        b.wasPrice !== undefined ? b.wasPrice : row.was_price,
        b.subscriptionPlan ?? null,
        b.warrantyMonths ?? null,
        b.certification ?? null,
        b.summary ?? null,
        b.imageUrl ?? null,
        nextImagesJson,
        id,
      )
      .run();

    await addAudit(c.env.DB, staff.email, 'UPDATE_PRODUCT', 'Product', `Updated ${row.sku}`);
    const updated = await c.env.DB.prepare('SELECT * FROM products WHERE id = ?').bind(id).first();
    return c.json(mapProductRow(updated, true), 200);
  },
);

app.openapi(
  createRoute({
    method: 'delete',
    path: '/api/products/{id}',
    tags: ['Products & Inventory'],
    summary: 'Delete inventory item',
    request: { params: z.object({ id: z.string() }) },
    responses: { 200: { description: 'Deleted' }, 403: { description: 'Forbidden' }, 404: { description: 'Not found' } },
  }),
  async (c) => {
    const staff = c.get('staff')!;
    if (!hasPermission(staff.role, 'products:delete')) {
      return c.json({ message: 'Forbidden: Role cannot delete products' }, 403);
    }
    const { id } = c.req.valid('param');
    const row = (await c.env.DB.prepare('SELECT * FROM products WHERE id = ?').bind(id).first()) as any;
    if (!row) return c.json({ message: 'Product not found' }, 404);
    const bookingRef = (await c.env.DB.prepare('SELECT COUNT(*) as cnt FROM bookings WHERE product_id = ?')
      .bind(id)
      .first()) as { cnt: number } | null;
    if (Number(row.reserved_qty || 0) > 0 || (bookingRef?.cnt || 0) > 0) {
      return c.json(
        { message: 'Cannot delete product with active reservations or existing bookings. Archive to DRAFT instead.' },
        409,
      );
    }
    await c.env.DB.prepare('DELETE FROM products WHERE id = ?').bind(id).run();
    await addAudit(c.env.DB, staff.email, 'DELETE_PRODUCT', 'Product', `Deleted ${row.sku}`);
    return c.json({ deleted: true, id }, 200);
  },
);

app.openapi(
  createRoute({
    method: 'patch',
    path: '/api/products/{id}/toggle-stock',
    tags: ['Products & Inventory'],
    summary: 'Toggle product in-stock status',
    request: { params: z.object({ id: z.string() }) },
    responses: { 200: { description: 'Toggled' }, 403: { description: 'Forbidden' }, 404: { description: 'Not found' } },
  }),
  async (c) => {
    const staff = c.get('staff')!;
    if (!hasPermission(staff.role, 'products:stock_toggle')) {
      return c.json({ message: 'Forbidden: Role cannot modify stock' }, 403);
    }
    const { id } = c.req.valid('param');
    const row = (await c.env.DB.prepare('SELECT * FROM products WHERE id = ?').bind(id).first()) as any;
    if (!row) return c.json({ message: 'Product not found' }, 404);
    const nextStock = row.in_stock ? 0 : 1;
    const reserved = Number(row.reserved_qty || 0);
    if (!nextStock && reserved > 0) {
      return c.json(
        { message: `Cannot mark product out of stock while ${reserved} unit(s) are reserved` },
        400,
      );
    }
    const nextQty = nextStock ? Math.max(5, Number(row.qty_on_hand || 0)) : 0;
    await c.env.DB.prepare('UPDATE products SET in_stock = ?, qty_on_hand = ? WHERE id = ?')
      .bind(nextStock, nextQty, id)
      .run();
    await addAudit(c.env.DB, staff.email, 'TOGGLE_STOCK', 'Product', `${row.sku} inStock=${Boolean(nextStock)}`);
    const updated = await c.env.DB.prepare('SELECT * FROM products WHERE id = ?').bind(id).first();
    return c.json(mapProductRow(updated, true), 200);
  },
);

app.openapi(
  createRoute({
    method: 'get',
    path: '/api/availability',
    tags: ['Bookings & Availability'],
    summary: 'Check product stock & fitting slot availability for a date',
    request: {
      query: z.object({
        productId: z.string(),
        date: z.string().optional(),
      }),
    },
    responses: { 200: { description: 'Availability' }, 404: { description: 'Product not found' } },
  }),
  async (c) => {
    const { productId, date } = c.req.valid('query');
    const targetDate = date || new Date(Date.now() + 86400000).toISOString().slice(0, 10);
    const row = (await c.env.DB.prepare('SELECT * FROM products WHERE id = ? OR slug = ?').bind(productId, productId).first()) as any;
    if (!row || (row.status || 'ACTIVE') !== 'ACTIVE') return c.json({ message: 'Product not found' }, 404);

    const p = mapProductRow(row);
    const bookedRes = await c.env.DB.prepare(
      "SELECT slot_time FROM bookings WHERE slot_date = ? AND status != 'CANCELLED'",
    )
      .bind(targetDate)
      .all();
    const bookedTimes = (bookedRes.results || []).map((r: any) => r.slot_time);
    const allSlots = ['09:00', '11:30', '14:00', '16:30'].slice(0, p.dailyCapacity);
    const openSlots = allSlots.filter((s) => !bookedTimes.includes(s));

    return c.json({
      productId: p.id,
      date: targetDate,
      inStock: p.inStock,
      availableQty: p.availableQty,
      dailyCapacity: p.dailyCapacity,
      fittingMinutes: p.fittingMinutes,
      slotsAvailable: p.installRequired ? openSlots : ['Next-Day Courier Dispatch'],
      isBookable: p.inStock && (!p.installRequired || openSlots.length > 0),
    });
  },
);

app.openapi(
  createRoute({
    method: 'get',
    path: '/api/quotes/{id}',
    tags: ['CRM'],
    summary: 'Get public quotation details',
    request: { params: z.object({ id: z.string() }) },
    responses: { 200: { description: 'Quote' }, 404: { description: 'Not found' } },
  }),
  async (c) => {
    c.header('Cache-Control', 'no-store');
    const { id } = c.req.valid('param');
    const authz = await authorizeCustomerOrStaff(c, { quoteId: id });
    if (!authz.authorized) {
      return c.json({ message: authz.message }, authz.status);
    }
    const q = (await c.env.DB.prepare('SELECT * FROM quotations WHERE id = ?').bind(id).first()) as any;
    if (!q) return c.json({ message: 'Quotation not found' }, 404);
    const inv = (await c.env.DB.prepare('SELECT id FROM invoices WHERE quote_id = ? ORDER BY issued_at DESC LIMIT 1')
      .bind(id)
      .first()) as any;
    return c.json({ ...q, invoiceId: inv?.id ?? null }, 200);
  },
);

app.openapi(
  createRoute({
    method: 'patch',
    path: '/api/enquiries/{id}/accept',
    tags: ['CRM'],
    summary: 'Accept lead/enquiry before quoting',
    request: { params: z.object({ id: z.string() }) },
    responses: { 200: { description: 'Accepted' }, 404: { description: 'Not found' } },
  }),
  async (c) => {
    const staff = c.get('staff')!;
    if (!hasPermission(staff.role, 'crm:write')) {
      return c.json({ message: 'Forbidden: Role cannot accept enquiries' }, 403);
    }
    const { id } = c.req.valid('param');
    const enq = await c.env.DB.prepare('SELECT * FROM enquiries WHERE id = ?').bind(id).first();
    if (!enq) return c.json({ message: 'Enquiry not found' }, 404);
    await c.env.DB.prepare("UPDATE enquiries SET status = 'ACCEPTED' WHERE id = ?").bind(id).run();
    await addAudit(c.env.DB, staff.email, 'ACCEPT_LEAD', 'Enquiry', `${id} accepted`);
    return c.json(await c.env.DB.prepare('SELECT * FROM enquiries WHERE id = ?').bind(id).first(), 200);
  },
);

app.openapi(
  createRoute({
    method: 'post',
    path: '/api/bookings',
    tags: ['Bookings & Availability'],
    summary: 'Create booking, reserve stock, create installation job & send journey email',
    request: {
      body: {
        content: {
          'application/json': {
            schema: z.object({
              productId: z.string(),
              packageId: z.string().optional(),
              quantity: z.number().int().optional(),
              name: z.string().min(1),
              phone: z.string().min(1),
              email: z.string().email(),
              postcode: z.string().optional(),
              vehicleReg: z.string().optional(),
              slotDate: z.string(),
              slotTime: z.string(),
              channel: z.string().optional(),
            }),
          },
        },
      },
    },
    responses: { 200: { description: 'Booked' }, 400: { description: 'Unavailable' } },
  }),
  async (c) => {
    const b = c.req.valid('json');
    const row = (await c.env.DB.prepare('SELECT * FROM products WHERE id = ? OR slug = ?').bind(b.productId, b.productId).first()) as any;
    if (!row || (row.status || 'ACTIVE') !== 'ACTIVE') return c.json({ message: 'Product not found' }, 400);
    const pricing = resolveAuthoritativeProductPrice(row, b.packageId, b.quantity ?? 1);
    if (!pricing.ok) return c.json({ message: pricing.message }, 400);

    const p = mapProductRow(row);
    if (!p.inStock || p.availableQty <= 0) {
      return c.json({ message: 'Product is currently out of stock. Please submit a backorder enquiry.' }, 400);
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(b.slotDate)) {
      return c.json({ message: 'Invalid slotDate format (expected YYYY-MM-DD)' }, 400);
    }
    if (p.installRequired) {
      const allowedSlots = ['09:00', '11:30', '14:00', '16:30'].slice(0, p.dailyCapacity);
      if (!allowedSlots.includes(b.slotTime)) {
        return c.json({ message: `Invalid installation slot '${b.slotTime}' for this product` }, 400);
      }
      const slotConflict = await c.env.DB.prepare(
        "SELECT id FROM bookings WHERE slot_date = ? AND slot_time = ? AND status != 'CANCELLED' LIMIT 1",
      )
        .bind(b.slotDate, b.slotTime)
        .first();
      if (slotConflict) {
        return c.json({ message: 'Selected installation slot is already booked' }, 409);
      }
    }

    // Atomic conditional stock reservation (prevents overselling under concurrency)
    const reserveRes = await c.env.DB.prepare(
      `UPDATE products
       SET reserved_qty = reserved_qty + 1,
           in_stock = CASE WHEN (qty_on_hand - (reserved_qty + 1)) > 0 THEN 1 ELSE 0 END
       WHERE id = ? AND status = 'ACTIVE' AND in_stock = 1 AND (qty_on_hand - reserved_qty) > 0`,
    )
      .bind(p.id)
      .run();

    if (!reserveRes.meta?.changes) {
      return c.json({ message: 'Product stock is no longer available' }, 409);
    }

    const rollbackReservation = async () => {
      await c.env.DB.prepare(
        `UPDATE products
         SET reserved_qty = MAX(0, reserved_qty - 1),
             in_stock = CASE WHEN (qty_on_hand - MAX(0, reserved_qty - 1)) > 0 THEN 1 ELSE 0 END
         WHERE id = ?`,
      )
        .bind(p.id)
        .run();
    };

    try {
      // Re-check slot conflict after stock reservation to narrow concurrency race
      if (p.installRequired) {
        const postReserveConflict = await c.env.DB.prepare(
          "SELECT id FROM bookings WHERE slot_date = ? AND slot_time = ? AND status != 'CANCELLED' LIMIT 1",
        )
          .bind(b.slotDate, b.slotTime)
          .first();
        if (postReserveConflict) {
          await rollbackReservation();
          return c.json({ message: 'Selected installation slot is already booked' }, 409);
        }
      }

      const now = new Date().toISOString();
      const channel = (b.channel || 'WEBSITE').toUpperCase();
      const custId = `cust-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      const regUpper = (b.vehicleReg || 'TBC').toUpperCase();

      await c.env.DB.prepare(
        'INSERT INTO customers (id, name, phone, email, postcode, source, vehicles_json) VALUES (?, ?, ?, ?, ?, ?, ?)',
      )
        .bind(custId, b.name, b.phone, b.email, b.postcode || 'BD9 4JB', channel, JSON.stringify([regUpper]))
        .run();

      const quoteId = `Q-${Date.now().toString().slice(-4)}-${Math.floor(Math.random() * 100)}`;
      const { subtotal, vat, total, packageId, packageLabel } = pricing.data;
      const bookedProductName = packageId === 'std' ? p.name : `${p.name} — ${packageLabel}`;
      const payLink = `/quote/${quoteId}`;

      await c.env.DB.prepare(
        `INSERT INTO quotations (id, customer_id, customer_name, channel, contact_target, vehicle_reg, product_name, subtotal, vat, total, status, pay_link, reply_sent_at, last_reply_text)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
        .bind(quoteId, custId, b.name, channel, b.email, regUpper, bookedProductName, subtotal, vat, total, 'BOOKED', payLink, now, `Booking confirmed for ${b.slotDate} ${b.slotTime}`)
        .run();

      const bookingId = `BK-${Date.now().toString().slice(-5)}-${Math.floor(Math.random() * 100)}`;
      await c.env.DB.prepare(
        `INSERT INTO bookings (id, quote_id, product_id, product_name, customer_id, customer_name, customer_email, vehicle_reg, installer_id, slot_date, slot_time, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
        .bind(bookingId, quoteId, p.id, bookedProductName, custId, b.name, b.email, regUpper, null, b.slotDate, b.slotTime, 'BOOKED', now)
        .run();

      if (p.installRequired) {
        const winner = (await c.env.DB.prepare(
          "SELECT id FROM bookings WHERE slot_date = ? AND slot_time = ? AND status != 'CANCELLED' ORDER BY created_at ASC, id ASC LIMIT 1",
        )
          .bind(b.slotDate, b.slotTime)
          .first()) as { id: string } | null;
        if (winner && winner.id !== bookingId) {
          await c.env.DB.prepare('DELETE FROM bookings WHERE id = ?').bind(bookingId).run();
          await c.env.DB.prepare('DELETE FROM quotations WHERE id = ?').bind(quoteId).run();
          await c.env.DB.prepare('DELETE FROM customers WHERE id = ?').bind(custId).run();
          await rollbackReservation();
          return c.json({ message: 'Selected installation slot is already booked' }, 409);
        }
      }

      // Create installation job if installRequired
      const jobId = `JOB-${Date.now().toString().slice(-4)}-${Math.floor(Math.random() * 100)}`;
      if (p.installRequired) {
        await c.env.DB.prepare(
          `INSERT INTO installations (id, customer_name, vehicle_reg, product_name, installer, location, slot, sla_due, status)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        )
          .bind(jobId, b.name, regUpper, bookedProductName, 'Unassigned', b.postcode || 'Bradford BD9', `${b.slotDate} ${b.slotTime}`, b.slotDate, 'NEW')
          .run();
      }

      // Create order (pending payment)
      const ordId = `ORD-${Date.now().toString().slice(-4)}-${Math.floor(Math.random() * 100)}`;
      await c.env.DB.prepare(
        'INSERT INTO orders (id, customer_name, product_name, total, payment_method, status, channel, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      )
        .bind(ordId, b.name, bookedProductName, total, 'Pending Checkout', 'PENDING_PAYMENT', channel, now)
        .run();

      // Record Journey Notification (LOG_ONLY until DEC-07 provider is active)
      const notification = await logEmail(
        c.env.DB,
        b.email,
        `VELTRACKERS Booking Confirmed (${bookingId}) — How is your journey?`,
        `Hi ${b.name}, your booking ${bookingId} for ${bookedProductName} (${regUpper}) on ${b.slotDate} at ${b.slotTime} is confirmed. View quote/pay: /quote/${quoteId}. Share your journey feedback anytime at: /feedback/${bookingId}`,
        'BOOKING_JOURNEY',
      );

      await addAudit(c.env.DB, 'web-booking', 'CREATE_BOOKING', 'Booking', `${bookingId} reserved ${p.sku} for ${b.slotDate} ${b.slotTime}`);

      let customerAccessToken: string | undefined;
      if (c.env.AUTH_SECRET) {
        try {
          customerAccessToken = await signCustomerAccessToken({ bookingId, quoteId }, c.env.AUTH_SECRET);
        } catch {
          // Secret misconfigured; omit token
        }
      }

      return c.json({
        bookingId,
        quoteId,
        orderId: ordId,
        jobId: p.installRequired ? jobId : null,
        customerAccessToken,
        notification,
        feedbackUrl: customerAccessToken ? `/feedback/${bookingId}?token=${encodeURIComponent(customerAccessToken)}` : `/feedback/${bookingId}`,
        quoteUrl: customerAccessToken ? `/quote/${quoteId}?token=${encodeURIComponent(customerAccessToken)}` : `/quote/${quoteId}`,
      });
    } catch (err) {
      await rollbackReservation();
      throw err;
    }
  },
);

app.openapi(
  createRoute({
    method: 'patch',
    path: '/api/installations/{id}/allocate',
    tags: ['Operations'],
    summary: 'Allocate installer & slot to installation job',
    request: {
      params: z.object({ id: z.string() }),
      body: {
        content: {
          'application/json': {
            schema: z.object({ installer: z.string(), slot: z.string().optional() }),
          },
        },
      },
    },
    responses: { 200: { description: 'Allocated' }, 404: { description: 'Not found' } },
  }),
  async (c) => {
    const staff = c.get('staff')!;
    if (!hasPermission(staff.role, 'installations:allocate')) {
      return c.json({ message: 'Forbidden: Role cannot allocate installers' }, 403);
    }
    const { id } = c.req.valid('param');
    const b = c.req.valid('json');
    const installerName = b.installer.trim();
    if (!installerName) {
      return c.json({ message: 'Engineer name is required' }, 400);
    }
    const job = (await c.env.DB.prepare('SELECT * FROM installations WHERE id = ?').bind(id).first()) as any;
    if (!job) return c.json({ message: 'Installation job not found' }, 404);

    const matchingInstallers = (
      await c.env.DB.prepare('SELECT * FROM installers WHERE name = ?').bind(installerName).all()
    ).results as any[];
    if (!matchingInstallers || matchingInstallers.length === 0) {
      return c.json({ message: `Unknown engineer '${installerName}'` }, 400);
    }
    if (matchingInstallers.length > 1) {
      return c.json(
        { message: `Ambiguous engineer name '${installerName}'; unique installer ID migration (DEC-15) required` },
        409,
      );
    }
    const engineer = matchingInstallers[0];
    if (engineer.active !== undefined && !Boolean(engineer.active)) {
      return c.json({ message: `Engineer '${installerName}' is currently inactive` }, 400);
    }

    const targetSlot = b.slot?.trim() || job.slot || '';
    if (targetSlot) {
      const slotConflict = (await c.env.DB.prepare(
        "SELECT id FROM installations WHERE installer = ? AND slot = ? AND id != ? AND status != 'CANCELLED' LIMIT 1",
      )
        .bind(installerName, targetSlot, id)
        .first()) as { id: string } | null;
      if (slotConflict) {
        return c.json(
          { message: `Engineer '${installerName}' is already assigned to ${slotConflict.id} at slot '${targetSlot}'` },
          409,
        );
      }

      const targetDate = targetSlot.split(' ')[0];
      const dailyCap = Number(engineer.daily_capacity ?? 4);
      if (targetDate && dailyCap > 0) {
        const dayCount = (await c.env.DB.prepare(
          "SELECT COUNT(*) as cnt FROM installations WHERE installer = ? AND slot LIKE ? AND id != ? AND status != 'CANCELLED'",
        )
          .bind(installerName, `${targetDate}%`, id)
          .first()) as { cnt: number } | null;
        if ((dayCount?.cnt || 0) >= dailyCap) {
          return c.json(
            { message: `Engineer '${installerName}' has reached daily capacity (${dailyCap}) on ${targetDate}` },
            409,
          );
        }
      }
    }

    await c.env.DB.prepare("UPDATE installations SET installer = ?, slot = COALESCE(?, slot), status = 'ASSIGNED' WHERE id = ?")
      .bind(installerName, b.slot ?? null, id)
      .run();
    await addAudit(c.env.DB, staff.email, 'ALLOCATE_INSTALLER', 'Job', `${id} assigned to ${installerName}`);
    return c.json(await c.env.DB.prepare('SELECT * FROM installations WHERE id = ?').bind(id).first(), 200);
  },
);

app.openapi(
  createRoute({
    method: 'patch',
    path: '/api/installations/{id}/finish',
    tags: ['Operations'],
    summary: 'Finish installation, issue invoice & send journey feedback email',
    request: { params: z.object({ id: z.string() }) },
    responses: { 200: { description: 'Finished' }, 404: { description: 'Not found' } },
  }),
  async (c) => {
    const staff = c.get('staff')!;
    if (!hasPermission(staff.role, 'installations:finish')) {
      return c.json({ message: 'Forbidden: Role cannot finish installations' }, 403);
    }
    const { id } = c.req.valid('param');
    const job = (await c.env.DB.prepare('SELECT * FROM installations WHERE id = ?').bind(id).first()) as any;
    if (!job) return c.json({ message: 'Installation job not found' }, 404);
    if (staff.role === 'INSTALLER_OWN') {
      const dupName = (await c.env.DB.prepare(
        "SELECT COUNT(*) as cnt FROM users WHERE name = ? AND role = 'INSTALLER_OWN'",
      )
        .bind(staff.name)
        .first()) as { cnt: number } | null;
      if ((dupName?.cnt || 0) > 1) {
        return c.json({ message: 'Forbidden: Ambiguous installer name; unique installer ID required' }, 403);
      }
    }
    if (!canAccessInstallation(staff, job)) {
      return c.json({ message: 'Forbidden: You can only complete installation jobs assigned to you' }, 403);
    }
    if (job.status === 'COMPLETE') {
      return c.json({ message: `Installation job ${id} is already completed` }, 409);
    }
    if (job.status === 'CANCELLED') {
      return c.json({ message: `Cannot complete cancelled installation job ${id}` }, 400);
    }

    await c.env.DB.prepare("UPDATE installations SET status = 'COMPLETE' WHERE id = ?").bind(id).run();

    const booking = (await c.env.DB.prepare(
      'SELECT * FROM bookings WHERE customer_name = ? AND vehicle_reg = ? ORDER BY created_at DESC LIMIT 1',
    )
      .bind(job.customer_name, job.vehicle_reg)
      .first()) as any;

    const existingInv = booking
      ? ((await c.env.DB.prepare('SELECT id, status FROM invoices WHERE booking_id = ? OR quote_id = ? LIMIT 1')
          .bind(booking.id, booking.quote_id)
          .first()) as any)
      : null;

    const invId = existingInv?.id || `INV-${Date.now().toString().slice(-5)}`;
    const quote = booking
      ? ((await c.env.DB.prepare('SELECT * FROM quotations WHERE id = ?').bind(booking.quote_id).first()) as any)
      : null;
    const total = Number(quote?.total || 499);
    const subtotal = Number((total / 1.2).toFixed(2));
    const vat = Number((total - subtotal).toFixed(2));
    const custEmail = booking?.customer_email || 'customer@veltrackers.co.uk';
    const invoiceStatus = quote?.status === 'PAID' ? 'PAID' : 'ISSUED';

    if (!existingInv) {
      await c.env.DB.prepare(
        `INSERT INTO invoices (id, booking_id, quote_id, customer_name, customer_email, product_name, vehicle_reg, subtotal, vat, total, status, issued_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
        .bind(
          invId,
          booking?.id || id,
          quote?.id || id,
          job.customer_name,
          custEmail,
          job.product_name,
          job.vehicle_reg,
          subtotal,
          vat,
          total,
          invoiceStatus,
          new Date().toISOString(),
        )
        .run();
    }

    if (booking) {
      await c.env.DB.prepare("UPDATE bookings SET status = 'COMPLETED' WHERE id = ?").bind(booking.id).run();
    }

    const notification = await logEmail(
      c.env.DB,
      custEmail,
      `Installation Complete & Invoice ${invId} — How was your VELTRACKERS journey?`,
      `Hi ${job.customer_name}, your ${job.product_name} installation on ${job.vehicle_reg} is complete! View Invoice: /invoice/${invId}. Rate your experience & share on social media: /feedback/${booking?.id || id}`,
      'POST_INSTALL_FEEDBACK',
    );

    await addAudit(c.env.DB, staff.email, 'FINISH_INSTALLATION', 'Job', `${id} finished; Invoice ${invId} issued`);
    return c.json({ job: await c.env.DB.prepare('SELECT * FROM installations WHERE id = ?').bind(id).first(), invoiceId: invId, notification }, 200);
  },
);

app.openapi(
  createRoute({
    method: 'post',
    path: '/api/payments/confirm',
    tags: ['CRM'],
    summary: 'Staff-authorized manual payment confirmation (idempotent invoice)',
    request: {
      body: {
        content: {
          'application/json': {
            schema: z.object({
              quoteId: z.string(),
              method: z.string().optional(),
              amount: z.number().positive().optional(),
              currency: z.string().optional(),
            }),
          },
        },
      },
    },
    responses: {
      200: { description: 'Paid' },
      400: { description: 'Invalid amount or currency' },
      401: { description: 'Unauthorized' },
      403: { description: 'Forbidden' },
      404: { description: 'Not found' },
    },
  }),
  async (c) => {
    const staffAuth = await authenticateStaffFromDb(
      c.env.DB,
      c.req.header('Authorization'),
      c.env.AUTH_SECRET,
    );
    if (staffAuth.status === 'unauthenticated') {
      return c.json({ message: 'Unauthorized: Staff authentication required for manual payment confirmation' }, 401);
    }
    if (staffAuth.status === 'forbidden' || !hasPermission(staffAuth.staff.role, 'crm:write')) {
      return c.json({ message: 'Forbidden: Role cannot confirm payments' }, 403);
    }

    const { quoteId, method, amount, currency } = c.req.valid('json');
    if (currency && currency.toUpperCase() !== 'GBP') {
      return c.json({ message: 'Unsupported currency: only GBP is accepted' }, 400);
    }

    const q = (await c.env.DB.prepare('SELECT * FROM quotations WHERE id = ?').bind(quoteId).first()) as any;
    if (!q) return c.json({ message: 'Quotation not found' }, 404);
    if (Number(q.total) <= 0) {
      return c.json({ message: 'Quotation has no payable total' }, 400);
    }
    if (amount !== undefined && Math.abs(Number(amount) - Number(q.total)) > 0.01) {
      return c.json({ message: 'Payment amount does not match quotation total' }, 400);
    }

    await c.env.DB.prepare("UPDATE quotations SET status = 'PAID' WHERE id = ?").bind(quoteId).run();
    await c.env.DB.prepare(
      "UPDATE orders SET status = 'PAID', payment_method = ? WHERE customer_name = ? AND product_name = ? AND total = ? AND status = 'PENDING_PAYMENT'",
    )
      .bind(method || 'Staff Verified Transfer', q.customer_name, q.product_name, q.total)
      .run();

    const booking = (await c.env.DB.prepare('SELECT id FROM bookings WHERE quote_id = ?').bind(q.id).first()) as any;
    const existingInv = (await c.env.DB.prepare(
      'SELECT id, status FROM invoices WHERE quote_id = ? LIMIT 1',
    )
      .bind(q.id)
      .first()) as any;

    let invId: string;
    if (existingInv) {
      invId = existingInv.id;
      if (existingInv.status !== 'PAID') {
        await c.env.DB.prepare("UPDATE invoices SET status = 'PAID' WHERE id = ?").bind(invId).run();
      }
    } else {
      invId = `INV-${Date.now().toString().slice(-5)}-${Math.floor(Math.random() * 100)}`;
      await c.env.DB.prepare(
        `INSERT INTO invoices (id, booking_id, quote_id, customer_name, customer_email, product_name, vehicle_reg, subtotal, vat, total, status, issued_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
        .bind(
          invId,
          booking?.id ?? null,
          q.id,
          q.customer_name,
          q.contact_target,
          q.product_name,
          q.vehicle_reg,
          q.subtotal,
          q.vat,
          q.total,
          'PAID',
          new Date().toISOString(),
        )
        .run();
    }

    await addAudit(c.env.DB, staffAuth.staff.email, 'CONFIRM_PAYMENT', 'Invoice', `${invId} paid for ${quoteId}`);
    return c.json({ paid: true, quoteId, invoiceId: invId, idempotent: Boolean(existingInv) }, 200);
  },
);

app.openapi(
  createRoute({
    method: 'post',
    path: '/api/payments/webhook',
    tags: ['CRM'],
    summary: 'Signed payment provider webhook (Stripe-compatible, DEC-05 pending)',
    responses: {
      200: { description: 'Processed' },
      400: { description: 'Invalid event' },
      401: { description: 'Invalid signature' },
    },
  }),
  async (c) => {
    const webhookSecret = c.env.STRIPE_WEBHOOK_SECRET;
    const sigHeader = c.req.header('Stripe-Signature');
    if (!webhookSecret || !sigHeader) {
      return c.json({ message: 'Unauthorized: Webhook signature verification failed' }, 401);
    }

    const rawBody = await c.req.text();
    const parts = Object.fromEntries(sigHeader.split(',').map((p) => p.split('=')));
    if (!parts.t || !parts.v1) {
      return c.json({ message: 'Unauthorized: Malformed webhook signature' }, 401);
    }

    const signedPayload = `${parts.t}.${rawBody}`;
    const key = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(webhookSecret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign'],
    );
    const mac = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(signedPayload));
    const expectedHex = Array.from(new Uint8Array(mac), (b) => b.toString(16).padStart(2, '0')).join('');
    if (expectedHex !== parts.v1) {
      return c.json({ message: 'Unauthorized: Invalid webhook signature' }, 401);
    }

    let event: any;
    try {
      event = JSON.parse(rawBody);
    } catch {
      return c.json({ message: 'Invalid JSON payload' }, 400);
    }

    if (event?.type !== 'checkout.session.completed' || event?.data?.object?.payment_status !== 'paid') {
      return c.json({ received: true, ignored: true }, 200);
    }

    const sess = event.data.object;
    const quoteId = sess?.metadata?.quoteId;
    if (!quoteId) return c.json({ message: 'Missing quoteId metadata' }, 400);

    const q = (await c.env.DB.prepare('SELECT * FROM quotations WHERE id = ?').bind(quoteId).first()) as any;
    if (!q) return c.json({ message: 'Quotation not found' }, 404);

    if (String(sess.currency || '').toLowerCase() !== 'gbp' || Number(sess.amount_total) !== Math.round(Number(q.total) * 100)) {
      return c.json({ message: 'Webhook amount or currency mismatch' }, 400);
    }

    await c.env.DB.prepare("UPDATE quotations SET status = 'PAID' WHERE id = ?").bind(quoteId).run();
    const existingInv = (await c.env.DB.prepare('SELECT id, status FROM invoices WHERE quote_id = ? LIMIT 1')
      .bind(q.id)
      .first()) as any;

    let invId = existingInv?.id;
    if (existingInv) {
      if (existingInv.status !== 'PAID') {
        await c.env.DB.prepare("UPDATE invoices SET status = 'PAID' WHERE id = ?").bind(invId).run();
      }
    } else {
      const booking = (await c.env.DB.prepare('SELECT id FROM bookings WHERE quote_id = ?').bind(q.id).first()) as any;
      invId = `INV-${Date.now().toString().slice(-5)}-${Math.floor(Math.random() * 100)}`;
      await c.env.DB.prepare(
        `INSERT INTO invoices (id, booking_id, quote_id, customer_name, customer_email, product_name, vehicle_reg, subtotal, vat, total, status, issued_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
        .bind(invId, booking?.id ?? null, q.id, q.customer_name, q.contact_target, q.product_name, q.vehicle_reg, q.subtotal, q.vat, q.total, 'PAID', new Date().toISOString())
        .run();
    }

    await addAudit(c.env.DB, 'stripe-webhook', 'WEBHOOK_PAYMENT', 'Invoice', `${invId} paid for ${quoteId}`);
    return c.json({ paid: true, quoteId, invoiceId: invId, idempotent: Boolean(existingInv) }, 200);
  },
);

app.openapi(
  createRoute({
    method: 'get',
    path: '/api/bookings/{id}',
    tags: ['Booking & Availability'],
    summary: 'Public booking status lookup',
    request: { params: z.object({ id: z.string() }) },
    responses: { 200: { description: 'Booking status' }, 404: { description: 'Not found' } },
  }),
  async (c) => {
    c.header('Cache-Control', 'no-store');
    const { id } = c.req.valid('param');
    const cleanId = id.trim();
    const authz = await authorizeCustomerOrStaff(c, { bookingId: cleanId });
    if (!authz.authorized) {
      return c.json({ message: authz.message }, authz.status);
    }
    const booking = (await c.env.DB.prepare('SELECT * FROM bookings WHERE id = ?').bind(cleanId).first()) as any;
    if (!booking) return c.json({ message: 'Booking not found' }, 404);

    const job = (await c.env.DB.prepare(
      'SELECT id, installer, status, sla_due FROM installations WHERE customer_name = ? AND vehicle_reg = ? AND product_name = ? ORDER BY rowid DESC LIMIT 1',
    )
      .bind(booking.customer_name, booking.vehicle_reg, booking.product_name)
      .first()) as any;
    const quote = booking.quote_id
      ? ((await c.env.DB.prepare('SELECT id, total, status FROM quotations WHERE id = ?').bind(booking.quote_id).first()) as any)
      : null;
    const invoice = (await c.env.DB.prepare('SELECT id, status, total FROM invoices WHERE booking_id = ? OR quote_id = ? ORDER BY issued_at DESC LIMIT 1')
      .bind(booking.id, booking.quote_id || '')
      .first()) as any;

    return c.json({
      bookingId: booking.id,
      customerName: booking.customer_name,
      productName: booking.product_name,
      vehicleReg: booking.vehicle_reg,
      slotDate: booking.slot_date,
      slotTime: booking.slot_time,
      status: booking.status,
      installer: job?.installer || null,
      installStatus: job?.status || 'NEW',
      slaDue: job?.sla_due || null,
      quoteId: quote?.id || booking.quote_id || null,
      quoteStatus: quote?.status || null,
      total: quote?.total ?? null,
      invoiceId: invoice?.id || null,
    });
  },
);

app.openapi(
  createRoute({
    method: 'get',
    path: '/api/invoices/{id}',
    tags: ['CRM'],
    summary: 'Get VAT invoice by ID',
    request: { params: z.object({ id: z.string() }) },
    responses: { 200: { description: 'Invoice' }, 404: { description: 'Not found' } },
  }),
  async (c) => {
    c.header('Cache-Control', 'no-store');
    const { id } = c.req.valid('param');
    const inv = (await c.env.DB.prepare('SELECT * FROM invoices WHERE id = ?').bind(id).first()) as any;
    const authz = await authorizeCustomerOrStaff(c, {
      invoiceId: id,
      quoteId: inv?.quote_id,
      bookingId: inv?.booking_id,
    });
    if (!authz.authorized) {
      return c.json({ message: authz.message }, authz.status);
    }
    if (!inv) return c.json({ message: 'Invoice not found' }, 404);
    return c.json(inv, 200);
  },
);

app.openapi(
  createRoute({
    method: 'post',
    path: '/api/feedback',
    tags: ['Feedback & Social'],
    summary: 'Submit customer journey feedback & get direct social media review link',
    request: {
      body: {
        content: {
          'application/json': {
            schema: z.object({
              bookingId: z.string(),
              customerName: z.string().min(1),
              rating: z.number().int().min(1).max(5),
              comment: z.string().min(1),
              socialChannel: z.enum(['GOOGLE', 'INSTAGRAM', 'FACEBOOK']).optional(),
            }),
          },
        },
      },
    },
    responses: { 200: { description: 'Feedback saved' } },
  }),
  async (c) => {
    const b = c.req.valid('json');
    const authz = await authorizeCustomerOrStaff(c, { bookingId: b.bookingId });
    if (!authz.authorized) {
      return c.json({ message: authz.message }, authz.status);
    }
    const id = `fb-${Date.now()}`;
    const channel = b.socialChannel || 'GOOGLE';
    await c.env.DB.prepare(
      'INSERT INTO feedback (id, booking_id, customer_name, rating, comment, social_channel, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
    )
      .bind(id, b.bookingId, b.customerName, b.rating, b.comment, channel, new Date().toISOString())
      .run();

    const socialUrls: Record<string, string> = {
      GOOGLE: 'https://g.page/r/veltrackers-bradford/review',
      INSTAGRAM: 'https://www.instagram.com/veltrackersuk/',
      FACEBOOK: 'https://www.facebook.com/veltrackersuk/reviews',
    };

    await addAudit(c.env.DB, b.customerName, 'SUBMIT_FEEDBACK', 'Feedback', `Rating ${b.rating}/5 -> ${channel}`);
    return c.json({
      id,
      rating: b.rating,
      directSocialRedirect: socialUrls[channel],
      message: 'Thank you for your feedback. Your response has been recorded and you may optionally share a public review.',
    });
  },
);

app.openapi(
  createRoute({
    method: 'get',
    path: '/api/fleet/telemetry',
    tags: ['Fleet & Monitoring'],
    summary: 'Get 10-truck fleet telemetry (anonymized demo or live)',
    request: { query: z.object({ mode: z.enum(['demo', 'live']).optional() }) },
    responses: { 200: { description: 'Telemetry' } },
  }),
  async (c) => {
    const mode = c.req.valid('query').mode || 'demo';
    if (mode !== 'live') {
      return c.json(buildSyntheticDemoTelemetry(), 200);
    }

    const staffAuth = await authenticateStaffFromDb(
      c.env.DB,
      c.req.header('Authorization'),
      c.env.AUTH_SECRET,
    );
    if (staffAuth.status === 'unauthenticated') {
      return c.json({ message: 'Unauthorized: Staff authentication required for live fleet' }, 401);
    }
    if (staffAuth.status === 'forbidden' || !hasPermission(staffAuth.staff.role, 'fleet:read_live')) {
      return c.json({ message: 'Forbidden: Role lacks live fleet monitoring permission' }, 403);
    }

    c.header('Cache-Control', 'no-store');
    const truckRes = await c.env.DB.prepare('SELECT * FROM trucks').all();
    const locRes = await c.env.DB.prepare(
      'SELECT truck_id, lat, lng, speed_mph, recorded_at FROM truck_locations ORDER BY recorded_at ASC',
    ).all();

    const trailsByTruck: Record<string, Array<[number, number]>> = {};
    const trailPointsByTruck: Record<string, Array<{ lat: number; lng: number; speedMph: number; recordedAt: string }>> = {};
    for (const l of (locRes.results || []) as any[]) {
      if (!trailsByTruck[l.truck_id]) trailsByTruck[l.truck_id] = [];
      if (!trailPointsByTruck[l.truck_id]) trailPointsByTruck[l.truck_id] = [];
      trailsByTruck[l.truck_id].push([l.lat, l.lng]);
      trailPointsByTruck[l.truck_id].push({
        lat: Number(l.lat),
        lng: Number(l.lng),
        speedMph: Number(l.speed_mph ?? 0),
        recordedAt: String(l.recorded_at || ''),
      });
    }

    const trucks = (truckRes.results || []).map((row: any) => {
      const lat = Number(row.lat);
      const lng = Number(row.lng);
      const trail = trailsByTruck[row.id] ? [...trailsByTruck[row.id], [lat, lng]] : [[lat, lng]];

      return {
        id: row.id,
        unitCode: row.unit_code,
        reg: row.reg,
        driver: row.driver,
        route: row.route,
        locationName: row.location_name,
        lat,
        lng,
        speedMph: row.speed_mph,
        status: row.status,
        imei: row.imei,
        fuelPct: row.fuel_pct,
        lastPing: row.last_ping,
        trail,
        trailPoints: trailPointsByTruck[row.id] || [],
      };
    });

    return c.json({
      mode: 'live',
      isDemo: false,
      totalTrucks: trucks.length,
      movingCount: trucks.filter((t) => t.status === 'Moving').length,
      idleCount: trucks.filter((t) => t.status === 'Idle').length,
      stoppedCount: trucks.filter((t) => t.status === 'Stopped').length,
      trucks,
    });
  },
);

app.openapi(
  createRoute({
    method: 'post',
    path: '/api/telemetry/ingest',
    tags: ['Fleet & Monitoring'],
    summary: 'Ingest real-time 4G GPS hardware ping by IMEI',
    request: {
      body: {
        content: {
          'application/json': {
            schema: z.object({
              imei: z.string().regex(/^\d{14,17}$/, 'Valid 14-17 digit IMEI required'),
              lat: z.number().finite().min(-90).max(90),
              lng: z.number().finite().min(-180).max(180),
              speedMph: z.number().finite().min(0).max(150),
              status: z.enum(['Moving', 'Idle', 'Stopped']).optional(),
              fuelPct: z.number().finite().min(0).max(100).optional(),
              locationName: z.string().trim().min(1).max(120).optional(),
              timestamp: z.string().optional(),
            }),
          },
        },
      },
    },
    responses: {
      200: { description: 'Ingested' },
      400: { description: 'Invalid telemetry payload' },
      401: { description: 'Unauthorized device' },
      403: { description: 'Device credential mismatch' },
      404: { description: 'Unknown IMEI' },
      409: { description: 'Duplicate telemetry timestamp' },
    },
  }),
  async (c) => {
    const b = c.req.valid('json');
    const deviceAuth = authenticateDeviceRequest(
      c.req.header('X-Device-Key'),
      b.imei,
      c.env.DEVICE_CREDENTIALS_JSON,
    );
    if (!deviceAuth.ok) {
      return c.json({ message: deviceAuth.message }, deviceAuth.status);
    }

    const tsCheck = validateTelemetryTimestamp(b.timestamp);
    if (!tsCheck.ok) {
      return c.json({ message: tsCheck.message }, 400);
    }

    const truck = (await c.env.DB.prepare('SELECT * FROM trucks WHERE imei = ?').bind(b.imei).first()) as any;
    if (!truck) return c.json({ message: 'Unknown tracker IMEI' }, 404);

    if (b.timestamp) {
      const dup = await c.env.DB.prepare(
        'SELECT id FROM truck_locations WHERE truck_id = ? AND recorded_at = ? LIMIT 1',
      )
        .bind(truck.id, tsCheck.recordedAt)
        .first();
      if (dup) {
        return c.json({ message: 'Duplicate telemetry timestamp rejected' }, 409);
      }
    }

    const status = b.status || (b.speedMph > 2 ? 'Moving' : 'Idle');
    const existingPingMs = truck.last_ping ? Date.parse(truck.last_ping) : NaN;
    const incomingMs = Date.parse(tsCheck.recordedAt);
    const isOutOfOrder =
      Number.isFinite(existingPingMs) && Number.isFinite(incomingMs) && incomingMs < existingPingMs;

    if (!isOutOfOrder) {
      await c.env.DB.prepare(
        `UPDATE trucks
         SET lat = ?, lng = ?, speed_mph = ?, status = ?, fuel_pct = COALESCE(?, fuel_pct),
             location_name = COALESCE(?, location_name), last_ping = ?
         WHERE id = ?`,
      )
        .bind(
          b.lat,
          b.lng,
          Math.round(b.speedMph),
          status,
          b.fuelPct ?? null,
          b.locationName ?? null,
          tsCheck.recordedAt,
          truck.id,
        )
        .run();
    }

    await c.env.DB.prepare(
      'INSERT INTO truck_locations (id, truck_id, lat, lng, speed_mph, recorded_at) VALUES (?, ?, ?, ?, ?, ?)',
    )
      .bind(`loc-${truck.id}-${Date.now()}`, truck.id, b.lat, b.lng, Math.round(b.speedMph), tsCheck.recordedAt)
      .run();

    return c.json(
      {
        ok: true,
        truckId: truck.id,
        unitCode: truck.unit_code,
        status,
        recordedAt: tsCheck.recordedAt,
        outOfOrder: isOutOfOrder,
        currentPositionPreserved: isOutOfOrder,
      },
      200,
    );
  },
);

app.openapi(
  createRoute({
    method: 'get',
    path: '/api/certificates',
    tags: ['Certificates'],
    summary: 'List GlobalMetrics & Thatcham certificates',
    responses: { 200: { description: 'Certificates' } },
  }),
  async (c) => {
    const res = await c.env.DB.prepare('SELECT * FROM certificates').all();
    return c.json(
      (res.results || []).map((row: any) => ({
        id: row.id,
        code: row.code,
        title: row.title,
        issuer: row.issuer,
        validUntil: row.valid_until,
        scope: row.scope,
        badgeColor: row.badge_color,
      })),
    );
  },
);

app.openapi(
  createRoute({
    method: 'get',
    path: '/api/crm/overview',
    tags: ['CRM'],
    summary: 'Get full CRM, Inventory, Bookings, Invoices & Feedback overview',
    responses: { 200: { description: 'CRM Overview' } },
  }),
  async (c) => {
    const staff = c.get('staff')!;
    if (!hasPermission(staff.role, 'crm:read')) {
      if (hasPermission(staff.role, 'installations:read_assigned')) {
        const instRes = await c.env.DB.prepare('SELECT * FROM installations WHERE installer = ?')
          .bind(staff.name)
          .all();
        const assigned = (instRes.results || []).map((j: any) => ({
          id: j.id,
          customerName: j.customer_name,
          vehicleReg: j.vehicle_reg,
          productName: j.product_name,
          installer: j.installer,
          location: j.location,
          slot: j.slot,
          slaDue: j.sla_due,
          status: j.status,
        }));
        return c.json({
          kpis: {
            customers: 0,
            enquiries: 0,
            pendingFollowUps: 0,
            quotationsReady: 0,
            orders: 0,
            activeInstallations: assigned.length,
            fleetTrucksOnline: 0,
          },
          customers: [],
          enquiries: [],
          followUps: [],
          quotations: [],
          orders: [],
          installations: assigned,
          inboxThreads: [],
          installers: [],
          bookings: [],
          invoices: [],
          feedback: [],
          emailLogs: [],
          auditLogs: [],
        });
      }
      return c.json({ message: 'Forbidden: Role cannot access CRM overview' }, 403);
    }

    const [custRes, enqRes, fuRes, qRes, ordRes, instRes, thrRes, audRes, trkCount, installersRes, bookingsRes, invRes, fbRes, emlRes] =
      await Promise.all([
        c.env.DB.prepare('SELECT * FROM customers').all(),
        c.env.DB.prepare('SELECT * FROM enquiries ORDER BY created_at DESC').all(),
        c.env.DB.prepare('SELECT * FROM follow_ups').all(),
        c.env.DB.prepare('SELECT * FROM quotations').all(),
        c.env.DB.prepare('SELECT * FROM orders ORDER BY created_at DESC').all(),
        c.env.DB.prepare('SELECT * FROM installations').all(),
        c.env.DB.prepare('SELECT * FROM inbox_threads').all(),
        c.env.DB.prepare('SELECT * FROM audit_logs ORDER BY time DESC LIMIT 20').all(),
        c.env.DB.prepare('SELECT COUNT(*) as cnt FROM trucks').first<{ cnt: number }>(),
        c.env.DB.prepare('SELECT * FROM installers').all(),
        c.env.DB.prepare('SELECT * FROM bookings ORDER BY created_at DESC').all(),
        c.env.DB.prepare('SELECT * FROM invoices ORDER BY issued_at DESC').all(),
        c.env.DB.prepare('SELECT * FROM feedback ORDER BY created_at DESC').all(),
        c.env.DB.prepare('SELECT * FROM email_logs ORDER BY sent_at DESC LIMIT 20').all(),
      ]);

    const customers = (custRes.results || []).map((r: any) => ({
      id: r.id,
      name: r.name,
      phone: r.phone,
      email: r.email,
      postcode: r.postcode,
      source: r.source,
      vehicles: JSON.parse(r.vehicles_json || '[]'),
    }));
    const enquiries = (enqRes.results || []).map((e: any) => ({
      id: e.id,
      customerId: e.customer_id,
      customerName: e.customer_name,
      phone: e.phone,
      email: e.email,
      channel: e.channel,
      vehicleReg: e.vehicle_reg,
      productName: e.product_name,
      score: e.score,
      status: e.status,
      isOutOfStockRequest: Boolean(e.is_out_of_stock_request),
      createdAt: e.created_at,
    }));
    const followUps = (fuRes.results || []).map((f: any) => ({
      id: f.id,
      customerName: f.customer_name,
      channel: f.channel,
      dueAt: f.due_at,
      step: f.step,
      status: f.status,
      note: f.note,
    }));
    const quotations = (qRes.results || []).map((q: any) => ({
      id: q.id,
      customerId: q.customer_id,
      customerName: q.customer_name,
      channel: q.channel,
      contactTarget: q.contact_target,
      vehicleReg: q.vehicle_reg,
      productName: q.product_name,
      subtotal: q.subtotal,
      vat: q.vat,
      total: q.total,
      status: q.status,
      payLink: q.pay_link,
      replySentAt: q.reply_sent_at,
      lastReplyText: q.last_reply_text,
    }));
    const orders = (ordRes.results || []).map((o: any) => ({
      id: o.id,
      customerName: o.customer_name,
      productName: o.product_name,
      total: o.total,
      paymentMethod: o.payment_method,
      status: o.status,
      channel: o.channel,
      createdAt: o.created_at,
    }));
    const installations = (instRes.results || []).map((j: any) => ({
      id: j.id,
      customerName: j.customer_name,
      vehicleReg: j.vehicle_reg,
      productName: j.product_name,
      installer: j.installer,
      location: j.location,
      slot: j.slot,
      slaDue: j.sla_due,
      status: j.status,
    }));
    const inboxThreads = (thrRes.results || []).map((t: any) => ({
      id: t.id,
      customerName: t.customer_name,
      channel: t.channel,
      handle: t.handle,
      quoteId: t.quote_id,
      status: t.status,
      messages: JSON.parse(t.messages_json || '[]'),
    }));

    return c.json({
      kpis: {
        customers: customers.length,
        enquiries: enquiries.length,
        pendingFollowUps: followUps.filter((f) => f.status !== 'DONE').length,
        quotationsReady: quotations.filter((q) => q.status === 'READY').length,
        orders: orders.length,
        activeInstallations: installations.length,
        fleetTrucksOnline: trkCount?.cnt || 10,
      },
      customers,
      enquiries,
      followUps,
      quotations,
      orders,
      installations,
      inboxThreads,
      installers: (installersRes.results || []).map((r: any) => ({
        id: r.id,
        name: r.name,
        areas: r.areas || '',
        skills: r.skills || '',
        region: r.areas || r.coverage_postcode || r.region || 'UK',
        dailyCapacity: r.daily_capacity ?? 4,
        active: r.active !== undefined ? Boolean(r.active) : true,
      })),
      bookings: (bookingsRes.results || []).map((r: any) => ({
        id: r.id,
        quoteId: r.quote_id,
        productId: r.product_id,
        customerName: r.customer_name,
        customerEmail: r.customer_email,
        vehicleReg: r.vehicle_reg,
        slotDate: r.slot_date,
        slotTime: r.slot_time,
        status: r.status,
      })),
      invoices: (invRes.results || []).map((r: any) => ({
        id: r.id,
        bookingId: r.booking_id,
        quoteId: r.quote_id,
        customerName: r.customer_name,
        customerEmail: r.customer_email,
        productName: r.product_name,
        total: r.total,
        status: r.status,
        issuedAt: r.issued_at,
      })),
      feedback: (fbRes.results || []).map((r: any) => ({
        id: r.id,
        bookingId: r.booking_id,
        customerName: r.customer_name,
        rating: r.rating,
        comment: r.comment,
        socialChannel: r.social_channel,
        createdAt: r.created_at,
      })),
      emailLogs: (emlRes.results || []).map((r: any) => ({
        id: r.id,
        recipientEmail: r.to_email,
        subject: r.subject,
        eventType: r.type,
        sentAt: r.sent_at,
      })),
      auditLogs: audRes.results || [],
    });
  },
);

app.openapi(
  createRoute({
    method: 'post',
    path: '/api/enquiries',
    tags: ['CRM'],
    summary: 'Create enquiry, customer, quotation & inbox thread',
    request: {
      body: {
        content: {
          'application/json': {
            schema: z.object({
              name: z.string().min(1),
              phone: z.string().min(1),
              email: z.string().email(),
              postcode: z.string().optional(),
              vehicleReg: z.string().optional(),
              productId: z.string().optional(),
              productName: z.string().min(1),
              productSlug: z.string().optional(),
              packageId: z.string().optional(),
              sellPrice: z.number().optional(),
              channel: z.string().optional(),
              message: z.string().optional(),
              isOutOfStockRequest: z.boolean().optional(),
            }),
          },
        },
      },
    },
    responses: { 200: { description: 'Created' }, 400: { description: 'Invalid product or package' } },
  }),
  async (c) => {
    const p = c.req.valid('json');
    let authoritativeProductName = p.productName;
    let total = 0;
    let subtotal = 0;
    let vat = 0;
    let quoteStatus = 'CUSTOM_QUOTE_PENDING';

    const lookupKey = p.productId || p.productSlug;
    if (lookupKey) {
      const prodRow = (await c.env.DB.prepare('SELECT * FROM products WHERE id = ? OR slug = ?')
        .bind(lookupKey, lookupKey)
        .first()) as any;
      if (!prodRow || (prodRow.status || 'ACTIVE') !== 'ACTIVE') {
        return c.json({ message: 'Product not found' }, 400);
      }
      const pricing = resolveAuthoritativeProductPrice(prodRow, p.packageId, 1);
      if (!pricing.ok) {
        return c.json({ message: pricing.message }, 400);
      }
      total = pricing.data.total;
      subtotal = pricing.data.subtotal;
      vat = pricing.data.vat;
      authoritativeProductName =
        pricing.data.packageId === 'std' ? prodRow.name : `${prodRow.name} — ${pricing.data.packageLabel}`;
      quoteStatus = 'READY';
    }

    const channel = (p.channel || 'WEBSITE').toUpperCase();
    const now = new Date().toISOString();
    const custId = `cust-${Date.now()}`;
    const regUpper = p.vehicleReg ? p.vehicleReg.toUpperCase() : 'TBC';

    await c.env.DB.prepare(
      'INSERT INTO customers (id, name, phone, email, postcode, source, vehicles_json) VALUES (?, ?, ?, ?, ?, ?, ?)',
    )
      .bind(custId, p.name, p.phone, p.email, p.postcode || 'BD1', channel, JSON.stringify(p.vehicleReg ? [regUpper] : []))
      .run();

    const score = (p.vehicleReg ? 25 : 0) + (p.postcode?.toUpperCase().startsWith('BD') ? 20 : 10) + 40;
    const enqId = `enq-${Date.now()}`;
    const status = score >= 60 ? 'QUALIFIED' : 'NEW';
    await c.env.DB.prepare(
      `INSERT INTO enquiries (id, customer_id, customer_name, phone, email, channel, vehicle_reg, product_name, score, status, is_out_of_stock_request, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
      .bind(enqId, custId, p.name, p.phone, p.email, channel, regUpper, authoritativeProductName, score, status, p.isOutOfStockRequest ? 1 : 0, now)
      .run();

    const qCount = (await c.env.DB.prepare('SELECT COUNT(*) as cnt FROM quotations').first<{ cnt: number }>())?.cnt || 0;
    const quoteId = `Q-${1045 + qCount}`;
    const contactTarget = channel === 'EMAIL' ? p.email : p.phone;
    const payLink = `/quote/${quoteId}`;

    await c.env.DB.prepare(
      `INSERT INTO quotations (id, customer_id, customer_name, channel, contact_target, vehicle_reg, product_name, subtotal, vat, total, status, pay_link, reply_sent_at, last_reply_text)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
      .bind(quoteId, custId, p.name, channel, contactTarget, regUpper, authoritativeProductName, subtotal, vat, total, quoteStatus, payLink, null, '')
      .run();

    const thrId = `thr-${Date.now()}`;
    const msgText = p.message || `${p.isOutOfStockRequest ? '[Out-of-Stock Request] ' : ''}Enquiry for ${authoritativeProductName} (${regUpper})`;
    const timeStr = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    await c.env.DB.prepare(
      'INSERT INTO inbox_threads (id, customer_name, channel, handle, quote_id, status, messages_json) VALUES (?, ?, ?, ?, ?, ?, ?)',
    )
      .bind(thrId, p.name, channel, contactTarget, quoteId, 'AWAITING_REPLY', JSON.stringify([{ from: 'CUSTOMER', text: msgText, time: timeStr }]))
      .run();

    await addAudit(c.env.DB, 'web-intake', 'CREATE_ENQUIRY', 'Quote', `${quoteId} created from ${channel} for ${authoritativeProductName}`);
    let customerAccessToken: string | undefined;
    if (c.env.AUTH_SECRET) {
      try {
        customerAccessToken = await signCustomerAccessToken({ quoteId }, c.env.AUTH_SECRET);
      } catch {
        // Secret misconfigured
      }
    }
    return c.json({
      enquiry: { id: enqId, customerName: p.name, channel, score, status },
      quotation: { id: quoteId, total, status: quoteStatus, payLink },
      customer: { id: custId, name: p.name },
      customerAccessToken,
    });
  },
);

app.openapi(
  createRoute({
    method: 'post',
    path: '/api/quotations/{id}/accept-reply',
    tags: ['CRM'],
    summary: 'Accept quotation and reply to origin channel',
    request: {
      params: z.object({ id: z.string() }),
      body: { content: { 'application/json': { schema: z.object({ replyText: z.string().optional() }).optional() } } },
    },
    responses: { 200: { description: 'Replied' }, 403: { description: 'Forbidden' }, 404: { description: 'Not found' } },
  }),
  async (c) => {
    const staff = c.get('staff')!;
    if (!hasPermission(staff.role, 'crm:write')) {
      return c.json({ message: 'Forbidden: Role cannot reply to quotations' }, 403);
    }
    const { id } = c.req.valid('param');
    const authz = await authorizeCustomerOrStaff(c, { quoteId: id });
    if (!authz.authorized) {
      return c.json({ message: authz.message }, authz.status);
    }
    const q = (await c.env.DB.prepare('SELECT * FROM quotations WHERE id = ?').bind(id).first()) as any;
    if (!q) return c.json({ message: 'Quotation not found' }, 404);

    let custom = '';
    try {
      const body = await c.req.json();
      custom = body?.replyText?.trim() || '';
    } catch {
      // empty body
    }

    const replyBody =
      custom ||
      `Hi ${q.customer_name}, your VELTRACKERS quote ${q.id} for ${q.product_name} (£${Number(q.total).toFixed(2)} inc VAT) is approved. Review & pay: ${q.pay_link}`;
    const formatted = `[Sent via ${q.channel} to ${q.contact_target}] ${replyBody}`;
    const sentAt = new Date().toISOString();

    await c.env.DB.prepare('UPDATE quotations SET status = ?, reply_sent_at = ?, last_reply_text = ? WHERE id = ?')
      .bind('SENT', sentAt, formatted, q.id)
      .run();

    const thr = (await c.env.DB.prepare('SELECT * FROM inbox_threads WHERE quote_id = ?').bind(q.id).first()) as any;
    if (thr) {
      const msgs = JSON.parse(thr.messages_json || '[]');
      msgs.push({
        from: 'STAFF',
        text: formatted,
        time: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
      });
      await c.env.DB.prepare('UPDATE inbox_threads SET status = ?, messages_json = ? WHERE id = ?')
        .bind('REPLIED', JSON.stringify(msgs), thr.id)
        .run();
    }

    await addAudit(c.env.DB, staff.email, 'ACCEPT_AND_REPLY', 'Quote', `${q.id} replied on ${q.channel} -> ${q.contact_target}`);
    const updated = await c.env.DB.prepare('SELECT * FROM quotations WHERE id = ?').bind(q.id).first();
    return c.json({ quote: updated }, 200);
  },
);

app.openapi(
  createRoute({
    method: 'patch',
    path: '/api/installations/{id}',
    tags: ['Operations'],
    summary: 'Update installation job status',
    request: {
      params: z.object({ id: z.string() }),
      body: { content: { 'application/json': { schema: z.object({ status: z.string() }) } } },
    },
    responses: { 200: { description: 'Updated' }, 404: { description: 'Not found' } },
  }),
  async (c) => {
    const staff = c.get('staff')!;
    if (!hasPermission(staff.role, 'installations:update_status')) {
      return c.json({ message: 'Forbidden: Role cannot update installation status' }, 403);
    }
    const { id } = c.req.valid('param');
    const { status } = c.req.valid('json');
    const ALLOWED_JOB_STATUSES = ['NEW', 'ASSIGNED', 'IN_PROGRESS', 'COMPLETE', 'CANCELLED'];
    if (!ALLOWED_JOB_STATUSES.includes(status)) {
      return c.json({ message: `Invalid installation status '${status}'` }, 400);
    }
    const job = (await c.env.DB.prepare('SELECT * FROM installations WHERE id = ?').bind(id).first()) as any;
    if (!job) return c.json({ message: 'Installation job not found' }, 404);
    if (staff.role === 'INSTALLER_OWN') {
      const dupName = (await c.env.DB.prepare(
        "SELECT COUNT(*) as cnt FROM users WHERE name = ? AND role = 'INSTALLER_OWN'",
      )
        .bind(staff.name)
        .first()) as { cnt: number } | null;
      if ((dupName?.cnt || 0) > 1) {
        return c.json({ message: 'Forbidden: Ambiguous installer name; unique installer ID required' }, 403);
      }
    }
    if (!canAccessInstallation(staff, job)) {
      return c.json({ message: 'Forbidden: You can only update installation jobs assigned to you' }, 403);
    }
    await c.env.DB.prepare('UPDATE installations SET status = ? WHERE id = ?').bind(status, id).run();
    await addAudit(c.env.DB, staff.email, 'UPDATE_JOB', 'Job', `${id} moved to ${status}`);
    return c.json(await c.env.DB.prepare('SELECT * FROM installations WHERE id = ?').bind(id).first(), 200);
  },
);

app.openapi(
  createRoute({
    method: 'patch',
    path: '/api/follow-ups/{id}',
    tags: ['CRM'],
    summary: 'Update follow-up status',
    request: {
      params: z.object({ id: z.string() }),
      body: { content: { 'application/json': { schema: z.object({ status: z.string() }) } } },
    },
    responses: { 200: { description: 'Updated' }, 404: { description: 'Not found' } },
  }),
  async (c) => {
    const staff = c.get('staff')!;
    if (!hasPermission(staff.role, 'crm:write')) {
      return c.json({ message: 'Forbidden: Role cannot update follow-ups' }, 403);
    }
    const { id } = c.req.valid('param');
    const { status } = c.req.valid('json');
    const ALLOWED_FOLLOWUP_STATUSES = ['NEW', 'PENDING', 'DUE', 'IN_PROGRESS', 'DONE', 'COMPLETE', 'CANCELLED'];
    if (!ALLOWED_FOLLOWUP_STATUSES.includes(status)) {
      return c.json({ message: `Invalid follow-up status '${status}'` }, 400);
    }
    const fu = await c.env.DB.prepare('SELECT * FROM follow_ups WHERE id = ?').bind(id).first();
    if (!fu) return c.json({ message: 'Follow-up not found' }, 404);
    await c.env.DB.prepare('UPDATE follow_ups SET status = ? WHERE id = ?').bind(status, id).run();
    await addAudit(c.env.DB, staff.email, 'UPDATE_FOLLOWUP', 'FollowUp', `${id} -> ${status}`);
    return c.json(await c.env.DB.prepare('SELECT * FROM follow_ups WHERE id = ?').bind(id).first(), 200);
  },
);

app.doc('/openapi.json', {
  openapi: '3.1.0',
  info: {
    version: '1.0.0',
    title: 'VELTRACKERS & InvisiTrack CRM API (Cloudflare Workers + D1)',
  },
});

app.get(
  '/docs',
  Scalar({
    url: '/openapi.json',
    pageTitle: 'VELTRACKERS API Reference',
  }),
);

export default app;
