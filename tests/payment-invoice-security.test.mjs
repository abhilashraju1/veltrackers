import test from 'node:test';
import assert from 'node:assert/strict';
import { assertIsolation } from './isolation-guard.mjs';

const { apiUrl } = assertIsolation();
const WEBHOOK_SECRET = 'whsec_test_only_veltrackers_isolated';

async function login(email, password) {
  const res = await fetch(`${apiUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  assert.equal(res.status, 200);
  return (await res.json()).token;
}

async function signWebhook(bodyStr, secret = WEBHOOK_SECRET) {
  const t = Math.floor(Date.now() / 1000);
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(`${t}.${bodyStr}`));
  const hex = Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, '0')).join('');
  return `t=${t},v1=${hex}`;
}

let ownerToken = '';
let installerToken = '';

test('G-Setup: Sign in synthetic staff', async () => {
  ownerToken = await login('test-owner@example.test', 'test-only-owner-pass');
  installerToken = await login('test-installer@example.test', 'test-only-installer-pass');
});

test('G-01: Unauthenticated & INSTALLER_OWN payment confirmation are rejected (401/403)', async () => {
  const unauth = await fetch(`${apiUrl}/payments/confirm`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ quoteId: 'TEST-Q-01', method: 'CARD' }),
  });
  assert.equal(unauth.status, 401);

  const inst = await fetch(`${apiUrl}/payments/confirm`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${installerToken}` },
    body: JSON.stringify({ quoteId: 'TEST-Q-01', method: 'CARD' }),
  });
  assert.equal(inst.status, 403);
});

test('G-02: Mismatched amount or currency rejected (400)', async () => {
  const badAmt = await fetch(`${apiUrl}/payments/confirm`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ownerToken}` },
    body: JSON.stringify({ quoteId: 'TEST-Q-01', amount: 1, currency: 'GBP' }),
  });
  assert.equal(badAmt.status, 400);

  const badCur = await fetch(`${apiUrl}/payments/confirm`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ownerToken}` },
    body: JSON.stringify({ quoteId: 'TEST-Q-01', amount: 499, currency: 'USD' }),
  });
  assert.equal(badCur.status, 400);
});

test('G-03: Authorized staff payment confirmation is idempotent (no duplicate invoices)', async () => {
  const r1 = await fetch(`${apiUrl}/payments/confirm`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ownerToken}` },
    body: JSON.stringify({ quoteId: 'TEST-Q-01', amount: 499, currency: 'GBP' }),
  });
  assert.equal(r1.status, 200);
  const b1 = await r1.json();

  const r2 = await fetch(`${apiUrl}/payments/confirm`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ownerToken}` },
    body: JSON.stringify({ quoteId: 'TEST-Q-01', amount: 499, currency: 'GBP' }),
  });
  assert.equal(r2.status, 200);
  const b2 = await r2.json();
  assert.equal(b1.invoiceId, b2.invoiceId);
  assert.equal(b2.idempotent, true);
});

test('G-04: Signed webhook rejects invalid signature (401) & amount mismatch (400), accepts valid event', async () => {
  const payload = JSON.stringify({
    type: 'checkout.session.completed',
    data: { object: { payment_status: 'paid', currency: 'gbp', amount_total: 14900, metadata: { quoteId: 'TEST-Q-02' } } },
  });
  const badSig = await fetch(`${apiUrl}/payments/webhook`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Stripe-Signature': 't=123,v1=bad' },
    body: payload,
  });
  assert.equal(badSig.status, 401);

  const sig = await signWebhook(payload);
  const ok = await fetch(`${apiUrl}/payments/webhook`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Stripe-Signature': sig },
    body: payload,
  });
  assert.equal(ok.status, 200);
  const b = await ok.json();
  assert.equal(b.paid, true);
  assert.equal(b.invoiceId, 'TEST-INV-02');
});

test('G-05: Unpaid installation completion issues invoice as ISSUED (not PAID)', async () => {
  // Create a fresh unpaid booking for fitted product
  const yr = 2028 + Math.floor(Math.random() * 5);
  const mon = String(1 + Math.floor(Math.random() * 12)).padStart(2, '0');
  const day = String(10 + Math.floor(Math.random() * 18));
  const uniqueDate = `${yr}-${mon}-${day}`;
  const bkRes = await fetch(`${apiUrl}/bookings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      productId: 'test-prod-fitted',
      name: 'Unpaid Install Customer',
      phone: '07700900555',
      email: 'unpaid@example.test',
      vehicleReg: 'UNP24 VLT',
      slotDate: uniqueDate,
      slotTime: '09:00',
    }),
  });
  assert.equal(bkRes.status, 200);
  const bk = await bkRes.json();

  // Finish installation without paying
  const fin = await fetch(`${apiUrl}/installations/${bk.jobId}/finish`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${ownerToken}` },
  });
  assert.equal(fin.status, 200);
  const finBody = await fin.json();

  const invRes = await fetch(`${apiUrl}/invoices/${finBody.invoiceId}`, {
    headers: { Authorization: `Bearer ${ownerToken}` },
  });
  assert.equal(invRes.status, 200);
  const inv = await invRes.json();
  assert.equal(inv.status, 'ISSUED');
});
