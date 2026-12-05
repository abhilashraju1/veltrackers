# VELTRACKERS — Customer CRM, Profiles & Follow-Ups (VEL.10D)

- **Component:** `apps/admin/src/components/modules/CustomersFollowUpsModule.tsx`
- **Customer Directory & Profile (`CustomersModule`):** Searchable, source-filtered, paginated table with `DetailDrawer` displaying overview, contact details, vehicles, and `ActivityTimeline` built strictly from `customerId`-matched enquiries and quotations (no name-based joins per `DEF-H10`).
- **Follow-ups (`FollowUpsModule`):** Searchable, status-filtered (`ALL`, `PENDING`, `DONE`) table with `Mark Done` (`PATCH /api/follow-ups/{id}`) guarded by `ConfirmDialog`.
- **API Fix (`apps/api/src/worker.ts`):** Updated `PATCH /api/follow-ups/{id}` allowed status list to accept `DONE`, `PENDING`, `DUE`, `NEW`, `IN_PROGRESS`, `COMPLETE`, `CANCELLED` (fixing a copy-paste validation bug from `/api/installations/{id}`).
