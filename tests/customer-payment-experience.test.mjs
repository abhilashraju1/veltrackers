import test from 'node:test';
import assert from 'node:assert/strict';

const WEB_URL = process.env.TEST_WEB_URL || 'http://127.0.0.1:3095';
const API_URL = process.env.TEST_API_URL || 'http://127.0.0.1:4599/api';

test('VEL09-01: Customer portal routes (/track, /quote, /invoice, /feedback) return 200', async () => {
  for (const path of ['/track', '/quote/TEST-Q-01', '/invoice/TEST-INV-01', '/feedback/TEST-BK-01']) {
    const res = await fetch(`${WEB_URL}${path}`);
    assert.equal(res.status, 200, `Expected 200 for ${path}`);
  }
});

test('VEL09-02: Authorized tracking, no-store cache headers, and unbiased feedback (DEF-U13 fixed)', async () => {
  const bookRes = await fetch(`${API_URL}/bookings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      productId: 'test-prod-fitted',
      packageId: 'std',
      name: 'VEL09 Customer',
      phone: '07700900901',
      email: 'vel09@example.test',
      postcode: 'BD9 4JB',
      vehicleReg: 'BD23 VEL',
      slotDate: '2027-08-10',
      slotTime: '09:00',
    }),
  });
  assert.equal(bookRes.status, 200);
  const booking = await bookRes.json();
  assert.ok(booking.customerAccessToken);
  assert.equal(booking.notification?.status, 'LOGGED_ONLY');
  assert.equal(booking.notification?.delivered, false);

  // Tracking requires token and sets Cache-Control: no-store
  const unauthTrack = await fetch(`${API_URL}/bookings/${booking.bookingId}`);
  assert.equal(unauthTrack.status, 401);

  const authTrack = await fetch(
    `${API_URL}/bookings/${booking.bookingId}?token=${encodeURIComponent(booking.customerAccessToken)}`,
  );
  assert.equal(authTrack.status, 200);
  assert.equal(authTrack.headers.get('cache-control'), 'no-store');

  const crossTrack = await fetch(
    `${API_URL}/bookings/TEST-BK-01?token=${encodeURIComponent(booking.customerAccessToken)}`,
  );
  assert.equal(crossTrack.status, 403);

  // Quotation requires token and sets Cache-Control: no-store
  const authQuote = await fetch(
    `${API_URL}/quotes/${booking.quoteId}?token=${encodeURIComponent(booking.customerAccessToken)}`,
  );
  assert.equal(authQuote.status, 200);
  assert.equal(authQuote.headers.get('cache-control'), 'no-store');

  // Unbiased feedback: 1-star rating still receives neutral directSocialRedirect (DEF-U13)
  const unauthFb = await fetch(`${API_URL}/feedback`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      bookingId: booking.bookingId,
      customerName: 'VEL09 Customer',
      rating: 1,
      comment: 'Needs improvement',
      socialChannel: 'GOOGLE',
    }),
  });
  assert.equal(unauthFb.status, 401);

  const lowRatingFb = await fetch(`${API_URL}/feedback`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Customer-Token': booking.customerAccessToken,
    },
    body: JSON.stringify({
      bookingId: booking.bookingId,
      customerName: 'VEL09 Customer',
      rating: 1,
      comment: 'Constructive feedback',
      socialChannel: 'GOOGLE',
    }),
  });
  assert.equal(lowRatingFb.status, 200);
  const fbJson = await lowRatingFb.json();
  assert.equal(fbJson.rating, 1);
  assert.ok(fbJson.directSocialRedirect, '1-star rating must not be selectively suppressed');
});
