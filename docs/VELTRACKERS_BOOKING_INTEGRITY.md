# VELTRACKERS — Booking Integrity Specification (VEL.05F)

**Document ID:** VEL-DOC-33  
**Phase:** VEL.05F — Booking, Stock & Scheduling Integrity  

---

## 1. Booking Validation & Compensating Rollback (`POST /api/bookings`)
- Validates `slotDate` (`YYYY-MM-DD`), `packageId`, `quantity === 1`, and `ACTIVE` product status before any write.
- Wraps downstream `customers`, `quotations`, `bookings`, `installations`, `orders`, and `email_logs` writes in a `try/catch` that executes `rollbackReservation()` on failure.
