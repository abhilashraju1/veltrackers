# VELTRACKERS — Stock Reservation Security (VEL.05F)

**Document ID:** VEL-DOC-34  
**Phase:** VEL.05F — Booking, Stock & Scheduling Integrity  

---

## 1. Atomic Conditional Stock Reservation (`DEF-H04`)
- `POST /api/bookings` executes an atomic SQLite/D1 conditional update:
  `UPDATE products SET reserved_qty = reserved_qty + 1, in_stock = CASE WHEN (qty_on_hand - (reserved_qty + 1)) > 0 THEN 1 ELSE 0 END WHERE id = ? AND status = 'ACTIVE' AND in_stock = 1 AND (qty_on_hand - reserved_qty) > 0`
- Verifies `reserveRes.meta?.changes === 1` (`409 Conflict` if 0 rows updated).
- Tested under `Promise.all` concurrency on a 1-unit synthetic product (`TEST-LAST-01`): 1 succeeds (`200`), 1 is rejected (`400`/`409`), zero overselling.
