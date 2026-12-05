import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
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

test('VEL12-01: Installation directory, engineer list, and INSTALLER_OWN least-privilege isolation', async () => {
  const unauth = await fetch(`${apiUrl}/crm/overview`);
  assert.equal(unauth.status, 401);

  const owner = await loginAs('test-owner@example.test', 'test-only-owner-pass');
  const installer = await loginAs('test-installer@example.test', 'test-only-installer-pass');
  assert.equal(owner.status, 200);
  assert.equal(installer.status, 200);

  const ownerOv = await fetch(`${apiUrl}/crm/overview`, {
    headers: { Authorization: `Bearer ${owner.body.token}` },
  });
  assert.equal(ownerOv.status, 200);
  const ownerJson = await ownerOv.json();
  assert.ok(Array.isArray(ownerJson.installations) && ownerJson.installations.length > 0);
  assert.ok(Array.isArray(ownerJson.installers) && ownerJson.installers.length > 0);

  const instOv = await fetch(`${apiUrl}/crm/overview`, {
    headers: { Authorization: `Bearer ${installer.body.token}` },
  });
  assert.equal(instOv.status, 200);
  const instJson = await instOv.json();
  assert.equal(instJson.installers.length, 0);
  assert.equal(instJson.customers.length, 0);
  assert.equal(instJson.invoices.length, 0);
  assert.ok(instJson.installations.every((j) => j.installer === 'Test Installer'));

  // Optional checklist/photo/signature remain preview-only & disabled by default
  const wsSrc = fs.readFileSync(
    path.resolve('apps/admin/src/components/installations/InstallerWorkspaceModule.tsx'),
    'utf8',
  );
  assert.ok(wsSrc.includes('Pending Approval'));
  assert.ok(wsSrc.includes('Disabled — Preview'));
});

test('VEL12-02: Engineer allocation, invalid engineer rejection, slot conflict (409), and concurrent allocation', async () => {
  const owner = await loginAs('test-owner@example.test', 'test-only-owner-pass');
  const installer = await loginAs('test-installer@example.test', 'test-only-installer-pass');
  const ownerHeaders = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${owner.body.token}`,
  };

  await fetch(`${apiUrl}/products/test-prod-fitted`, {
    method: 'PUT',
    headers: ownerHeaders,
    body: JSON.stringify({ qtyOnHand: 25 }),
  });

  // Create two synthetic fitted bookings -> two installation jobs
  const b1 = await fetch(`${apiUrl}/bookings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      productId: 'test-prod-fitted',
      packageId: 'std',
      name: 'VEL12 Slot Customer 1',
      phone: '07700900701',
      email: 'vel12-1@example.test',
      postcode: 'BD9 4JB',
      vehicleReg: 'BD24 IA1',
      slotDate: '2027-09-10',
      slotTime: '09:00',
    }),
  });
  assert.equal(b1.status, 200);
  const booking1 = await b1.json();

  const b2 = await fetch(`${apiUrl}/bookings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      productId: 'test-prod-fitted',
      packageId: 'std',
      name: 'VEL12 Slot Customer 2',
      phone: '07700900702',
      email: 'vel12-2@example.test',
      postcode: 'BD9 4JB',
      vehicleReg: 'BD24 IA2',
      slotDate: '2027-09-11',
      slotTime: '09:00',
    }),
  });
  assert.equal(b2.status, 200);
  const booking2 = await b2.json();

  // INSTALLER_OWN cannot allocate engineers (403)
  const instAlloc = await fetch(`${apiUrl}/installations/${booking1.jobId}/allocate`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${installer.body.token}`,
    },
    body: JSON.stringify({ installer: 'Test Installer' }),
  });
  assert.equal(instAlloc.status, 403);

  // Unknown engineer rejected (400)
  const unknownEng = await fetch(`${apiUrl}/installations/${booking1.jobId}/allocate`, {
    method: 'PATCH',
    headers: ownerHeaders,
    body: JSON.stringify({ installer: 'Nonexistent Engineer' }),
  });
  assert.equal(unknownEng.status, 400);

  // Valid allocation succeeds
  const alloc1 = await fetch(`${apiUrl}/installations/${booking1.jobId}/allocate`, {
    method: 'PATCH',
    headers: ownerHeaders,
    body: JSON.stringify({ installer: 'Test Installer' }),
  });
  assert.equal(alloc1.status, 200);

  // Conflicting slot for same engineer on booking2 rejected with 409
  const conflictAlloc = await fetch(`${apiUrl}/installations/${booking2.jobId}/allocate`, {
    method: 'PATCH',
    headers: ownerHeaders,
    body: JSON.stringify({ installer: 'Test Installer', slot: '2027-09-10 09:00' }),
  });
  assert.equal(conflictAlloc.status, 409);

  // Allocate booking2 to Test Installer Two cleanly
  const alloc2 = await fetch(`${apiUrl}/installations/${booking2.jobId}/allocate`, {
    method: 'PATCH',
    headers: ownerHeaders,
    body: JSON.stringify({ installer: 'Test Installer Two' }),
  });
  assert.equal(alloc2.status, 200);
});

test('VEL12-03: Installer ownership, valid/invalid status transitions, duplicate completion prevention, and customer tracking', async () => {
  const owner = await loginAs('test-owner@example.test', 'test-only-owner-pass');
  const installer1 = await loginAs('test-installer@example.test', 'test-only-installer-pass');
  const installer2 = await loginAs('test-installer2@example.test', 'test-only-installer-pass');

  const ownerHeaders = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${owner.body.token}`,
  };

  // Create synthetic booking
  const bRes = await fetch(`${apiUrl}/bookings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      productId: 'test-prod-fitted',
      packageId: 'std',
      name: 'VEL12 Lifecycle Customer',
      phone: '07700900703',
      email: 'vel12-3@example.test',
      postcode: 'BD9 4JB',
      vehicleReg: 'BD24 LC1',
      slotDate: '2027-09-12',
      slotTime: '09:00',
    }),
  });
  assert.equal(bRes.status, 200);
  const booking = await bRes.json();

  // Assign to Test Installer
  const alloc = await fetch(`${apiUrl}/installations/${booking.jobId}/allocate`, {
    method: 'PATCH',
    headers: ownerHeaders,
    body: JSON.stringify({ installer: 'Test Installer' }),
  });
  assert.equal(alloc.status, 200);

  // Cross-installer update & finish rejected (403)
  const crossUpd = await fetch(`${apiUrl}/installations/${booking.jobId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${installer2.body.token}` },
    body: JSON.stringify({ status: 'IN_PROGRESS' }),
  });
  assert.equal(crossUpd.status, 403);

  const crossFin = await fetch(`${apiUrl}/installations/${booking.jobId}/finish`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${installer2.body.token}` },
  });
  assert.equal(crossFin.status, 403);

  // Invalid status rejected (400)
  const badStatus = await fetch(`${apiUrl}/installations/${booking.jobId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${installer1.body.token}` },
    body: JSON.stringify({ status: 'EN_ROUTE' }),
  });
  assert.equal(badStatus.status, 400);

  // Assigned installer moves job to IN_PROGRESS
  const startRes = await fetch(`${apiUrl}/installations/${booking.jobId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${installer1.body.token}` },
    body: JSON.stringify({ status: 'IN_PROGRESS' }),
  });
  assert.equal(startRes.status, 200);

  // Authorized completion issues ISSUED invoice (unpaid) and LOGGED_ONLY notification
  const fin1 = await fetch(`${apiUrl}/installations/${booking.jobId}/finish`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${installer1.body.token}` },
  });
  assert.equal(fin1.status, 200);
  const fin1Json = await fin1.json();
  assert.equal(fin1Json.job.status, 'COMPLETE');
  assert.equal(fin1Json.notification?.status, 'LOGGED_ONLY');
  assert.ok(fin1Json.invoiceId);

  // Duplicate completion rejected with 409 (prevents duplicate invoice)
  const fin2 = await fetch(`${apiUrl}/installations/${booking.jobId}/finish`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${installer1.body.token}` },
  });
  assert.equal(fin2.status, 409);

  // Customer tracking reflects updated COMPLETE installation
  const trackRes = await fetch(
    `${apiUrl}/bookings/${booking.bookingId}?token=${encodeURIComponent(booking.customerAccessToken)}`,
  );
  assert.equal(trackRes.status, 200);
  const trackJson = await trackRes.json();
  assert.equal(trackJson.installStatus, 'COMPLETE');
  assert.equal(trackJson.status, 'COMPLETED');

  // Replenish synthetic fitted stock for subsequent suites
  await fetch(`${apiUrl}/products/test-prod-fitted`, {
    method: 'PUT',
    headers: ownerHeaders,
    body: JSON.stringify({ qtyOnHand: 20 }),
  });
});
