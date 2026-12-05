# VELTRACKERS UAT Defect Register (VEL.15H)

**Date:** 2026-12-04

| Defect ID | Module | Route | Role | Browser / Viewport | Severity | Root Cause | Actual Correction | Retest Result | Remaining Dependency |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **UAT-DEF-01** | Web & Admin API Config | All SSR/Client routes | All | Node / Edge / Chrome | **Medium** | `apps/web/src/lib/api.ts` & `apps/admin/src/lib/api.ts` assigned `NEXT_PUBLIC_API_URL` to a local const before `\|\| 'http://localhost:4500/api'`, preventing SWC constant-folding and leaving `localhost:4500/api` in bundles | Inlined `process.env.NEXT_PUBLIC_API_URL` directly + added `VELTRACKERS_ISOLATED_MODE` fail-closed guard + `scripts/verify-api-url-config.mjs` | **PASSED** (`API_URL_CONFIG_VERIFY_PASS`, `0` leaked URLs) | None |
| **UAT-DEF-02** | Public Navbar Utility Bar | `/` (and all Web routes) | Public | Edge `320×568` | **Low / Cosmetic** | Top utility bar text `Thatcham S5/S7 & Ghost-II Specialists` clipped mid-word (`Sp`) next to phone number at `320px` | Made `" Specialists"` responsive (`hidden min-[380px]:inline`) with `truncate` in `apps/web/src/components/Navbar.tsx` | **PASSED** (verified in `06-home-mobile-320.png`, `overflow: false`) | None |
| **UAT-BLK-01** | Full 138-Catalogue UAT | `/products` | Public | All | **Pending Decision** | Owner authorization for catalogue-only read-only export/import (`VEL.15G.1 B`) not yet granted | Proceeded strictly with pure synthetic fixtures (`0002_synthetic_seed.sql`) | **N/A (Blocked by Policy)** | Owner approval for catalogue-only UAT export |
| **UAT-BLK-02** | Live Payments / DVLA / Email / SMS / GPS | Checkout / Booking / CRM / Fleet | Customer / Admin | All | **Pending Decisions** | `DEC-04`, `DEC-05`, `DEC-07`, `DEC-13` not provisioned | Kept disabled / `LOGGED_ONLY` per constraints | **N/A (Blocked by Decisions)** | Owner decisions & production credentials |
