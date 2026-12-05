import test from 'node:test';
import assert from 'node:assert/strict';
import { assertIsolation } from './isolation-guard.mjs';

const { apiUrl } = assertIsolation();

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
let installerToken = '';

test('E-Setup: Sign in synthetic staff', async () => {
  ownerToken = await login('test-owner@example.test', 'test-only-owner-pass');
  installerToken = await login('test-installer@example.test', 'test-only-installer-pass');
});

test('E-01: Public /products and /products/{slug} exclude costPrice', async () => {
  const list = await (await fetch(`${apiUrl}/products`)).json();
  assert.ok(list.items.every((p) => !('costPrice' in p)));

  const single = await (await fetch(`${apiUrl}/products/test-fitted-s5-tracker`)).json();
  assert.equal('costPrice' in single, false);
});

test('E-02: Authorized admin receives costPrice; INSTALLER_OWN does not', async () => {
  const adminList = await (await fetch(`${apiUrl}/products?includeDraft=true`, {
    headers: { Authorization: `Bearer ${ownerToken}` },
  })).json();
  assert.equal(adminList.items.length, 5);
  assert.ok(adminList.items.every((p) => typeof p.costPrice === 'number'));

  const instList = await (await fetch(`${apiUrl}/products?includeDraft=true`, {
    headers: { Authorization: `Bearer ${installerToken}` },
  })).json();
  assert.equal(instList.items.length, 4);
  assert.ok(instList.items.every((p) => !('costPrice' in p)));
});

test('E-03: Draft product is isolated from public /products, search, availability, and slug lookup', async () => {
  assert.equal((await fetch(`${apiUrl}/products/test-draft-tracker`)).status, 404);
  assert.equal((await fetch(`${apiUrl}/availability?productId=test-prod-draft`)).status, 404);
  const search = await (await fetch(`${apiUrl}/products?q=Draft`)).json();
  assert.equal(search.total, 0);

  const adminDraft = await fetch(`${apiUrl}/products/test-draft-tracker`, {
    headers: { Authorization: `Bearer ${ownerToken}` },
  });
  assert.equal(adminDraft.status, 200);
});

test('E-04: Cross-product or invalid packageId is rejected with 400 on booking & enquiry', async () => {
  // 'sim90' is only valid for self-install, not fitted product
  const badBooking = await fetch(`${apiUrl}/bookings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      productId: 'test-prod-fitted',
      packageId: 'sim90',
      name: 'Test Buyer',
      phone: '07700900111',
      email: 'buyer@example.test',
      slotDate: '2026-12-20',
      slotTime: '09:00',
    }),
  });
  assert.equal(badBooking.status, 400);

  const badEnquiry = await fetch(`${apiUrl}/enquiries`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      productId: 'test-prod-self',
      packageId: 's5',
      productName: 'Test Synthetic Self-Install Tracker',
      name: 'Test Buyer',
      phone: '07700900111',
      email: 'buyer@example.test',
    }),
  });
  assert.equal(badEnquiry.status, 400);
});

test('E-05: Invalid quantity rejected on booking', async () => {
  const res = await fetch(`${apiUrl}/bookings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      productId: 'test-prod-self',
      quantity: 5,
      name: 'Test Buyer',
      phone: '07700900111',
      email: 'buyer@example.test',
      slotDate: '2026-12-20',
      slotTime: 'Next-Day Courier Dispatch',
    }),
  });
  assert.equal(res.status, 400);
});

test('E-06: Client price manipulation on /enquiries is ignored; server price enforced', async () => {
  const res = await fetch(`${apiUrl}/enquiries`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      productId: 'test-prod-fitted',
      packageId: '3yr',
      productName: 'Test Synthetic Fitted S5 Tracker',
      sellPrice: 1,
      name: 'Price Tamper Test',
      phone: '07700900111',
      email: 'tamper@example.test',
    }),
  });
  assert.equal(res.status, 200);
  const body = await res.json();
  // Base 499 + 249 (3yr monitoring) = 748, NOT 1
  assert.equal(body.quotation.total, 748);
});

test('E-07: General contact enquiry without productId sets total=0 & CUSTOM_QUOTE_PENDING', async () => {
  const res = await fetch(`${apiUrl}/enquiries`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      productName: 'General Fleet Enquiry',
      sellPrice: 99999,
      name: 'General Contact',
      phone: '07700900111',
      email: 'contact@example.test',
    }),
  });
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.quotation.total, 0);
  assert.equal(body.quotation.status, 'CUSTOM_QUOTE_PENDING');
});
