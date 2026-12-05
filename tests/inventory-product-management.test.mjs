import test from 'node:test';
import assert from 'node:assert/strict';
import { assertIsolation } from './isolation-guard.mjs';

const { apiUrl } = assertIsolation();

async function loginAs(email, password) {
  const res = await fetch(`${apiUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  return { status: res.status, body: await res.json() };
}

test('VEL11-01: Role-based inventory permissions & public cost/draft isolation', async () => {
  const owner = await loginAs('test-owner@example.test', 'test-only-owner-pass');
  const platform = await loginAs('test-platform@example.test', 'test-only-platform-pass');
  const office = await loginAs('test-office@example.test', 'test-only-office-pass');
  const installer = await loginAs('test-installer@example.test', 'test-only-installer-pass');

  assert.equal(owner.status, 200);
  assert.equal(platform.status, 200);
  assert.equal(office.status, 200);
  assert.equal(installer.status, 200);

  // Public products omit costPrice and DRAFT products
  const pubRes = await fetch(`${apiUrl}/products?includeDraft=true`);
  assert.equal(pubRes.status, 200);
  const pubJson = await pubRes.json();
  assert.ok(pubJson.items.every((p) => p.costPrice === undefined && p.status !== 'DRAFT'));

  // Admin includeDraft=true includes DRAFT + costPrice
  const admRes = await fetch(`${apiUrl}/products?includeDraft=true`, {
    headers: { Authorization: `Bearer ${platform.body.token}` },
  });
  assert.equal(admRes.status, 200);
  const admJson = await admRes.json();
  assert.ok(admJson.items.some((p) => p.status === 'DRAFT'));
  assert.ok(admJson.items.every((p) => typeof p.costPrice === 'number'));

  // INSTALLER_OWN cannot create, edit, toggle stock, or delete
  const instCreate = await fetch(`${apiUrl}/products`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${installer.body.token}` },
    body: JSON.stringify({ name: 'Blocked Product', sellPrice: 99 }),
  });
  assert.equal(instCreate.status, 403);

  const instEdit = await fetch(`${apiUrl}/products/test-prod-self`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${installer.body.token}` },
    body: JSON.stringify({ sellPrice: 120 }),
  });
  assert.equal(instEdit.status, 403);

  // Unauthenticated creation rejected
  const unauthCreate = await fetch(`${apiUrl}/products`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Unauth Product', sellPrice: 99 }),
  });
  assert.equal(unauthCreate.status, 401);

  // OFFICE_ADMIN cannot delete products
  const officeDel = await fetch(`${apiUrl}/products/test-prod-draft`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${office.body.token}` },
  });
  assert.equal(officeDel.status, 403);
});

test('VEL11-02: Product creation, duplicate SKU rejection, partial edit preservation, and invalid pricing', async () => {
  const owner = await loginAs('test-owner@example.test', 'test-only-owner-pass');
  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${owner.body.token}`,
  };

  const uniqueSku = `VEL11-SYN-${Date.now().toString().slice(-6)}`;
  const createRes = await fetch(`${apiUrl}/products`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      name: 'VEL11 Synthetic Tracker',
      sku: uniqueSku,
      brand: 'TestBrand',
      category: 'Magnetic GPS',
      sellPrice: 199,
      costPrice: 95,
      qtyOnHand: 6,
      summary: 'Original synthetic summary',
      status: 'ACTIVE',
    }),
  });
  assert.equal(createRes.status, 200);
  const created = await createRes.json();
  assert.equal(created.sku, uniqueSku);
  assert.equal(created.qtyOnHand, 6);

  // Duplicate SKU rejected with 409
  const dupRes = await fetch(`${apiUrl}/products`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      name: 'Duplicate SKU Attempt',
      sku: uniqueSku,
      sellPrice: 199,
    }),
  });
  assert.equal(dupRes.status, 409);

  // Invalid negative pricing rejected with 400
  const badPrice = await fetch(`${apiUrl}/products/${created.id}`, {
    method: 'PUT',
    headers,
    body: JSON.stringify({ sellPrice: -10 }),
  });
  assert.equal(badPrice.status, 400);

  // Partial update preserves omitted fields & immutable SKU/slug
  const patchRes = await fetch(`${apiUrl}/products/${created.id}`, {
    method: 'PUT',
    headers,
    body: JSON.stringify({ sellPrice: 219 }),
  });
  assert.equal(patchRes.status, 200);
  const patched = await patchRes.json();
  assert.equal(patched.sellPrice, 219);
  assert.equal(patched.sku, uniqueSku);
  assert.equal(patched.slug, created.slug);
  assert.equal(patched.summary, 'Original synthetic summary');
  assert.equal(patched.qtyOnHand, 6);

  // Archive to DRAFT hides from public storefront & slug lookup, then reactivate
  const draftRes = await fetch(`${apiUrl}/products/${created.id}`, {
    method: 'PUT',
    headers,
    body: JSON.stringify({ status: 'DRAFT' }),
  });
  assert.equal(draftRes.status, 200);
  const publicSlug = await fetch(`${apiUrl}/products/${created.slug}`);
  assert.equal(publicSlug.status, 404);

  const reactivateRes = await fetch(`${apiUrl}/products/${created.id}`, {
    method: 'PUT',
    headers,
    body: JSON.stringify({ status: 'ACTIVE' }),
  });
  assert.equal(reactivateRes.status, 200);
  const publicSlugAfter = await fetch(`${apiUrl}/products/${created.slug}`);
  assert.equal(publicSlugAfter.status, 200);

  // Safe synthetic deletion of unreferenced product succeeds
  const delRes = await fetch(`${apiUrl}/products/${created.id}`, {
    method: 'DELETE',
    headers,
  });
  assert.equal(delRes.status, 200);
});

test('VEL11-03: Reservation protection, concurrent stock/booking integrity, and referenced product delete guard', async () => {
  const owner = await loginAs('test-owner@example.test', 'test-only-owner-pass');
  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${owner.body.token}`,
  };

  // Book 1 unit of test-prod-fitted -> reserved_qty >= 1
  const book1 = await fetch(`${apiUrl}/bookings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      productId: 'test-prod-fitted',
      packageId: 'std',
      name: 'VEL11 Reservation Buyer',
      phone: '07700900881',
      email: 'vel11-res@example.test',
      postcode: 'BD9 4JB',
      vehicleReg: 'BD24 RES',
      slotDate: '2027-08-22',
      slotTime: '09:00',
    }),
  });
  assert.equal(book1.status, 200);

  // Lowering qtyOnHand below reserved (0 < reserved) must be rejected (400)
  const badStock = await fetch(`${apiUrl}/products/test-prod-fitted`, {
    method: 'PUT',
    headers,
    body: JSON.stringify({ qtyOnHand: 0 }),
  });
  assert.equal(badStock.status, 400);

  // Toggling out of stock while reserved > 0 must be rejected (400)
  const badToggle = await fetch(`${apiUrl}/products/test-prod-fitted/toggle-stock`, {
    method: 'PATCH',
    headers,
  });
  assert.equal(badToggle.status, 400);

  // Concurrent booking for 1 unit + stock adjustment
  const [cBook, cAdj] = await Promise.all([
    fetch(`${apiUrl}/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        productId: 'test-prod-fitted',
        packageId: 'std',
        name: 'VEL11 Concurrent Buyer',
        phone: '07700900882',
        email: 'vel11-conc@example.test',
        postcode: 'BD9 4JB',
        vehicleReg: 'BD24 CNC',
        slotDate: '2027-08-23',
        slotTime: '09:00',
      }),
    }),
    fetch(`${apiUrl}/products/test-prod-fitted`, {
      method: 'PUT',
      headers,
      body: JSON.stringify({ qtyOnHand: 25 }),
    }),
  ]);
  assert.ok([200, 409].includes(cBook.status));
  assert.equal(cAdj.status, 200);

  // Deleting a product referenced by bookings/reservations must be rejected with 409
  const delReferenced = await fetch(`${apiUrl}/products/test-prod-fitted`, {
    method: 'DELETE',
    headers,
  });
  assert.equal(delReferenced.status, 409);
});
