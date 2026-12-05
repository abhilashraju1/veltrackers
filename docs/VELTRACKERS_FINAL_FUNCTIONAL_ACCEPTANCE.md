# VELTRACKERS Final Functional Acceptance (VEL.15)

**Date:** 2026-12-04  
**Phase:** VEL.15 — Final Application Verification, Security Remediation, Production Readiness & Commercial Release Preparation  
**Scope:** End-to-end functional acceptance across public storefront (`apps/web`), internal Admin & CRM (`apps/admin`), and Edge API (`apps/api`) verified in the isolated test environment (`http://127.0.0.1:4599/api`, `http://127.0.0.1:3095`, `http://127.0.0.1:3096`).

## 1. Functional Acceptance Matrix

| Phase | Domain | Key Capabilities Verified | Automated Regression Coverage | Status |
| :--- | :--- | :--- | :--- | :--- |
| **VEL.06** | Homepage & Navigation | White-first hero, accessible mega-menu, mobile drawer, Vehicle Protection Finder | `homepage-navigation.test.mjs`, `VEL10-01` | PASS (Synthetic Verified; Owner visual sign-off pending) |
| **VEL.07** | Catalogue, Vehicles & Details | `/products`, `/vehicles/[type]`, `/products/[slug]`, search/filters, draft isolation, clean JSON-LD | `catalogue-product-experience.test.mjs`, `product-pricing-security.test.mjs` | PASS (`DEC-09` comparison policy & Owner visual sign-off pending) |
| **VEL.08** | Vehicle Selection, Booking & Quotes | 6-stage guided booking (`Fitted` vs `Self-Install`), slot/stock conflict (`409`) recovery, `/quote/[id]` | `guided-booking-experience.test.mjs`, `booking-stock-security.test.mjs` | PASS (`DEC-04` DVLA pending integration) |
| **VEL.09** | Payments, Tracking, Invoices & Feedback | Token-gated `/track`, `/quote/[id]`, `/invoice/[id]`, non-gated `/feedback/[id]`, idempotent payment confirmation, signed webhook checks | `customer-payment-experience.test.mjs`, `payment-invoice-security.test.mjs` | PASS (`DEC-05` Stripe live checkout pending) |
| **VEL.10** | Admin Dashboard & CRM | Role-gated Admin shell, KPIs, Enquiries, Quotations, Customer CRM, Follow-ups, Bookings, Orders, Finance, Notification logs (`LOGGED_ONLY`) | `admin-crm-experience.test.mjs`, `authorization-security.test.mjs` | PASS (`DEC-07` Email/SMS provider pending) |
| **VEL.11** | Inventory & Product Management | Product directory, 4-section editor, reservation-protected stock updates, duplicate SKU guard, archive-to-DRAFT & delete guard | `inventory-product-management.test.mjs`, `business-integrity.test.mjs` | PASS |
| **VEL.12** | Installation & Engineer Workspace | Installation schedule (Day/Week/Month), engineer assignment (`409` slot/capacity guard), mobile `INSTALLER_OWN` workflow | `installation-installer-experience.test.mjs`, `authorization-security.test.mjs` | PASS (Evidence upload disabled preview) |
| **VEL.13** | Fleet Control Centre & Telemetry | Map-centric Fleet Control Centre, freshness status (`ONLINE`/`STALE`/`OFFLINE`), masked IMEI, device ingest auth, out-of-order guard | `fleet-control-centre-experience.test.mjs`, `fleet-security.test.mjs` | PASS (`DEC-13` live GPS vendor integration pending) |
| **VEL.14** | Performance, A11y, SEO & QA | `next/dynamic` admin module splitting, `noindex` on private/admin routes, clean `/robots.txt` & `/sitemap.xml`, `320`–`1920` px responsiveness | `seo-security.test.mjs`, `cross-module-regression.test.mjs` | PASS (Lighthouse external audit not executed locally) |

## 2. Explicit Functional Boundaries (Non-Implemented / Pending Owner Decisions)

- **Live Card Checkout (`DEC-05`):** Stripe Checkout / PaymentIntents are NOT live; webhook verification (`POST /api/payments/webhook`) and authorized manual confirmation are implemented and tested with synthetic secrets only.
- **DVLA Plate Lookup (`DEC-04`):** Vehicle Protection Finder accepts UK registration input cleanly and displays an explicit pending-integration notice rather than calling a live DVLA API.
- **Outbound Email / SMS (`DEC-07`):** Notifications are recorded as `LOGGED_ONLY` in `email_logs`; Resend/Twilio transport is not enabled.
- **Live GPS Hardware Streams (`DEC-13`):** Device ingest (`POST /api/fleet/telemetry`) validates per-device HMAC/keys and timestamps; live vendor feeds are not connected.
