# VELTRACKERS — Installation Completion & Financial Integrity (VEL.12D / VEL.12E)

- **Backend Safeguards (`apps/api/src/worker.ts` — `PATCH /api/installations/{id}/finish`):**
  - Prevents duplicate completion (`409 Conflict` when `job.status === 'COMPLETE'`) and prevents completing `CANCELLED` jobs (`400`).
  - Preserves unpaid invoice status (`ISSUED` vs `PAID`) and prevents duplicate invoice creation.
  - Records `POST_INSTALL_FEEDBACK` email log with `LOGGED_ONLY` semantics (`DEC-07` pending).
  - Customer tracking (`GET /api/bookings/{id}`) reflects updated `installStatus: 'COMPLETE'` and `status: 'COMPLETED'`.
