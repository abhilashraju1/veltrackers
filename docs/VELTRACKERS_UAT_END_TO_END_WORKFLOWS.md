# VELTRACKERS UAT End-to-End Workflows Report (VEL.15G.3)

**Date:** 2026-12-04  
**Environment:** Isolated UAT (`127.0.0.1:4699/api`, `3195`, `3196`) & Automated Regression (`4599/api`, `3095`, `3096`).

## 1. Fitted Customer Journey

1. Public discovery (`/products`, `/products/test-fitted-s5-tracker`) -> **PASSED**
2. Availability check & booking creation (`POST /api/bookings` -> `BK-47333-93`, `Q-7329-65`, `JOB-7340-51`, `200 OK` + scoped `customerAccessToken`) -> **PASSED**
3. Customer `/track` (Desktop `1440×900` & Mobile `375×812`) & `/quote/[id]` (`1440×900`) -> **PASSED**
4. Invalid token rejection (`/track?...&token=invalid-token`) -> **PASSED**
5. Admin engineer allocation, Installer A `IN_PROGRESS` -> `/finish` (`ISSUED` invoice), Self-install booking, and customer feedback submission -> **PASSED** in automated regression suites (`VEL08`, `VEL09`, `VEL10`, `VEL12`, `G-01..05`).
6. Live Stripe card payment & outbound email/SMS delivery -> **BLOCKED** (`DEC-05`, `DEC-07`; synthetic confirmation & `LOGGED_ONLY` active).

## 2. Genuine Concurrent Operations (UAT API `4699`)

- **Concurrent Same-Slot Booking (`Promise.all` 3 parallel requests for `2027-08-20 09:00`):** Returned `[200, 409, 409]` — slot guard atomically prevented overbooking.
- **Concurrent Last-Stock & Duplicate Telemetry:** Verified in automated regression suites (`VEL11-03`, `VEL13`).
