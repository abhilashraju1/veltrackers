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

test('H-01: Two customers with identical names do not cross-link installations on /bookings/{id}', async () => {
  const yr = 2028 + Math.floor(Math.random() * 5);
  const mon = String(1 + Math.floor(Math.random() * 12)).padStart(2, '0');
  const day = String(10 + Math.floor(Math.random() * 18));
  const slotDate = `${yr}-${mon}-${day}`;
  const r1 = await (await fetch(`${apiUrl}/bookings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      productId: 'test-prod-fitted',
      name: 'John Duplicate',
      phone: '07700900701',
      email: 'john1@example.test',
      vehicleReg: 'DUP11 VLT',
      slotDate,
      slotTime: '09:00',
    }),
  })).json();

  const r2 = await (await fetch(`${apiUrl}/bookings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      productId: 'test-prod-self',
      name: 'John Duplicate',
      phone: '07700900702',
      email: 'john2@example.test',
      vehicleReg: 'DUP22 VLT',
      slotDate,
      slotTime: 'Next-Day Courier Dispatch',
    }),
  })).json();

  // Notification reports honest LOGGED_ONLY status (delivered: false)
  assert.equal(r1.notification.delivered, false);
  assert.equal(r1.notification.status, 'LOGGED_ONLY');

  // Booking 2 (self-install) must NOT cross-link Booking 1's installation job!
  const bk2 = await (await fetch(`${apiUrl}/bookings/${r2.bookingId}?token=${encodeURIComponent(r2.customerAccessToken)}`)).json();
  assert.equal(bk2.vehicleReg, 'DUP22 VLT');
  assert.equal(bk2.installer, null);
});

test('H-02: Feedback submission requires booking ownership token (401/403 rejected, 200 accepted)', async () => {
  const unauth = await fetch(`${apiUrl}/feedback`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ bookingId: 'TEST-BK-01', customerName: 'Anon', rating: 5, comment: 'Fake' }),
  });
  assert.equal(unauth.status, 401);

  const wrongTok = await signHmac({ typ: 'customer_access', bookingId: 'TEST-BK-02', iat: Date.now(), exp: Date.now() + 60000 });
  const cross = await fetch(`${apiUrl}/feedback`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Customer-Token': wrongTok },
    body: JSON.stringify({ bookingId: 'TEST-BK-01', customerName: 'Wrong', rating: 5, comment: 'Cross' }),
  });
  assert.equal(cross.status, 403);

  const validTok = await signHmac({ typ: 'customer_access', bookingId: 'TEST-BK-01', iat: Date.now(), exp: Date.now() + 60000 });
  const ok = await fetch(`${apiUrl}/feedback`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Customer-Token': validTok },
    body: JSON.stringify({ bookingId: 'TEST-BK-01', customerName: 'Jordan Test', rating: 5, comment: 'Great service' }),
  });
  assert.equal(ok.status, 200);
});
