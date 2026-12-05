import test from 'node:test';
import assert from 'node:assert/strict';

const WEB_URL = process.env.TEST_WEB_URL || 'http://127.0.0.1:3095';
const API_URL = process.env.TEST_API_URL || 'http://127.0.0.1:4599/api';

test('VEL06-01: Homepage renders white-first sections, skip link, and no fabricated ratings', async () => {
  const res = await fetch(`${WEB_URL}/`);
  assert.equal(res.status, 200);
  const html = await res.text();
  assert.match(html, /Skip to main content/);
  assert.match(html, /Your vehicle\./);
  assert.match(html, /Vehicle Protection Finder/);
  assert.match(html, /Interactive Fleet Demonstration/);
  assert.doesNotMatch(html, /4\.9\s*\(48 reviews\)/i);
});

test('VEL06-02: All existing public routes linked from header and footer return 200', async () => {
  const routes = [
    '/products',
    '/vehicles/cars',
    '/vehicles/vans',
    '/vehicles/motorhomes',
    '/vehicles/plant-machinery',
    '/fleet-tracking',
    '/track',
    '/certifications',
    '/about',
    '/contact',
  ];
  for (const route of routes) {
    const res = await fetch(`${WEB_URL}${route}`);
    assert.equal(res.status, 200, `Expected 200 for ${route}`);
  }
});

test('VEL06-03: Public product & demo fleet API contracts stay secured', async () => {
  const prodRes = await fetch(`${API_URL}/products`);
  assert.equal(prodRes.status, 200);
  const prodData = await prodRes.json();
  assert.equal(prodData.total, 4);
  assert.ok(prodData.items.every((p) => !('costPrice' in p) && p.status === 'ACTIVE'));

  const demoRes = await fetch(`${API_URL}/fleet/telemetry?mode=demo`);
  assert.equal(demoRes.status, 200);
  const demoData = await demoRes.json();
  assert.equal(demoData.trucks.length, 10);

  const liveRes = await fetch(`${API_URL}/fleet/telemetry?mode=live`);
  assert.equal(liveRes.status, 401);
});
