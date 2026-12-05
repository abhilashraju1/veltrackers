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

test('E2E-01: Complete Professionally Fitted Journey (Booking -> Allocate -> Installer Start/Finish -> Track -> Unbiased Feedback)', async () => {
  const owner = await loginAs('test-owner@example.test', 'test-only-owner-pass');
  const installer = await loginAs('test-installer@example.test', 'test-only-installer-pass');
  const ownerHeaders = { 'Content-Type': 'application/json', Authorization: `Bearer ${owner.body.token}` };

  await fetch(`${apiUrl}/products/test-prod-fitted`, {
    method: 'PUT',
    headers: ownerHeaders,
    body: JSON.stringify({ qtyOnHand: 25 }),
  });

  // 1. Customer submits fitted booking
  const bookRes = await fetch(`${apiUrl}/bookings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      productId: 'test-prod-fitted',
      packageId: 'std',
      name: 'E2E Fitted Customer',
      phone: '07700900551',
      email: 'e2e-fitted@example.test',
      postcode: 'BD9 4JB',
      vehicleReg: 'BD24 E2F',
      slotDate: '2027-10-10',
      slotTime: '09:00',
    }),
  });
  assert.equal(bookRes.status, 200);
  const booking = await bookRes.json();
  assert.ok(booking.bookingId && booking.jobId && booking.customerAccessToken);

  // 2. Admin allocates engineer
  const allocRes = await fetch(`${apiUrl}/installations/${booking.jobId}/allocate`, {
    method: 'PATCH',
    headers: ownerHeaders,
    body: JSON.stringify({ installer: 'Test Installer' }),
  });
  assert.equal(allocRes.status, 200);

  // 3. Assigned installer starts & finishes job
  const startRes = await fetch(`${apiUrl}/installations/${booking.jobId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${installer.body.token}` },
    body: JSON.stringify({ status: 'IN_PROGRESS' }),
  });
  assert.equal(startRes.status, 200);

  const finishRes = await fetch(`${apiUrl}/installations/${booking.jobId}/finish`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${installer.body.token}` },
  });
  assert.equal(finishRes.status, 200);
  const finJson = await finishRes.json();
  assert.equal(finJson.job.status, 'COMPLETE');
  assert.equal(finJson.notification?.status, 'LOGGED_ONLY');

  // 4. Customer tracking reflects COMPLETE
  const trackRes = await fetch(
    `${apiUrl}/bookings/${booking.bookingId}?token=${encodeURIComponent(booking.customerAccessToken)}`,
  );
  assert.equal(trackRes.status, 200);
  const trackJson = await trackRes.json();
  assert.equal(trackJson.installStatus, 'COMPLETE');

  // 5. Customer submits unbiased 2-star feedback
  const fbRes = await fetch(`${apiUrl}/feedback`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Customer-Token': booking.customerAccessToken },
    body: JSON.stringify({
      bookingId: booking.bookingId,
      customerName: 'E2E Fitted Customer',
      rating: 2,
      comment: 'E2E constructive feedback',
      socialChannel: 'GOOGLE',
    }),
  });
  assert.equal(fbRes.status, 200);
  const fbJson = await fbRes.json();
  assert.ok(fbJson.directSocialRedirect);
});

test('E2E-02: Complete Self-Install Journey (Order -> Payment Confirmation -> PAID Invoice -> Tracking)', async () => {
  const owner = await loginAs('test-owner@example.test', 'test-only-owner-pass');
  const ownerHeaders = { 'Content-Type': 'application/json', Authorization: `Bearer ${owner.body.token}` };

  const bookRes = await fetch(`${apiUrl}/bookings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      productId: 'test-prod-self',
      packageId: 'sim90',
      name: 'E2E Self Customer',
      phone: '07700900552',
      email: 'e2e-self@example.test',
      postcode: 'BD9 4JB',
      vehicleReg: 'BD24 E2S',
      slotDate: '2027-10-12',
      slotTime: 'Next-Day Courier Dispatch',
    }),
  });
  assert.equal(bookRes.status, 200);
  const booking = await bookRes.json();
  assert.equal(booking.jobId, null);

  const payRes = await fetch(`${apiUrl}/payments/confirm`, {
    method: 'POST',
    headers: ownerHeaders,
    body: JSON.stringify({ quoteId: booking.quoteId, method: 'ADMIN_CONFIRMED' }),
  });
  assert.equal(payRes.status, 200);
  const payJson = await payRes.json();
  assert.equal(payJson.paid, true);

  const invRes = await fetch(
    `${apiUrl}/invoices/${payJson.invoiceId}?token=${encodeURIComponent(booking.customerAccessToken)}`,
  );
  assert.equal(invRes.status, 200);
  const invJson = await invRes.json();
  assert.equal(invJson.status, 'PAID');
});
