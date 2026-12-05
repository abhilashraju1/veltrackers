import test from 'node:test';
import assert from 'node:assert/strict';
import { assertIsolation } from './isolation-guard.mjs';

const { apiUrl } = assertIsolation();
const TEST_SECRET = 'veltrackers-isolated-test-secret-only-not-prod';

async function signHmac(payloadObj, secret = TEST_SECRET) {
  const b64u = (buf) => Buffer.from(buf).toString('base64url');
  const encoded = b64u(JSON.stringify(payloadObj));
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(encoded));
  return `${encoded}.${b64u(sig)}`;
}

const signAdminToken = (user, secret = TEST_SECRET, ttlMs = 7 * 86400 * 1000) =>
  signHmac({ ...user, iat: Date.now(), exp: Date.now() + ttlMs }, secret);

const signCustomerAccessToken = (scope, secret = TEST_SECRET, ttlMs = 30 * 86400 * 1000) =>
  signHmac({ typ: 'customer_access', ...scope, iat: Date.now(), exp: Date.now() + ttlMs }, secret);

async function login(email, password) {
  const res = await fetch(`${apiUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  assert.equal(res.status, 200);
  return (await res.json()).token;
}

let ownerToken = '';
let platformToken = '';
let officeToken = '';
let installerToken = '';
let installer2Token = '';
let unknownRoleToken = '';
let cust1Token = '';
let cust2Token = '';

test('Authz-Setup: Sign in synthetic staff roles & mint scoped customer tokens', async () => {
  ownerToken = await login('test-owner@example.test', 'test-only-owner-pass');
  platformToken = await login('test-platform@example.test', 'test-only-platform-pass');
  officeToken = await login('test-office@example.test', 'test-only-office-pass');
  installerToken = await login('test-installer@example.test', 'test-only-installer-pass');
  installer2Token = await login('test-installer2@example.test', 'test-only-installer-pass');
  unknownRoleToken = await login('test-unknown@example.test', 'test-only-installer-pass');

  cust1Token = await signCustomerAccessToken({ bookingId: 'TEST-BK-01', quoteId: 'TEST-Q-01', invoiceId: 'TEST-INV-01' }, TEST_SECRET);
  cust2Token = await signCustomerAccessToken({ bookingId: 'TEST-BK-02', quoteId: 'TEST-Q-02', invoiceId: 'TEST-INV-02' }, TEST_SECRET);
});

test('Authz-01: Missing authentication returns 401 on protected staff endpoints', async () => {
  assert.equal((await fetch(`${apiUrl}/crm/overview`)).status, 401);
  assert.equal((await fetch(`${apiUrl}/products`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' })).status, 401);
});

test('Authz-02: Invalid authentication returns 401', async () => {
  const res = await fetch(`${apiUrl}/crm/overview`, { headers: { Authorization: 'Bearer bad.sig' } });
  assert.equal(res.status, 401);
});

test('Authz-03: Unknown role in DB is rejected with 403 even with valid token', async () => {
  const res = await fetch(`${apiUrl}/crm/overview`, { headers: { Authorization: `Bearer ${unknownRoleToken}` } });
  assert.equal(res.status, 403);
});

test('Authz-04: Client-supplied forged role in token is ignored (DB role enforced)', async () => {
  // Mint token claiming OWNER_ADMIN for usr-test-installer (whose DB role is INSTALLER_OWN)
  const forgedToken = await signAdminToken({ id: 'usr-test-installer', email: 'test-installer@example.test', role: 'OWNER_ADMIN' }, TEST_SECRET);
  const res = await fetch(`${apiUrl}/products/test-prod-self`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${forgedToken}` },
  });
  assert.equal(res.status, 403);
});

test('Authz-05: Stale/deleted staff identity in token is rejected with 401', async () => {
  const staleToken = await signAdminToken({ id: 'usr-deleted-999', email: 'deleted@example.test', role: 'OWNER_ADMIN' }, TEST_SECRET);
  const res = await fetch(`${apiUrl}/crm/overview`, { headers: { Authorization: `Bearer ${staleToken}` } });
  assert.equal(res.status, 401);
});

test('Authz-06: OWNER_ADMIN & PLATFORM_ADMIN can access CRM and create/delete synthetic product', async () => {
  const crmRes = await fetch(`${apiUrl}/crm/overview`, { headers: { Authorization: `Bearer ${platformToken}` } });
  assert.equal(crmRes.status, 200);

  const createRes = await fetch(`${apiUrl}/products`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ownerToken}` },
    body: JSON.stringify({ name: 'Temp Synthetic Test Product', sellPrice: 199 }),
  });
  assert.equal(createRes.status, 200);
  const created = await createRes.json();

  const delRes = await fetch(`${apiUrl}/products/${created.id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${ownerToken}` },
  });
  assert.equal(delRes.status, 200);
});

test('Authz-07: OFFICE_ADMIN can access CRM & edit products but cannot delete products (403)', async () => {
  assert.equal((await fetch(`${apiUrl}/crm/overview`, { headers: { Authorization: `Bearer ${officeToken}` } })).status, 200);
  const delRes = await fetch(`${apiUrl}/products/test-prod-self`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${officeToken}` },
  });
  assert.equal(delRes.status, 403);
});

test('Authz-08: INSTALLER_OWN cannot delete products, edit pricing, or toggle stock (403)', async () => {
  assert.equal((await fetch(`${apiUrl}/products/test-prod-self`, { method: 'DELETE', headers: { Authorization: `Bearer ${installerToken}` } })).status, 403);
  assert.equal((await fetch(`${apiUrl}/products/test-prod-self`, { method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${installerToken}` }, body: JSON.stringify({ sellPrice: 1 }) })).status, 403);
  assert.equal((await fetch(`${apiUrl}/products/test-prod-self/toggle-stock`, { method: 'PATCH', headers: { Authorization: `Bearer ${installerToken}` } })).status, 403);
  assert.equal((await fetch(`${apiUrl}/products`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${installerToken}` }, body: JSON.stringify({ name: 'Rogue' }) })).status, 403);
});

test('Authz-09: INSTALLER_OWN overview is scoped to assigned jobs only (no customer/invoice/CRM leak)', async () => {
  const res = await fetch(`${apiUrl}/crm/overview`, { headers: { Authorization: `Bearer ${installerToken}` } });
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.customers.length, 0);
  assert.equal(body.quotations.length, 0);
  assert.equal(body.invoices.length, 0);
  assert.equal(body.installations.length, 1);
  assert.equal(body.installations[0].id, 'TEST-JOB-01');
});

test('Authz-10: INSTALLER_OWN can update own assigned job, blocked from another installer job (403)', async () => {
  const ownRes = await fetch(`${apiUrl}/installations/TEST-JOB-01`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${installerToken}` },
    body: JSON.stringify({ status: 'IN_PROGRESS' }),
  });
  assert.equal(ownRes.status, 200);

  const otherRes = await fetch(`${apiUrl}/installations/TEST-JOB-02`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${installerToken}` },
    body: JSON.stringify({ status: 'COMPLETE' }),
  });
  assert.equal(otherRes.status, 403);
});

test('Authz-11: INSTALLER_OWN cannot allocate installers (403) or read customer quotes/invoices (403)', async () => {
  assert.equal((await fetch(`${apiUrl}/installations/TEST-JOB-01/allocate`, { method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${installerToken}` }, body: JSON.stringify({ installer: 'Test Installer Two' }) })).status, 403);
  assert.equal((await fetch(`${apiUrl}/quotes/TEST-Q-01`, { headers: { Authorization: `Bearer ${installerToken}` } })).status, 403);
  assert.equal((await fetch(`${apiUrl}/invoices/TEST-INV-01`, { headers: { Authorization: `Bearer ${installerToken}` } })).status, 403);
});

test('Authz-12: Unauthenticated customer lookup without token returns 401 (no PII exposure)', async () => {
  for (const path of ['/bookings/TEST-BK-01', '/quotes/TEST-Q-01', '/invoices/TEST-INV-01']) {
    const res = await fetch(`${apiUrl}${path}`);
    assert.equal(res.status, 401);
    const text = await res.text();
    assert.equal(text.includes('Jordan Test'), false);
    assert.equal(text.includes('TEST23 VLT'), false);
  }
});

test('Authz-13: Cross-customer booking, quotation, and invoice access returns 403', async () => {
  assert.equal((await fetch(`${apiUrl}/bookings/TEST-BK-02?token=${encodeURIComponent(cust1Token)}`)).status, 403);
  assert.equal((await fetch(`${apiUrl}/quotes/TEST-Q-02?token=${encodeURIComponent(cust1Token)}`)).status, 403);
  assert.equal((await fetch(`${apiUrl}/invoices/TEST-INV-02?token=${encodeURIComponent(cust1Token)}`)).status, 403);
  assert.equal((await fetch(`${apiUrl}/bookings/TEST-BK-01?token=${encodeURIComponent(cust2Token)}`)).status, 403);
});

test('Authz-14: Invalid or expired customer token returns 401', async () => {
  const expired = await signCustomerAccessToken({ bookingId: 'TEST-BK-01' }, TEST_SECRET, -1000);
  assert.equal((await fetch(`${apiUrl}/bookings/TEST-BK-01?token=${encodeURIComponent(expired)}`)).status, 401);
  assert.equal((await fetch(`${apiUrl}/bookings/TEST-BK-01?token=tampered.token`)).status, 401);
});

test('Authz-15: Valid scoped customer token accesses own booking, quote, and invoice', async () => {
  const bk = await fetch(`${apiUrl}/bookings/TEST-BK-01?token=${encodeURIComponent(cust1Token)}`);
  assert.equal(bk.status, 200);
  assert.equal((await bk.json()).customerName, 'Jordan Test');

  const q = await fetch(`${apiUrl}/quotes/TEST-Q-01?token=${encodeURIComponent(cust1Token)}`);
  assert.equal(q.status, 200);

  const inv = await fetch(`${apiUrl}/invoices/TEST-INV-01?token=${encodeURIComponent(cust1Token)}`);
  assert.equal(inv.status, 200);
});
