# VELTRACKERS — Installation Scheduling & Installer Schema (VEL.05F)

**Document ID:** VEL-DOC-35  
**Phase:** VEL.05F — Booking, Stock & Scheduling Integrity  

---

## 1. Slot Conflict & Status Validation (`DEF-H05`)
- Fitted products validate `slotTime` against `['09:00', '11:30', '14:00', '16:30'].slice(0, dailyCapacity)` (`400` on invalid slot) and reject occupied slots (`409 Conflict`) both before and after stock reservation.
- `PATCH /api/installations/{id}` restricts `status` to `['NEW', 'ASSIGNED', 'IN_PROGRESS', 'COMPLETE', 'CANCELLED']` (`400` otherwise).

## 2. Installer Schema Compatibility (`DEF-H13`)
- `GET /api/crm/overview` now maps actual `0003_inventory_booking.sql` `installers` columns (`areas`, `skills`, `daily_capacity`) cleanly.
- **Pending Dependency (`DEC-15`):** Adding `installer_id` FK on `installations` and `UNIQUE(slot_date, slot_time)` (or per-engineer slot capacity) remains pending Owner approval.
