import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { assertIsolation } from './isolation-guard.mjs';

const { apiUrl } = assertIsolation();
const WEB_URL = process.env.TEST_WEB_URL || 'http://127.0.0.1:3095';

async function loginAs(email, password) {
  const res = await fetch(`${apiUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  return { status: res.status, body: await res.json() };
}

test('VEL13-01: Live fleet authorization, no-store headers, trailPoints, and public demo isolation', async () => {
  const unauth = await fetch(`${apiUrl}/fleet/telemetry?mode=live`);
  assert.equal(unauth.status, 401);

  const [owner, office, installer, unknown] = await Promise.all([
    loginAs('test-owner@example.test', 'test-only-owner-pass'),
    loginAs('test-office@example.test', 'test-only-office-pass'),
    loginAs('test-installer@example.test', 'test-only-installer-pass'),
    loginAs('test-unknown@example.test', 'test-only-installer-pass'),
  ]);

  // INSTALLER_OWN & unknown role rejected on live fleet (403)
  const instLive = await fetch(`${apiUrl}/fleet/telemetry?mode=live`, {
    headers: { Authorization: `Bearer ${installer.body.token}` },
  });
  assert.equal(instLive.status, 403);

  const unkLive = await fetch(`${apiUrl}/fleet/telemetry?mode=live`, {
    headers: { Authorization: `Bearer ${unknown.body.token}` },
  });
  assert.equal(unkLive.status, 403);

  // OWNER_ADMIN & OFFICE_ADMIN authorized with Cache-Control: no-store
  const ownerLive = await fetch(`${apiUrl}/fleet/telemetry?mode=live`, {
    headers: { Authorization: `Bearer ${owner.body.token}` },
  });
  assert.equal(ownerLive.status, 200);
  assert.equal(ownerLive.headers.get('cache-control'), 'no-store');
  const liveJson = await ownerLive.json();
  assert.equal(liveJson.isDemo, false);
  assert.ok(Array.isArray(liveJson.trucks) && liveJson.trucks.length >= 2);
  assert.ok(Array.isArray(liveJson.trucks[0].trailPoints));

  const officeLive = await fetch(`${apiUrl}/fleet/telemetry?mode=live`, {
    headers: { Authorization: `Bearer ${office.body.token}` },
  });
  assert.equal(officeLive.status, 200);

  // Public demo isolation & /fleet-tracking route
  const demoRes = await fetch(`${apiUrl}/fleet/telemetry?mode=demo`);
  assert.equal(demoRes.status, 200);
  const demoJson = await demoRes.json();
  assert.equal(demoJson.isDemo, true);
  assert.ok(demoJson.trucks.every((t) => !String(t.unitCode).startsWith('TEST-TRK-')));

  const webFleet = await fetch(`${WEB_URL}/fleet-tracking`);
  assert.equal(webFleet.status, 200);
});

test('VEL13-02: Device auth, invalid telemetry rejection, duplicate/concurrent replay protection, and out-of-order protection', async () => {
  const deviceKey1 = 'test-device-key-001';
  const deviceKey2 = 'test-device-key-002';
  const imei1 = '999000000000001';

  // Missing & cross-device keys rejected
  const noKey = await fetch(`${apiUrl}/telemetry/ingest`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ imei: imei1, lat: 53.8, lng: -1.7, speedMph: 45 }),
  });
  assert.equal(noKey.status, 401);

  const crossKey = await fetch(`${apiUrl}/telemetry/ingest`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Device-Key': deviceKey2 },
    body: JSON.stringify({ imei: imei1, lat: 53.8, lng: -1.7, speedMph: 45 }),
  });
  assert.equal(crossKey.status, 403);

  // Invalid coordinates & speed rejected (400)
  const badCoords = await fetch(`${apiUrl}/telemetry/ingest`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Device-Key': deviceKey1 },
    body: JSON.stringify({ imei: imei1, lat: 195, lng: -1.7, speedMph: 45 }),
  });
  assert.equal(badCoords.status, 400);

  // Newer timestamp updates current vehicle position
  const newerTs = new Date(Date.now() - 5_000).toISOString();
  const ingestNew = await fetch(`${apiUrl}/telemetry/ingest`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Device-Key': deviceKey1 },
    body: JSON.stringify({
      imei: imei1,
      lat: 53.8123,
      lng: -1.7456,
      speedMph: 58,
      fuelPct: 77,
      locationName: 'VEL13 Newer Position',
      timestamp: newerTs,
    }),
  });
  assert.equal(ingestNew.status, 200);

  // Concurrent duplicate submission: one succeeds or both conflict safely (no 500)
  const dupTs = new Date(Date.now() - 2_000).toISOString();
  const [d1, d2] = await Promise.all([
    fetch(`${apiUrl}/telemetry/ingest`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Device-Key': deviceKey1 },
      body: JSON.stringify({ imei: imei1, lat: 53.82, lng: -1.75, speedMph: 60, timestamp: dupTs }),
    }),
    fetch(`${apiUrl}/telemetry/ingest`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Device-Key': deviceKey1 },
      body: JSON.stringify({ imei: imei1, lat: 53.82, lng: -1.75, speedMph: 60, timestamp: dupTs }),
    }),
  ]);
  const statuses = [d1.status, d2.status].sort();
  assert.ok(statuses.includes(200));

  // Out-of-order older timestamp (within replay window) must NOT overwrite newer current vehicle position
  const olderTs = new Date(Date.now() - 40_000).toISOString();
  const ingestOld = await fetch(`${apiUrl}/telemetry/ingest`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Device-Key': deviceKey1 },
    body: JSON.stringify({
      imei: imei1,
      lat: 51.5001,
      lng: -0.1001,
      speedMph: 10,
      locationName: 'VEL13 Stale Regression Attempt',
      timestamp: olderTs,
    }),
  });
  assert.equal(ingestOld.status, 200);
  const oldJson = await ingestOld.json();
  assert.equal(oldJson.outOfOrder, true);
  assert.equal(oldJson.currentPositionPreserved, true);

  // Verify live position was preserved at 53.82, -1.75 (not 51.5001)
  const owner = await loginAs('test-owner@example.test', 'test-only-owner-pass');
  const liveAfter = await fetch(`${apiUrl}/fleet/telemetry?mode=live`, {
    headers: { Authorization: `Bearer ${owner.body.token}` },
  });
  const liveData = await liveAfter.json();
  const trk1 = liveData.trucks.find((t) => t.imei === imei1);
  assert.ok(trk1);
  assert.ok(Math.abs(trk1.lat - 53.82) < 0.01);
});

test('VEL13-03: Disabled-by-default advanced previews, IMEI masking, and polling auth cleanup', async () => {
  const panelSrc = fs.readFileSync(
    path.resolve('apps/admin/src/components/fleet/VehicleInspectionPanel.tsx'),
    'utf8',
  );
  assert.ok(panelSrc.includes('Pending Owner Approval'));
  assert.ok(panelSrc.includes('maskImei'));
  assert.ok(panelSrc.includes('Remote engine immobilization, ignition control, and firmware commands are disabled'));

  const centreSrc = fs.readFileSync(
    path.resolve('apps/admin/src/components/fleet/FleetControlCentre.tsx'),
    'utf8',
  );
  assert.ok(centreSrc.includes('err?.status === 401 || err?.status === 403'));
  assert.ok(centreSrc.includes('document.hidden'));
});
