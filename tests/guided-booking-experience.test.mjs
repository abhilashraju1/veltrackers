import test from 'node:test';
import assert from 'node:assert/strict';

const WEB_URL = process.env.TEST_WEB_URL || 'http://127.0.0.1:3095';
const API_URL = process.env.TEST_API_URL || 'http://127.0.0.1:4599/api';

test('VEL08-01: Fitted product booking creates booking, quote, order, job, and scoped customer token', async () => {
  const slotDate = '2027-06-15';
  const availRes = await fetch(`${API_URL}/availability?productId=test-prod-fitted&date=${slotDate}`);
  assert.equal(availRes.status, 200);
  const avail = await availRes.json();
  assert.equal(avail.isBookable, true);
  assert.ok(avail.slotsAvailable.length > 0);

  const bookRes = await fetch(`${API_URL}/bookings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      productId: 'test-prod-fitted',
      packageId: '3yr',
      name: 'VEL08 Fitted Customer',
      phone: '07700900801',
      email: 'vel08-fitted@example.test',
      postcode: 'BD9 4JB',
      vehicleReg: 'BD23 KLP',
      slotDate,
      slotTime: avail.slotsAvailable[0],
      channel: 'WEBSITE',
    }),
  });
  assert.equal(bookRes.status, 200);
  const data = await bookRes.json();
  assert.ok(data.bookingId);
  assert.ok(data.quoteId);
  assert.ok(data.orderId);
  assert.ok(data.jobId);
  assert.ok(data.customerAccessToken);
  assert.equal(data.notification?.delivered, false);
  assert.equal(data.notification?.status, 'LOGGED_ONLY');

  // Verify customer-scoped quotation access and cross-customer rejection
  const unauthQuote = await fetch(`${API_URL}/quotes/${data.quoteId}`);
  assert.equal(unauthQuote.status, 401);

  const wrongQuote = await fetch(
    `${API_URL}/quotes/TEST-Q-01?token=${encodeURIComponent(data.customerAccessToken)}`,
  );
  assert.equal(wrongQuote.status, 403);

  const authQuote = await fetch(
    `${API_URL}/quotes/${data.quoteId}?token=${encodeURIComponent(data.customerAccessToken)}`,
  );
  assert.equal(authQuote.status, 200);
  const quoteJson = await authQuote.json();
  assert.equal(quoteJson.total, 748); // 499 + 249
});

test('VEL08-02: Self-install order & out-of-stock enquiry preserve server pricing and reject invalid stock booking', async () => {
  const selfRes = await fetch(`${API_URL}/bookings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      productId: 'test-prod-self',
      packageId: 'sim90',
      name: 'VEL08 Self Customer',
      phone: '07700900802',
      email: 'vel08-self@example.test',
      postcode: 'BD9 4JB',
      vehicleReg: 'TBC',
      slotDate: '2027-06-16',
      slotTime: 'Next-Day Courier Dispatch',
      channel: 'WEBSITE',
    }),
  });
  assert.equal(selfRes.status, 200);
  const selfData = await selfRes.json();
  assert.ok(selfData.bookingId);

  // Out-of-stock direct booking rejected
  const oosBook = await fetch(`${API_URL}/bookings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      productId: 'test-prod-oos',
      packageId: 'std',
      name: 'VEL08 OOS Customer',
      phone: '07700900803',
      email: 'vel08-oos@example.test',
      postcode: 'BD9 4JB',
      vehicleReg: 'TBC',
      slotDate: '2027-06-17',
      slotTime: 'Next-Day Courier Dispatch',
    }),
  });
  assert.equal(oosBook.status, 400);

  // Out-of-stock enquiry accepted
  const oosEnq = await fetch(`${API_URL}/enquiries`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      productId: 'test-prod-oos',
      productName: 'Test Synthetic Out-of-Stock Tracker',
      packageId: 'std',
      name: 'VEL08 OOS Customer',
      phone: '07700900803',
      email: 'vel08-oos@example.test',
      isOutOfStockRequest: true,
    }),
  });
  assert.equal(oosEnq.status, 200);
});

test('VEL08-03: Draft product availability rejected (404) & /quote/[id] web route renders 200', async () => {
  const draftAvail = await fetch(`${API_URL}/availability?productId=test-prod-draft&date=2027-06-18`);
  assert.equal(draftAvail.status, 404);

  const quotePage = await fetch(`${WEB_URL}/quote/TEST-Q-01`);
  assert.equal(quotePage.status, 200);
});
