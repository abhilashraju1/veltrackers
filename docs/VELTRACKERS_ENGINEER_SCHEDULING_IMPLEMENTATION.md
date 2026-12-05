# VELTRACKERS — Engineer Directory & Scheduling Integrity (VEL.12B)

- **UI Component:** `apps/admin/src/components/installations/EngineerAllocationDialog.tsx` & `Engineers` view in `InstallationsAdminModule.tsx`.
- **Backend Safeguards (`apps/api/src/worker.ts` — `PATCH /api/installations/{id}/allocate`):**
  - Validates that the target engineer exists and is active in `installers` (`400` if unknown/inactive).
  - Fails safely (`409`) if multiple installers share the same name (`DEC-15` unique installer ID migration pending).
  - Rejects appointment slot collisions (`409` if engineer is already assigned to a non-cancelled job at the same `slot`).
  - Enforces `daily_capacity` per date (`409` if daily capacity reached).
