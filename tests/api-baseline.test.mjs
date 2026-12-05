import test from 'node:test';
import assert from 'node:assert/strict';
import { assertIsolation } from './isolation-guard.mjs';

const { apiUrl } = assertIsolation();
let adminToken = '';

test('1. Health check returns ok', async () => {
  const res = await fetch(`${apiUrl}/health`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.status, 'ok');
  assert.equal(body.database, 'cloudflare-d1');
});

test('2. Public product listing returns 4 ACTIVE synthetic products and excludes DRAFT', async () => {
  const res = await fetch(`${apiUrl}/products`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.total, 4);
  assert.ok(body.items.every((p) => p.status === 'ACTIVE'));
  assert.ok(!body.items.some((p) => p.slug === 'test-draft-tracker'));
});

test('3. Product filtering (install=with, install=without, q)', async () => {
  const withRes = await (await fetch(`${apiUrl}/products?install=with`)).json();
  assert.equal(withRes.total, 1);
  assert.equal(withRes.items[0].sku, 'TEST-FIT-01');

  const withoutRes = await (await fetch(`${apiUrl}/products?install=without`)).json();
  assert.equal(withoutRes.total, 3);

  const searchRes = await (await fetch(`${apiUrl}/products?q=Self-Install`)).json();
  assert.equal(searchRes.total, 1);
  assert.equal(searchRes.items[0].sku, 'TEST-SELF-01');
});

test('4. Product detail by slug returns synthetic product', async () => {
  const res = await fetch(`${apiUrl}/products/test-fitted-s5-tracker`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.sku, 'TEST-FIT-01');
  assert.equal(body.sellPrice, 499);
});

test('5. Admin CRM overview rejects unauthenticated requests (401)', async () => {
  const res = await fetch(`${apiUrl}/crm/overview`);
  assert.equal(res.status, 401);
});

test('6. Staff authentication with synthetic OWNER_ADMIN returns token', async () => {
  const res = await fetch(`${apiUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'test-owner@example.test',
      password: 'test-only-owner-pass',
    }),
  });
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.ok(body.token);
  assert.equal(body.user.role, 'OWNER_ADMIN');
  adminToken = body.token;
});

test('7. Authenticated admin overview returns synthetic CRM & inventory counts', async () => {
  const res = await fetch(`${apiUrl}/crm/overview`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.ok(body.customers.length >= 1);
  assert.ok(body.quotations.length >= 1);
  assert.ok(body.bookings.length >= 1);
});

test('8. Availability check returns open fitting slots for synthetic fitted product', async () => {
  const res = await fetch(`${apiUrl}/availability?productId=test-prod-fitted&date=2026-12-15`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.inStock, true);
  assert.equal(body.isBookable, true);
  assert.ok(body.slotsAvailable.includes('09:00'));
});

test('9. Quotation, booking tracking, and invoice retrieval require authorization and succeed with staff token', async () => {
  assert.equal((await fetch(`${apiUrl}/quotes/TEST-Q-01`)).status, 401);
  assert.equal((await fetch(`${apiUrl}/bookings/TEST-BK-01`)).status, 401);
  assert.equal((await fetch(`${apiUrl}/invoices/TEST-INV-01`)).status, 401);

  const headers = { Authorization: `Bearer ${adminToken}` };
  const q = await (await fetch(`${apiUrl}/quotes/TEST-Q-01`, { headers })).json();
  assert.equal(q.total, 499);

  const bk = await (await fetch(`${apiUrl}/bookings/TEST-BK-01`, { headers })).json();
  assert.equal(bk.bookingId, 'TEST-BK-01');

  const inv = await (await fetch(`${apiUrl}/invoices/TEST-INV-01`, { headers })).json();
  assert.equal(inv.id, 'TEST-INV-01');
});

test('10. Installation workflow status update succeeds when authenticated', async () => {
  const res = await fetch(`${apiUrl}/installations/TEST-JOB-01`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`,
    },
    body: JSON.stringify({ status: 'IN_PROGRESS' }),
  });
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.status, 'IN_PROGRESS');
});

test('11. Public fleet telemetry demo mode returns anonymized DEMO-TRK-01', async () => {
  const res = await fetch(`${apiUrl}/fleet/telemetry?mode=demo`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.isDemo, true);
  assert.equal(body.trucks[0].unitCode, 'DEMO-TRK-01');
});

test('12. [DEF-C01 FIXED] mode=live telemetry rejects unauthenticated access (401)', async () => {
  const res = await fetch(`${apiUrl}/fleet/telemetry?mode=live`);
  assert.equal(res.status, 401);
});

test('13. [DEF-H02 FIXED] Public /products omits costPrice', async () => {
  const body = await (await fetch(`${apiUrl}/products`)).json();
  assert.equal('costPrice' in body.items[0], false);
});

test('14. [DEF-H03 FIXED] Public /products/{slug} returns 404 for DRAFT product', async () => {
  const res = await fetch(`${apiUrl}/products/test-draft-tracker`);
  assert.equal(res.status, 404);
});
