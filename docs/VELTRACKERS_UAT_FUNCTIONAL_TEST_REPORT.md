# VELTRACKERS UAT Functional Test Report (VEL.15G.2–G.6)

**Date:** 2026-12-04  
**Catalogue Scope:** Pure synthetic fixtures (`tests/fixtures/0002_synthetic_seed.sql`). Full 138-product catalogue-only UAT export/import remains **Pending Owner Authorization** (`VEL.15G.1 B`).

## 1. Functional Module Verification Summary

| Area | Status | Notes |
| :--- | :--- | :--- |
| Public Storefront (`/`, `/products`, `/vehicles/[type]`, `/products/[slug]`, `/fleet-tracking`, `/certifications`, `/about`, `/contact`, 404) | **PASSED** | All routes verified via headless Edge CDP & Chrome CDP; zero runtime errors, zero 5xx responses |
| Full 138-Product Catalogue UAT | **PENDING** | Blocked on explicit owner approval for catalogue-only export (`VEL.15G.1 B`) |
| Product Comparison Matrix | **PREVIEW ONLY** | Remains unactivated per `DEC-09` |
| Guided Fitted Booking & Self-Install | **PASSED** | `POST /api/bookings` (`test-prod-fitted`), customer portal `/track`, `/quote/[id]` verified |
| Staff Login (All 5 UAT Roles: `OWNER_ADMIN`, `PLATFORM_ADMIN`, `OFFICE_ADMIN`, `INSTALLER_OWN` A & B) | **PASSED** | All 5 synthetic accounts returned `200`; zero hardcoded passwords in UI |
| Admin Operations (Dashboard, Bookings, Inventory, Installations, Fleet Control Centre) | **PASSED** | Navigated and verified in live browser (`1440×900` & `375×812`) |
| Cross-Installer Isolation (`INSTALLER_OWN` B on A's job) | **PASSED** | Rejected `403 Forbidden` |
| Live Stripe / DVLA / Email / SMS / Live GPS Hardware | **BLOCKED / LOGGED_ONLY** | Disabled pending `DEC-05`, `DEC-04`, `DEC-07`, `DEC-13` |
