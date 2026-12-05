# VELTRACKERS — Vehicle Directory & Inspection Implementation (VEL.13B)

- **Component:** `apps/admin/src/components/fleet/VehicleInspectionPanel.tsx`
- **Features:**
  - Displays vehicle unit code, registration, driver, route, movement status (prefixed `Last Known:` when stale), freshness badge, speed (`mph`), fuel percentage, location name, last ping, WGS84 coordinates, and masked device IMEI (`maskImei`).
  - Displays chronological `Recorded Telemetry History` (`trailPoints` from `truck_locations`) clearly labelled as sampled points rather than continuous driven routes.
