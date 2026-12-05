/**
 * VELTRACKERS Tracking-Device Authentication & Telemetry Validation
 * Separate from staff and customer authentication.
 */

function constantTimeStringEqual(a: string, b: string): boolean {
  const aBytes = new TextEncoder().encode(a);
  const bBytes = new TextEncoder().encode(b);
  if (aBytes.length !== bBytes.length) return false;
  let diff = 0;
  for (let i = 0; i < aBytes.length; i++) {
    diff |= aBytes[i] ^ bBytes[i];
  }
  return diff === 0;
}

export type DeviceAuthResult =
  | { ok: true }
  | { ok: false; status: 401 | 403; message: string };

export function authenticateDeviceRequest(
  deviceKeyHeader: string | undefined,
  targetImei: string,
  deviceCredentialsJson: string | undefined,
): DeviceAuthResult {
  if (!deviceKeyHeader || !deviceKeyHeader.trim()) {
    return { ok: false, status: 401, message: 'Unauthorized: Device credential required' };
  }

  if (!deviceCredentialsJson) {
    return { ok: false, status: 401, message: 'Unauthorized: Device authentication not configured' };
  }

  let map: Record<string, string>;
  try {
    const parsed = JSON.parse(deviceCredentialsJson);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: false, status: 401, message: 'Unauthorized: Invalid device credential store' };
    }
    map = parsed;
  } catch {
    return { ok: false, status: 401, message: 'Unauthorized: Invalid device credential store' };
  }

  const submittedKey = deviceKeyHeader.trim();
  const expectedForTarget = typeof map[targetImei] === 'string' ? map[targetImei] : null;

  if (expectedForTarget && constantTimeStringEqual(submittedKey, expectedForTarget)) {
    return { ok: true };
  }

  // Check if the credential belongs to a different configured device (cross-device spoofing attempt)
  for (const [imei, key] of Object.entries(map)) {
    if (imei !== targetImei && typeof key === 'string' && constantTimeStringEqual(submittedKey, key)) {
      return { ok: false, status: 403, message: 'Forbidden: Device credential does not match target IMEI' };
    }
  }

  return { ok: false, status: 401, message: 'Unauthorized: Invalid device credential' };
}

export function validateTelemetryTimestamp(
  ts: string | undefined,
  nowMs: number = Date.now(),
): { ok: true; recordedAt: string } | { ok: false; message: string } {
  if (!ts) {
    return { ok: true, recordedAt: new Date(nowMs).toISOString() };
  }
  const parsed = Date.parse(ts);
  if (!Number.isFinite(parsed)) {
    return { ok: false, message: 'Invalid telemetry timestamp format' };
  }
  const maxPastMs = 5 * 60 * 1000;
  const maxFutureMs = 60 * 1000;
  if (parsed < nowMs - maxPastMs || parsed > nowMs + maxFutureMs) {
    return { ok: false, message: 'Telemetry timestamp outside accepted replay window' };
  }
  return { ok: true, recordedAt: new Date(parsed).toISOString() };
}
