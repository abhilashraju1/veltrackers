# VELTRACKERS — Public Fleet Demonstration Isolation

**Document ID:** VEL-DOC-30  
**Phase:** VEL.05D — Fleet Telemetry Security, Device Authentication & Public Demo Isolation  

---

## 1. Complete Separation from Private D1 Fleet Data

- `apps/api/src/fleet-demo.ts` provides a standalone, self-contained **10-truck synthetic UK haulage demonstration** (`DEMO-TRK-01` .. `DEMO-TRK-10`, `DEMO 01` .. `DEMO 10`, `Demo Driver #1` .. `#10`, `DEMO-UNIT-01` .. `DEMO-UNIT-10`, synthetic coordinates & trails).
- `GET /api/fleet/telemetry?mode=demo` (the default) **never** queries `trucks` or `truck_locations` in D1.
- `apps/web/src/components/FleetLiveMap.tsx` always requests `mode=demo`, displays **"INTERACTIVE FLEET DEMONSTRATION"**, and shows a clear retry banner on network failure.
