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

test('F-Setup: Sign in synthetic owner', async () => {
  ownerToken = await login('test-owner@example.test', 'test-only-owner-pass');
});

test('F-01: Out-of-stock product booking is rejected (400); OOS enquiry succeeds', async () => {
  const bk = await fetch(`${apiUrl}/bookings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      productId: 'test-prod-oos',
      name: 'OOS Buyer',
      phone: '07700900111',
      email: 'oos@example.test',
      slotDate: '2026-12-21',
      slotTime: 'Next-Day Courier Dispatch',
    }),
  });
  assert.equal(bk.status, 400);

  const enq = await fetch(`${apiUrl}/enquiries`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      productId: 'test-prod-oos',
      productName: 'Test Synthetic Out-of-Stock Tracker',
      isOutOfStockRequest: true,
      name: 'OOS Buyer',
      phone: '07700900111',
      email: 'oos@example.test',
    }),
  });
  assert.equal(enq.status, 200);
});

test('F-02: Concurrent stock reservation on 1-unit synthetic product succeeds once and rejects oversell (409)', async () => {
  const payload = (n) => JSON.stringify({
    productId: 'test-prod-last1',
    name: `Race Buyer ${n}`,
    phone: '07700900222',
    email: `race${n}@example.test`,
    slotDate: '2026-12-22',
    slotTime: 'Next-Day Courier Dispatch',
  });
  const [r1, r2] = await Promise.all([
    fetch(`${apiUrl}/bookings`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: payload(1) }),
    fetch(`${apiUrl}/bookings`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: payload(2) }),
  ]);
  const statuses = [r1.status, r2.status].sort();
  assert.equal(statuses[0], 200);
  assert.ok([400, 409].includes(statuses[1]));
});

test('F-03: Invalid slot format/time is rejected (400); concurrent slot booking rejects conflict (409)', async () => {
  const badDate = await fetch(`${apiUrl}/bookings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      productId: 'test-prod-fitted',
      name: 'Bad Date',
      phone: '07700900333',
      email: 'baddate@example.test',
      slotDate: '20-12-2026',
      slotTime: '09:00',
    }),
  });
  assert.equal(badDate.status, 400);

  const badSlot = await fetch(`${apiUrl}/bookings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      productId: 'test-prod-fitted',
      name: 'Bad Slot',
      phone: '07700900333',
      email: 'badslot@example.test',
      slotDate: '2026-12-25',
      slotTime: '23:59',
    }),
  });
  assert.equal(badSlot.status, 400);

  const uniqueDate = `2027-${String((Date.now() % 9) + 1).padStart(2, '0')}-${String((Date.now() % 20) + 10).padStart(2, '0')}`;
  const slotPayload = (n) => JSON.stringify({
    productId: 'test-prod-fitted',
    name: `Slot Racer ${n}`,
    phone: '07700900444',
    email: `slot${n}@example.test`,
    slotDate: uniqueDate,
    slotTime: '11:30',
  });
  const [s1, s2] = await Promise.all([
    fetch(`${apiUrl}/bookings`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: slotPayload(1) }),
    fetch(`${apiUrl}/bookings`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: slotPayload(2) }),
  ]);
  assert.deepEqual([s1.status, s2.status].sort(), [200, 409]);
});

test('F-04: Installer schema alignment returns areas & skills in CRM overview; invalid job status rejected (400)', async () => {
  const crm = await (await fetch(`${apiUrl}/crm/overview`, {
    headers: { Authorization: `Bearer ${ownerToken}` },
  })).json();
  assert.ok(crm.installers.length >= 1);
  assert.ok(crm.installers[0].areas);
  assert.ok(crm.installers[0].skills);

  const badStatus = await fetch(`${apiUrl}/installations/TEST-JOB-01`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ownerToken}` },
    body: JSON.stringify({ status: 'HACKED_STATUS' }),
  });
  assert.equal(badStatus.status, 400);
});
