export type TelemetryFreshness = 'RECENT' | 'LAST_KNOWN' | 'STALE' | 'NO_TELEMETRY';

const PREVIEW_STALE_MS = 15 * 60 * 1000;

export function classifyTelemetryFreshness(lastPing?: string | null): {
  state: TelemetryFreshness;
  label: string;
  isoTimestamp: string | null;
} {
  if (!lastPing || !lastPing.trim()) {
    return { state: 'NO_TELEMETRY', label: 'No Telemetry', isoTimestamp: null };
  }
  const parsed = Date.parse(lastPing);
  if (Number.isNaN(parsed)) {
    return { state: 'LAST_KNOWN', label: `Last Known (${lastPing})`, isoTimestamp: null };
  }
  const ageMs = Date.now() - parsed;
  if (ageMs <= PREVIEW_STALE_MS) {
    return { state: 'RECENT', label: 'Recent Ping', isoTimestamp: new Date(parsed).toISOString() };
  }
  return { state: 'STALE', label: 'Stale Signal', isoTimestamp: new Date(parsed).toISOString() };
}

export function maskImei(imei?: string | null): string {
  if (!imei) return 'Unavailable';
  const clean = String(imei).trim();
  if (clean.length <= 6) return '••••••';
  return `${'•'.repeat(clean.length - 4)}${clean.slice(-4)}`;
}
