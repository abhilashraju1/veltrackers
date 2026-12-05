# VELTRACKERS Data Relationship Migration Plan (VEL.05H)

## 1. Preservation Constraint

Per owner mandate, the existing local D1 database (`veltrackers-db`) schema and business records (including all 138 products and existing customer/booking/installation rows) are preserved untouched during VEL.05.

## 2. Current Mitigation (Code-Level)

- Without altering the existing D1 table columns, `GET /api/bookings/{id}` in `apps/api/src/worker.ts` narrows installation matching to `(customer_name, vehicle_reg, product_name)` to prevent same-name cross-linking (`DEF-H10`).

## 3. Planned Schema Migration (Pending Future Release Approval)

When a schema migration window is approved:
1. Add nullable `booking_id TEXT` foreign-key column to `installations`, `quotations`, `orders`, and `invoices` with indexes (`idx_installations_booking_id`, etc.).
2. Backfill `booking_id` deterministically where `(customer_name, vehicle_reg, product_name)` or `quote_id`/`order_id` matches unambiguously; flag any ambiguous historical rows for manual staff review.
3. Update `PATCH /api/installations/{id}/finish` and booking creation to populate `booking_id` directly, and switch `GET /api/bookings/{id}` to join on `booking_id` first with composite fallback only for unmigrated legacy rows.
