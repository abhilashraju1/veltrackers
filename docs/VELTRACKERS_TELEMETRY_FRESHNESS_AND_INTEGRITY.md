# VELTRACKERS — Telemetry Freshness & Integrity (VEL.13C)

- **Freshness Classification (`apps/admin/src/components/fleet/TelemetryFreshness.ts`):**
  - `RECENT` (within 15-minute preview threshold), `STALE` (older ISO timestamp), `LAST_KNOWN` (non-ISO label), and `NO_TELEMETRY` (missing timestamp).
- **Backend Safeguards (`apps/api/src/worker.ts`):**
  - `GET /api/fleet/telemetry?mode=live` sets `Cache-Control: no-store` and returns `trailPoints` alongside `trail`.
  - `POST /api/telemetry/ingest` enforces `X-Device-Key` authentication, coordinate/speed/fuel bounds, replay timestamp validation, duplicate timestamp rejection (`409`), and **out-of-order protection** (`outOfOrder: true, currentPositionPreserved: true` when incoming `recordedAt < truck.last_ping`).
