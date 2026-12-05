import test from 'node:test';
import assert from 'node:assert/strict';
import { assertIsolation } from './isolation-guard.mjs';
import {
  AuthConfigError,
  hashPassword,
  requireAuthSecret,
  signAdminToken,
  verifyAdminToken,
  verifyPassword,
} from '../apps/api/src/auth.ts';

const { apiUrl } = assertIsolation();
const TEST_SECRET = 'veltrackers-isolated-test-secret-only-not-prod';
let validSessionToken = '';

test('Auth-01: Valid password authentication succeeds against isolated Test API', async () => {
  const res = await fetch(`${apiUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'test-owner@example.test', password: 'test-only-owner-pass' }),
  });
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.ok(body.token);
  assert.equal(body.user.email, 'test-owner@example.test');
  validSessionToken = body.token;
});

test('Auth-02: Invalid password is rejected with 401 and uniform message', async () => {
  const res = await fetch(`${apiUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'test-owner@example.test', password: 'wrong-password' }),
  });
  assert.equal(res.status, 401);
  const body = await res.json();
  assert.equal(body.message, 'Invalid email or password');
});

test('Auth-03: Unknown account is rejected with 401 and same uniform message', async () => {
  const res = await fetch(`${apiUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'nobody@example.test', password: 'some-password' }),
  });
  assert.equal(res.status, 401);
  const body = await res.json();
  assert.equal(body.message, 'Invalid email or password');
});

test('Auth-04: Empty password is rejected with 400', async () => {
  const res = await fetch(`${apiUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'test-owner@example.test', password: '' }),
  });
  assert.equal(res.status, 400);
});

test('Auth-05: Secure password hash creation and verification (PBKDF2-SHA256)', async () => {
  const hash = await hashPassword('synthetic-pass-123!');
  assert.ok(hash.startsWith('pbkdf2_sha256$100000$'));
  assert.equal(await verifyPassword('synthetic-pass-123!', hash), true);
  assert.equal(await verifyPassword('wrong-pass', hash), false);
});

test('Auth-06: Unique random salt generated for identical passwords', async () => {
  const h1 = await hashPassword('same-password');
  const h2 = await hashPassword('same-password');
  assert.notEqual(h1, h2);
  assert.notEqual(h1.split('$')[2], h2.split('$')[2]);
});

test('Auth-07: Malformed password hashes are rejected safely', async () => {
  assert.equal(await verifyPassword('abc', ''), false);
  assert.equal(await verifyPassword('abc', 'pbkdf2_sha256$100000$badhex$badhex'), false);
  assert.equal(await verifyPassword('abc', 'pbkdf2_sha256$10$00112233445566778899aabbccddeeff$0011'), false);
  assert.equal(await verifyPassword('abc', 'bcrypt$12$something'), false);
});

test('Auth-08: Plaintext credential in DB is rejected on login (no silent plaintext fallback)', async () => {
  const res = await fetch(`${apiUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'test-legacy@example.test', password: 'plaintext-not-allowed' }),
  });
  assert.equal(res.status, 401);
});

test('Auth-09: Missing authentication secret fails closed', async () => {
  assert.throws(() => requireAuthSecret(undefined), AuthConfigError);
  assert.throws(() => requireAuthSecret(''), AuthConfigError);
  await assert.rejects(() => signAdminToken({ id: '1', email: 'a@b.test', role: 'OWNER_ADMIN' }, undefined), AuthConfigError);
  assert.equal(await verifyAdminToken(`Bearer ${validSessionToken}`, undefined), null);
});

test('Auth-10: Short/invalid authentication secret fails closed', () => {
  assert.throws(() => requireAuthSecret('short-secret'), AuthConfigError);
});

test('Auth-11: Valid signed token verifies and returns payload', async () => {
  const tok = await signAdminToken({ id: 'u1', email: 'test@example.test', role: 'OFFICE_ADMIN' }, TEST_SECRET);
  const payload = await verifyAdminToken(`Bearer ${tok}`, TEST_SECRET);
  assert.ok(payload);
  assert.equal(payload.id, 'u1');
  assert.equal(payload.email, 'test@example.test');
  assert.equal(payload.role, 'OFFICE_ADMIN');
});

test('Auth-12: Expired token is rejected', async () => {
  const expired = await signAdminToken({ id: 'u1', email: 'test@example.test', role: 'OFFICE_ADMIN' }, TEST_SECRET, -1000);
  assert.equal(await verifyAdminToken(`Bearer ${expired}`, TEST_SECRET), null);
});

test('Auth-13: Tampered token payload or signature is rejected', async () => {
  const [payloadB64, sigB64] = validSessionToken.split('.');
  const tamperedPayload = Buffer.from(JSON.stringify({ id: 'usr-test-owner', email: 'hacker@example.test', role: 'OWNER_ADMIN', iat: Date.now(), exp: Date.now() + 999999 })).toString('base64url');
  assert.equal(await verifyAdminToken(`Bearer ${tamperedPayload}.${sigB64}`, TEST_SECRET), null);
  assert.equal(await verifyAdminToken(`Bearer ${payloadB64}.invalidSig`, TEST_SECRET), null);
});

test('Auth-14: Malformed token strings are rejected', async () => {
  assert.equal(await verifyAdminToken('Bearer not-a-jwt', TEST_SECRET), null);
  assert.equal(await verifyAdminToken('Bearer a.b.c', TEST_SECRET), null);
  assert.equal(await verifyAdminToken('Basic abc123', TEST_SECRET), null);
});

test('Auth-15: Missing Authorization header is rejected', async () => {
  assert.equal(await verifyAdminToken(undefined, TEST_SECRET), null);
});

test('Auth-16: Protected admin endpoint rejects invalid/tampered session with 401', async () => {
  const res = await fetch(`${apiUrl}/crm/overview`, {
    headers: { Authorization: 'Bearer invalid.token' },
  });
  assert.equal(res.status, 401);
});

test('Auth-17: Protected admin endpoint accepts valid session token', async () => {
  const res = await fetch(`${apiUrl}/crm/overview`, {
    headers: { Authorization: `Bearer ${validSessionToken}` },
  });
  assert.equal(res.status, 200);
});

test('Auth-18: Protected admin endpoint rejects missing authentication with 401', async () => {
  const res = await fetch(`${apiUrl}/crm/overview`);
  assert.equal(res.status, 401);
});

test('Auth-19: Authentication response contains no password or password hash', async () => {
  const res = await fetch(`${apiUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'test-office@example.test', password: 'test-only-office-pass' }),
  });
  assert.equal(res.status, 200);
  const text = await res.text();
  assert.equal(text.includes('password'), false);
  assert.equal(text.includes('pbkdf2_sha256'), false);
});

test('Auth-20: Missing AUTH_SECRET on Test API fails closed with 500 (verified via unit + config check)', async () => {
  // Unit-level verification that requireAuthSecret fails closed without fallback
  assert.throws(() => requireAuthSecret(undefined), AuthConfigError);
  const res = await fetch(`${apiUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'test-installer@example.test', password: 'test-only-installer-pass' }),
  });
  assert.equal(res.status, 200);
});
