# VELTRACKERS — Fleet Telemetry Security Specification (VEL.05D)

**Document ID:** VEL-DOC-28  
**Phase:** VEL.05D — Fleet Telemetry Security, Device Authentication & Public Demo Isolation  

---

## 1. Live Fleet Authorization (`GET /api/fleet/telemetry?mode=live`)

- **Authentication:** `authenticateStaffFromDb` validates Bearer token against D1 `users` table (`401` if missing, invalid, expired, or stale).
- **Authorization (`fleet:read_live`):** `OWNER_ADMIN`, `PLATFORM_ADMIN`, and `OFFICE_ADMIN` are permitted (`200`); `INSTALLER_OWN` and unrecognised roles receive `403 Forbidden`.
- **Frontend (`apps/admin/src/components/FleetLiveMap.tsx`):** Stops 5s polling immediately on `401` or `403`, clears stale truck state, and displays a clear retry/permission banner.

## 2. Telemetry Validation & Replay Protection (`POST /api/telemetry/ingest`)

- **Payload Bounds (Zod):** `imei` (`14–17` digits), `lat` (`-90..90`), `lng` (`-180..180`), `speedMph` (`0..150`), `fuelPct` (`0..100`), `status` (`Moving|Idle|Stopped`), `locationName` (`1..120` chars).
- **Replay Window:** Optional `timestamp` must be valid ISO date within `[now - 5m, now + 60s]`; duplicate `(truck_id, recorded_at)` returns `409 Conflict`.
- **Rejected Requests:** All invalid/unauthenticated/mismatched requests abort before any D1 `UPDATE` or `INSERT`.
