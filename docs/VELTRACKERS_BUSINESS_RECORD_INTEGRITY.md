# VELTRACKERS Business Record Integrity (VEL.05H)

## 1. Scope & Defects Addressed

- **DEF-H10 — Name-based booking/installation lookup (`GET /api/bookings/{id}`):** Previously matched installations by `customer_name` alone, allowing two distinct customers with identical names to cross-link installation records.
- **Customer Feedback Ownership (`POST /api/feedback`):** Added booking ownership verification (`authorizeCustomerOrStaff`) and tokenized `feedbackUrl` generation on installation completion (`PATCH /api/installations/{id}/finish`) and booking creation (`POST /api/bookings`).

## 2. Implemented Protections

1. **Narrowed Installation Lookup (`apps/api/src/worker.ts`):**
   - `GET /api/bookings/{id}` now queries `installations` with `WHERE customer_name = ? AND vehicle_reg = ? AND product_name = ?` instead of matching `customer_name` alone.
2. **Feedback Authorization (`apps/api/src/worker.ts` & `apps/web/src/app/feedback/[id]/page.tsx`):**
   - `POST /api/feedback` requires a valid booking ownership token (`X-Customer-Token` / `?token=`) or authenticated staff session (`authorizeCustomerOrStaff(c, { bookingId: b.bookingId })`), returning `401`/`403` for unauthorized callers.
   - `apps/web/src/app/feedback/[id]/page.tsx` reads `?token=` from `window.location.search` and forwards it in the `X-Customer-Token` request header.

## 3. Synthetic Verification

- Verified in `tests/business-integrity.test.mjs` (`2/2 PASS`):
  - `H-01`: Two customers with identical names do not cross-link installations on `/api/bookings/{id}`.
  - `H-02`: `POST /api/feedback` rejects missing/invalid tokens (`401`/`403`) and accepts valid booking ownership tokens (`200`).
