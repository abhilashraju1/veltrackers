import test from 'node:test';
import assert from 'node:assert/strict';

const WEB_URL = process.env.TEST_WEB_URL || 'http://127.0.0.1:3095';
const API_URL = process.env.TEST_API_URL || 'http://127.0.0.1:4599/api';

test('VEL07-01: Catalogue page renders white-first layout without fabricated ratings', async () => {
  const res = await fetch(`${WEB_URL}/products`);
  assert.equal(res.status, 200);
  const html = await res.text();
  assert.match(html, /Loading catalogue\.\.\.|Vehicle &amp; Fleet Security Catalogue/);
  assert.doesNotMatch(html, /4\.9\s*\(48 reviews\)/i);
});

test('VEL07-02: Vehicle category routes and invalid category fallback render cleanly', async () => {
  for (const type of ['cars', 'vans', 'motorhomes', 'plant-machinery', 'unknown-type']) {
    const res = await fetch(`${WEB_URL}/vehicles/${type}`);
    assert.equal(res.status, 200, `Expected 200 for /vehicles/${type}`);
  }
});

test('VEL07-03: Product detail page renders valid slug without fabricated aggregateRating and handles draft/invalid safely', async () => {
  const okRes = await fetch(`${WEB_URL}/products/test-fitted-s5-tracker`);
  assert.equal(okRes.status, 200);
  const html = await okRes.text();
  assert.match(html, /Test Synthetic Fitted S5 Tracker/);
  assert.doesNotMatch(html, /aggregateRating/);
  assert.doesNotMatch(html, /4\.9\s*\(48 reviews\)/i);

  const draftApi = await fetch(`${API_URL}/products/test-draft-tracker`);
  assert.equal(draftApi.status, 404);
});

test('VEL07-04: Public API filters, empty results, out-of-stock visibility, and costPrice exclusion', async () => {
  const allRes = await (await fetch(`${API_URL}/products`)).json();
  assert.equal(allRes.total, 4);
  assert.ok(allRes.items.every((p) => !('costPrice' in p) && p.status === 'ACTIVE' && p.imageUrl));
  assert.ok(allRes.items.some((p) => p.inStock === false));

  const combined = await (await fetch(`${API_URL}/products?install=with&inStock=true&q=S5`)).json();
  assert.equal(combined.total, 1);
  assert.equal(combined.items[0].slug, 'test-fitted-s5-tracker');

  const empty = await (await fetch(`${API_URL}/products?q=NONEXISTENT_QUERY_XYZ`)).json();
  assert.equal(empty.total, 0);
});

test('VEL07-05: Package pricing consistency & invalid package rejection on bookings and enquiries', async () => {
  const validEnq = await fetch(`${API_URL}/enquiries`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      productId: 'test-prod-self',
      packageId: 'sim90',
      productName: 'Test Synthetic Self-Install Tracker',
      name: 'VEL07 Test User',
      email: 'vel07@example.test',
      phone: '07700900077',
      sellPrice: 1, // tampered client price must be ignored
    }),
  });
  assert.equal(validEnq.status, 200);
  const enqData = await validEnq.json();
  assert.equal(enqData.quotation.total, 184); // 149 + 35

  const badPkg = await fetch(`${API_URL}/enquiries`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      productId: 'test-prod-self',
      packageId: 'invalid-pkg',
      name: 'VEL07 Test User',
      email: 'vel07@example.test',
      phone: '07700900077',
    }),
  });
  assert.equal(badPkg.status, 400);
});
