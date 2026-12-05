import test from 'node:test';
import assert from 'node:assert/strict';
import { assertIsolation } from './isolation-guard.mjs';

const { apiUrl } = assertIsolation();
const TEST_SECRET = 'veltrackers-isolated-test-secret-only-not-prod';
const DEVICE_1_IMEI = '999000000000001';
const DEVICE_2_IMEI = '999000000000002';
const DEVICE_1_KEY = 'test-device-key-001';

async function login(email, password) {
  const res = await fetch(`${apiUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  assert.equal(res.status, 200);
  return (await res.json()).token;
}

async function signHmac(payloadObj, secret = TEST_SECRET) {
  const b64u = (buf) => Buffer.from(buf).toString('base64url');
  const encoded = b64u(JSON.stringify(payloadObj));
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(encoded));
  return `${encoded}.${b64u(sig)}`;
}

let ownerToken = '';
let officeToken = '';
let installerToken = '';

test('Fleet-Setup: Sign in synthetic staff roles', async () => {
  ownerToken = await login('test-owner@example.test', 'test-only-owner-pass');
  officeToken = await login('test-office@example.test', 'test-only-office-pass');
  installerToken = await login('test-installer@example.test', 'test-only-installer-pass');
});

test('Fleet-01..04: Public demonstration is 10-truck synthetic dataset independent of private D1 trucks', async () => {
  const res = await fetch(`${apiUrl}/fleet/telemetry?mode=demo`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.mode, 'demo');
  assert.equal(body.isDemo, true);
  assert.equal(body.totalTrucks, 10);
  assert.ok(body.trucks.every((t) => t.unitCode.startsWith('DEMO-TRK-') && t.imei.startsWith('DEMO-UNIT-')));
  const raw = JSON.stringify(body);
  assert.equal(raw.includes('TEST-TRK-01'), false);
  assert.equal(raw.includes(DEVICE_1_IMEI), false);
  assert.equal(raw.includes('Test Driver 1'), false);
});

test('Fleet-05: Unauthenticated live fleet access is rejected (401)', async () => {
  const res = await fetch(`${apiUrl}/fleet/telemetry?mode=live`);
  assert.equal(res.status, 401);
});

test('Fleet-06: Invalid staff token is rejected on live fleet (401)', async () => {
  const res = await fetch(`${apiUrl}/fleet/telemetry?mode=live`, {
    headers: { Authorization: 'Bearer bad.token' },
  });
  assert.equal(res.status, 401);
});

test('Fleet-07: INSTALLER_OWN is rejected from live fleet (403)', async () => {
  const res = await fetch(`${apiUrl}/fleet/telemetry?mode=live`, {
    headers: { Authorization: `Bearer ${installerToken}` },
  });
  assert.equal(res.status, 403);
});

test('Fleet-08: Authorized OWNER_ADMIN & OFFICE_ADMIN can access live fleet', async () => {
  const r1 = await fetch(`${apiUrl}/fleet/telemetry?mode=live`, {
    headers: { Authorization: `Bearer ${ownerToken}` },
  });
  assert.equal(r1.status, 200);
  const b1 = await r1.json();
  assert.equal(b1.mode, 'live');
  assert.equal(b1.isDemo, false);
  assert.equal(b1.trucks[0].unitCode, 'TEST-TRK-01');

  const r2 = await fetch(`${apiUrl}/fleet/telemetry?mode=live`, {
    headers: { Authorization: `Bearer ${officeToken}` },
  });
  assert.equal(r2.status, 200);
});

test('Fleet-09: Stale/deleted staff identity is rejected on live fleet (401)', async () => {
  const stale = await signHmac({ id: 'usr-deleted', email: 'gone@example.test', role: 'OWNER_ADMIN', iat: Date.now(), exp: Date.now() + 60000 });
  const res = await fetch(`${apiUrl}/fleet/telemetry?mode=live`, {
    headers: { Authorization: `Bearer ${stale}` },
  });
  assert.equal(res.status, 401);
});

test('Fleet-10: Missing device credential on /telemetry/ingest is rejected (401)', async () => {
  const res = await fetch(`${apiUrl}/telemetry/ingest`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ imei: DEVICE_1_IMEI, lat: 53.8, lng: -1.7, speedMph: 50 }),
  });
  assert.equal(res.status, 401);
});

test('Fleet-11: Invalid device credential is rejected (401)', async () => {
  const res = await fetch(`${apiUrl}/telemetry/ingest`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Device-Key': 'wrong-key' },
    body: JSON.stringify({ imei: DEVICE_1_IMEI, lat: 53.8, lng: -1.7, speedMph: 50 }),
  });
  assert.equal(res.status, 401);
});

test('Fleet-12 & 13: Cross-device credential (Device 1 key for Device 2 IMEI) is rejected (403)', async () => {
  const res = await fetch(`${apiUrl}/telemetry/ingest`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Device-Key': DEVICE_1_KEY },
    body: JSON.stringify({ imei: DEVICE_2_IMEI, lat: 53.8, lng: -1.5, speedMph: 45 }),
  });
  assert.equal(res.status, 403);
});

test('Fleet-14: Staff and customer tokens are rejected as device credentials (401)', async () => {
  const custTok = await signHmac({ typ: 'customer_access', bookingId: 'TEST-BK-01', iat: Date.now(), exp: Date.now() + 60000 });
  for (const tok of [ownerToken, custTok]) {
    const res = await fetch(`${apiUrl}/telemetry/ingest`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tok}` },
      body: JSON.stringify({ imei: DEVICE_1_IMEI, lat: 53.8, lng: -1.7, speedMph: 50 }),
    });
    assert.equal(res.status, 401);
  }
});

test('Fleet-15..18: Invalid coordinates, speed, fuel, and malformed payload are rejected (400)', async () => {
  const badPayloads = [
    { imei: DEVICE_1_IMEI, lat: 95, lng: -1.7, speedMph: 50 },
    { imei: DEVICE_1_IMEI, lat: 53.8, lng: -200, speedMph: 50 },
    { imei: DEVICE_1_IMEI, lat: 53.8, lng: -1.7, speedMph: 300 },
    { imei: DEVICE_1_IMEI, lat: 53.8, lng: -1.7, speedMph: 50, fuelPct: 120 },
    { imei: 'bad', lat: 53.8, lng: -1.7, speedMph: 50 },
  ];
  for (const p of badPayloads) {
    const res = await fetch(`${apiUrl}/telemetry/ingest`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Device-Key': DEVICE_1_KEY },
      body: JSON.stringify(p),
    });
    assert.equal(res.status, 400);
  }
});

test('Fleet-19..22: Valid synthetic telemetry updates truck, rejects replay/duplicate, and omits credentials', async () => {
  const ts = new Date().toISOString();
  const res = await fetch(`${apiUrl}/telemetry/ingest`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Device-Key': DEVICE_1_KEY },
    body: JSON.stringify({ imei: DEVICE_1_IMEI, lat: 53.8123, lng: -1.7123, speedMph: 58, fuelPct: 77, timestamp: ts }),
  });
  assert.equal(res.status, 200);
  const text = await res.text();
  assert.equal(text.includes(DEVICE_1_KEY), false);

  // Duplicate timestamp replay rejected (409)
  const dup = await fetch(`${apiUrl}/telemetry/ingest`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Device-Key': DEVICE_1_KEY },
    body: JSON.stringify({ imei: DEVICE_1_IMEI, lat: 53.8123, lng: -1.7123, speedMph: 58, fuelPct: 77, timestamp: ts }),
  });
  assert.equal(dup.status, 409);

  // Stale timestamp (>5 mins old) rejected (400)
  const staleTs = new Date(Date.now() - 10 * 60 * 1000).toISOString();
  const staleRes = await fetch(`${apiUrl}/telemetry/ingest`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Device-Key': DEVICE_1_KEY },
    body: JSON.stringify({ imei: DEVICE_1_IMEI, lat: 53.8123, lng: -1.7123, speedMph: 58, timestamp: staleTs }),
  });
  assert.equal(staleRes.status, 400);
});
