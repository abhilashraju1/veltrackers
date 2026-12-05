# VELTRACKERS — VEL.05A Test Execution Report

**Document ID:** VEL-DOC-20  
**Phase:** VEL.05A — Isolated Testing Environment & Application Regression Foundation  
**Test Runner:** Node.js `v22.23.5` (`node --test`) + Headless Google Chrome (`--headless=new`)  
**Target API:** `http://127.0.0.1:4599/api` (Synthetic DB: `apps/api/.wrangler-test/state`)  

---

## 1. API Baseline Test Results (`tests/api-baseline.test.mjs`)

- **Total Tests Executed:** `14`
- **Passing Existing Functionality Tests:** `11` (`T-01` through `T-11`)
- **Known Failing Security Defect Tests (`# TODO`):** `3` (`T-12` `DEF-C01`, `T-13` `DEF-H02`, `T-14` `DEF-H03`)
- **Unexpected Failures:** `0`
- **Duration:** `1081.85 ms`

## 2. Browser Verification Results (`tests/screenshots/baseline/`)

Isolated `apps/web` (`http://127.0.0.1:3095`) and `apps/admin` (`http://127.0.0.1:3096`) were started pointing strictly to `http://127.0.0.1:4599/api`. Visual inspection of `web-home-1440.png` confirmed `2+ Self-Install Trackers`, `Fitted Systems (1)`, and `Moving: 1`, proving zero connection to the 138-product database.

**13 Baseline Screenshots Captured:**
- `web-home-360.png`, `web-home-390.png`, `web-home-768.png`, `web-home-1024.png`, `web-home-1440.png`, `web-home-1920.png`
- `web-products-1440.png`, `web-products-390.png`
- `web-pdp-1440.png`, `web-track-1440.png`, `web-fleet-1440.png`
- `admin-login-1440.png`, `admin-login-390.png`

**Blocked / Pending Browser Coverage:**
- Post-login `apps/admin` screens (Dashboard, CRM, Inventory, Installations, Live Fleet) and interactive modal flows (Booking modal, Mobile nav drawer) require scripted browser interactions (Playwright) and are pending Owner approval of `@playwright/test` + `@axe-core/playwright`.

---

## 3. VEL.05B Authentication & Baseline Regression Results

- **Suites Executed:** `node --test tests/auth-security.test.mjs tests/api-baseline.test.mjs`
- **Target API:** `http://127.0.0.1:4599/api` (Synthetic DB: `apps/api/.wrangler-test/state`)
- **Total Tests:** `34` (`20` authentication security tests + `14` baseline tests)
- **Passing:** `31` (`20/20` auth security tests + `11/11` baseline existing functionality tests)
- **Failing:** `0`
- **Skipped:** `0`
- **TODO (Known Security Defects for VEL.05C+):** `3` (`DEF-C01`, `DEF-H02`, `DEF-H03`)
- **Duration:** `2671.38 ms`

---

## 4. VEL.05C Authorization, Auth & Baseline Regression Results

- **Suites Executed:** `node --test tests/authorization-security.test.mjs tests/auth-security.test.mjs tests/api-baseline.test.mjs`
- **Target API:** `http://127.0.0.1:4599/api` (Synthetic DB: `apps/api/.wrangler-test/state`)
- **Total Tests:** `50` (`16` authorization tests + `20` auth tests + `14` baseline tests)
- **Passing:** `47` (`16/16` authz + `20/20` auth + `11/11` baseline existing functionality)
- **Failing:** `0`
- **Skipped:** `0`
- **TODO (Known Security Defects for VEL.05D/05E):** `3` (`DEF-C01`, `DEF-H02`, `DEF-H03`)
- **Duration:** `6427.02 ms`
- **Test Expectation Change:** `api-baseline.test.mjs` Test 9 updated from insecure unauthenticated `GET /quotes`, `/bookings`, `/invoices` (`200`) to verifying `401` unauthenticated and `200` with authenticated staff token; Test 7 updated to `>= 1` synthetic records after adding 2nd synthetic customer for cross-customer tests.

---

## 5. VEL.05D Fleet Security, Authorization, Auth & Baseline Regression Results

- **Suites Executed:** `node --test tests/fleet-security.test.mjs tests/authorization-security.test.mjs tests/auth-security.test.mjs tests/api-baseline.test.mjs`
- **Target API:** `http://127.0.0.1:4599/api` (Synthetic DB: `apps/api/.wrangler-test/state`)
- **Total Tests:** `63` (`13` fleet security + `16` authorization + `20` auth + `14` baseline)
- **Passing:** `61` (`DEF-C01` TODO resolved to passing `401` check)
- **Failing:** `0`
- **Skipped:** `0`
- **TODO (Known Security Defects for VEL.05E):** `2` (`DEF-H02`, `DEF-H03`)
- **Duration:** `5493.24 ms`


---

## 6. VEL.05E Product API Security & Pricing Integrity Results

- **Suites Executed:** `node --test tests/product-pricing-security.test.mjs tests/api-baseline.test.mjs`
- **Result:** `22/22 PASS`, `0 FAIL`, `0 TODO` (`DEF-H02` and `DEF-H03` TODOs resolved).

---

## 7. VEL.05F Booking, Stock & Scheduling Integrity Results

- **Suite Executed:** `node --test tests/booking-stock-security.test.mjs`
- **Result:** `5/5 PASS`, `0 FAIL`.

---

## 8. VEL.05G Payment & Invoice Integrity Results

- **Suite Executed:** `node --test tests/payment-invoice-security.test.mjs`
- **Result:** `6/6 PASS`, `0 FAIL`.

---

## 9. VEL.05H Business Record & Notification Integrity Results

- **Suite Executed:** `node --test tests/business-integrity.test.mjs`
- **Result:** `2/2 PASS`, `0 FAIL`.

---

## 10. VEL.05I Full 8-Suite Combined Regression Results

- **Command:** `node --test tests/api-baseline.test.mjs tests/auth-security.test.mjs tests/authorization-security.test.mjs tests/fleet-security.test.mjs tests/product-pricing-security.test.mjs tests/booking-stock-security.test.mjs tests/payment-invoice-security.test.mjs tests/business-integrity.test.mjs`
- **Target API:** `http://127.0.0.1:4599/api` (freshly seeded synthetic DB `.wrangler-test/state`)
- **Total Tests:** `84` | **Passing:** `84` | **Failing:** `0` | **Skipped:** `0` | **TODO:** `0` | **Duration:** `7920.11 ms`
- **TypeScript Builds (`apps/api`, `apps/admin`, `apps/web`):** All exited `0`.


---

## 11. VEL.06 Homepage, Navigation & Visual Verification Results

- **Suites Executed:** `node --test tests/api-baseline.test.mjs tests/auth-security.test.mjs tests/authorization-security.test.mjs tests/fleet-security.test.mjs tests/product-pricing-security.test.mjs tests/booking-stock-security.test.mjs tests/payment-invoice-security.test.mjs tests/business-integrity.test.mjs tests/homepage-navigation.test.mjs`
- **Target API / Web:** `http://127.0.0.1:4599/api` & `http://127.0.0.1:3095/`
- **Total Tests:** `87` | **Passing:** `87` | **Failing:** `0` | **Skipped:** `0` | **TODO:** `0` | **Duration:** `11359.94 ms`
- **Browser Screenshots (`tests/screenshots/vel06/`):** `12/12` captured (`360px`–`1920px`, mega-menu, mobile drawer, finder, featured products, fleet demo, footer); `0` horizontal overflow; `0` console errors.
- **TypeScript Builds (`apps/api`, `apps/admin`, `apps/web`) & Next.js Production Build (`apps/web`):** All exited `0` (route `/` `12.2 kB`, First Load JS `123 kB`).


---

## 12. VEL.07 Catalogue, Vehicle Discovery, PDP & Comparison Results

- **Suites Executed:** `node --test tests/api-baseline.test.mjs tests/auth-security.test.mjs tests/authorization-security.test.mjs tests/fleet-security.test.mjs tests/product-pricing-security.test.mjs tests/booking-stock-security.test.mjs tests/payment-invoice-security.test.mjs tests/business-integrity.test.mjs tests/homepage-navigation.test.mjs tests/catalogue-product-experience.test.mjs`
- **Target API / Web:** `http://127.0.0.1:4599/api` & `http://127.0.0.1:3095/`
- **Total Tests:** `92` | **Passing:** `92` | **Failing:** `0` | **Skipped:** `0` | **TODO:** `0` | **Duration:** `10205.25 ms`
- **Browser Screenshots (`tests/screenshots/vel07/`):** `24/24` captured; `0` horizontal overflow on `/products` and `/products/[slug]` across `360px`–`1920px`; `0` console errors.
- **TypeScript Builds (`apps/api`, `apps/admin`, `apps/web`):** All exited `0`.


---

## 13. VEL.08 Guided Booking, Scheduling & Quotation Results

- **Suites Executed:** `node --test tests/api-baseline.test.mjs tests/auth-security.test.mjs tests/authorization-security.test.mjs tests/fleet-security.test.mjs tests/product-pricing-security.test.mjs tests/booking-stock-security.test.mjs tests/payment-invoice-security.test.mjs tests/business-integrity.test.mjs tests/homepage-navigation.test.mjs tests/catalogue-product-experience.test.mjs tests/guided-booking-experience.test.mjs`
- **Target API / Web:** `http://127.0.0.1:4599/api` & `http://127.0.0.1:3095/`
- **Total Tests:** `95` | **Passing:** `95` | **Failing:** `0` | **Skipped:** `0` | **TODO:** `0` | **Duration:** `10585.20 ms`
- **Browser Screenshots (`tests/screenshots/vel08/`):** `24/24` captured; fitted & self-install 6-stage journeys, `409` slot conflict recovery, validation errors, out-of-stock enquiry, and `/quote/[id]` (`1440px`/`390px`) verified with `0` console errors and `0` horizontal overflow on `/quote/[id]`.
- **TypeScript Builds (`apps/api`, `apps/admin`, `apps/web`):** All exited `0`.


---

### VEL.09 — Customer Tracking, Payment Experience, Digital Invoice, Unbiased Feedback & Visual Verification

- **Scope:** VEL.09A–VEL.09F (`apps/api/src/worker.ts`, `apps/web/src/lib/customerToken.ts`, `apps/web/src/app/track/page.tsx`, `apps/web/src/app/quote/[id]/page.tsx`, `apps/web/src/app/invoice/[id]/page.tsx`, `apps/web/src/app/feedback/[id]/page.tsx`, `tests/customer-payment-experience.test.mjs`, `tests/fixtures/0002_synthetic_seed.sql`).
- **Regression Suite:** 12 test suites executed via `node --test`: **97/97 PASS**, 0 FAIL, 0 CANCELLED, 0 SKIPPED, 0 TODO (`10066.163 ms`, exit code `0`).
- **TypeScript & Build:** `npm run build:api`, `npx --workspace=apps/admin tsc --noEmit`, `npx --workspace=apps/web tsc --noEmit`, and isolated `apps/web` `next build` all passed (exit code `0`).
- **Browser & Visual Verification (`tests/screenshots/vel09/`):**
  - Captured 25 screenshots covering desktop (`1440x900`, `1920x1080`), tablet (`768x1024`, `1024x768`), and mobile (`360x800`, `390x844`) viewports, plus fitted vs self-install timelines, unauthorized/error recovery, payment summary states, quotation, paid/unpaid/print-preview invoices, and feedback validation/submission.
  - Verified `tokenScrubbedFromUrl: true`, `consoleErrors: []`, and zero horizontal overflow (`scrollWidth <= clientWidth`) across all tested viewports on `/track` and `/invoice/[id]`.
  - Note: `payment-synthetic-success.png` remains pending `DEC-05` (Stripe Checkout), and `invoice-unpaid.png` surfaced `401 Unauthorized` when accessed via booking token because `PATCH /api/installations/{id}/finish` creates an invoice without `booking_id`/`quote_id` linkage (`DEF-H10` limitation; `ISSUED` status verified via staff token).


---

### VEL.10 — White-First Administration Dashboard, CRM & Business Operations

- **Scope:** VEL.10A–VEL.10F (`apps/admin/src/app/page.tsx`, `apps/admin/src/lib/types.ts`, `apps/admin/src/components/ui/AdminUI.tsx`, `AdminLoginView.tsx`, `AdminShell.tsx`, `DashboardModule.tsx`, `EnquiriesQuotationsModule.tsx`, `CustomersFollowUpsModule.tsx`, `BookingsOrdersFinanceModule.tsx`, `PreservedOperationsModule.tsx`, `apps/api/src/worker.ts`, `tests/admin-crm-experience.test.mjs`).
- **Regression Suite:** 13 test suites executed via `node --test`: **102/102 PASS**, 0 FAIL, 0 CANCELLED, 0 SKIPPED, 0 TODO (`12727.4056 ms`, exit code `0`).
- **TypeScript & Production Builds:** `npm run build:api`, `npx --workspace=apps/admin tsc --noEmit`, `npx --workspace=apps/web tsc --noEmit`, `npm --workspace=apps/admin run build` (`/` `24.5 kB`, First Load JS `128 kB`), and `npm --workspace=apps/web run build` all passed (exit code `0`).
- **Browser & Visual Verification (`tests/screenshots/vel10/`):** 33 screenshots captured across `360`–`1920` px viewports; `scrollWidth <= clientWidth` (`ok: true`) on all tested viewports, `consoleErrors: []`, and `INSTALLER_OWN` restricted to `["Installations"]`.


---

### VEL.11 — Inventory, Product Management & Stock Control

- **Scope:** VEL.11A–VEL.11F (`apps/api/src/worker.ts`, `apps/admin/src/components/inventory/InventoryModule.tsx`, `ProductEditorModal.tsx`, `StockAdjustmentDialog.tsx`, `apps/admin/src/app/page.tsx`, `tests/inventory-product-management.test.mjs`, `tests/fixtures/0002_synthetic_seed.sql`).
- **Regression Suite:** 14 test suites executed via `node --test`: **105/105 PASS**, 0 FAIL, 0 CANCELLED, 0 SKIPPED, 0 TODO (`12266.8606 ms`, exit code `0`).
- **TypeScript & Production Builds:** `npm run build:api`, `npx --workspace=apps/admin tsc --noEmit`, `npx --workspace=apps/web tsc --noEmit`, `npm --workspace=apps/admin run build` (`/` `30.9 kB`, First Load JS `134 kB`), and `npm --workspace=apps/web run build` all passed (exit code `0`).
- **Browser & Visual Verification (`tests/screenshots/vel11/`):** 25 screenshots captured across `360`–`1920` px; `scrollWidth <= clientWidth` (`ok: true`) across all viewports, `consoleErrors: []`, `PLATFORM_ADMIN` verified, and `OFFICE_ADMIN` delete button hidden (`officeHasDeleteBtn: false`).


---

### VEL.12 — Installation Management, Engineer Scheduling & Mobile Installer Workspace

- **Scope:** VEL.12A–VEL.12F (`apps/api/src/worker.ts`, `apps/admin/src/components/installations/InstallationCalendar.tsx`, `EngineerAllocationDialog.tsx`, `InstallationsAdminModule.tsx`, `InstallerWorkspaceModule.tsx`, `apps/admin/src/app/page.tsx`, `tests/installation-installer-experience.test.mjs`, `tests/fixtures/0002_synthetic_seed.sql`).
- **Regression Suite:** 15 test suites executed sequentially (`--test-concurrency=1`) via `node --test`: **108/108 PASS**, 0 FAIL, 0 CANCELLED, 0 SKIPPED, 0 TODO (`20334.2013 ms`, exit code `0`).
- **TypeScript & Production Builds:** `npm run build:api`, `npx --workspace=apps/admin tsc --noEmit`, `npx --workspace=apps/web tsc --noEmit`, `npm --workspace=apps/admin run build` (`/` `36.4 kB`, First Load JS `140 kB`), and `npm --workspace=apps/web run build` all passed (exit code `0`).
- **Browser & Visual Verification (`tests/screenshots/vel12/`):** 24 screenshots captured across `360`–`1920` px; `scrollWidth <= clientWidth` (`ok: true`) across all 11 measurements, `consoleErrors: []`.


---

### VEL.13 — Fleet Control Centre, GPS Tracking & Vehicle Monitoring

- **Scope:** VEL.13A–VEL.13F (`apps/api/src/worker.ts`, `apps/admin/src/lib/api.ts`, `apps/admin/src/components/LeafletMapCanvas.tsx`, `apps/admin/src/components/fleet/TelemetryFreshness.ts`, `VehicleInspectionPanel.tsx`, `FleetControlCentre.tsx`, `apps/admin/src/app/page.tsx`, `tests/fleet-control-centre-experience.test.mjs`).
- **Regression Suite:** 16 test suites executed sequentially (`--test-concurrency=1`) via `node --test`: **111/111 PASS**, 0 FAIL, 0 CANCELLED, 0 SKIPPED, 0 TODO (`28537.522 ms`, exit code `0`).
- **TypeScript & Production Builds:** `npm run build:api`, `npx --workspace=apps/admin tsc --noEmit`, `npx --workspace=apps/web tsc --noEmit`, `npm --workspace=apps/admin run build` (`/` `34.9 kB`, First Load JS `138 kB` — smaller than VEL.12's `36.4 kB` / `140 kB`), and `npm --workspace=apps/web run build` all passed (exit code `0`).
- **Browser & Visual Verification (`tests/screenshots/vel13/`):** 21 screenshots captured across `360`–`1920` px; `scrollWidth <= clientWidth` (`ok: true`) across all 6 viewports, `consoleErrors: []`, and `/fleet-tracking` public demo verified isolated.


---

### VEL.14 — Application Optimization, UI/UX Refinement, Accessibility, SEO & QA

- **Scope:** VEL.14A–VEL.14F (`apps/admin/src/app/page.tsx`, `apps/admin/src/app/layout.tsx`, `apps/admin/src/app/globals.css`, `apps/web/src/app/robots.ts`, `sitemap.ts`, `products/[slug]/page.tsx`, private route `noindex` layouts, `tests/seo-security.test.mjs`, `tests/cross-module-regression.test.mjs`, `docs/design/vel14/index.html`).
- **Repeatability Regression Suite:** 18 test suites executed **twice** cleanly (`--test-concurrency=1`) via `node --test`: **116/116 PASS** (Run 1) and **116/116 PASS** (Run 2, `26190.6817 ms`, exit code `0`).
- **TypeScript & Production Builds:** `npm run build:api`, `npx --workspace=apps/admin tsc --noEmit`, `npx --workspace=apps/web tsc --noEmit`, `npm --workspace=apps/admin run build` (`/` reduced from `34.9 kB` / `138 kB` First Load JS to **`16.7 kB` / `120 kB` First Load JS**), and `npm --workspace=apps/web run build` all passed (exit code `0`).
- **Browser & Visual Verification (`tests/screenshots/vel14/`):** 18 screenshots captured across Public & Admin (`OWNER_ADMIN`, `PLATFORM_ADMIN`, `OFFICE_ADMIN`, `INSTALLER_OWN`), `scrollWidth <= clientWidth` (`ok: true`) across `320`–`1920` px, `consoleErrors: []`.


---

## VEL.15 Final Verification & Repeatability Run (2026-12-04)

- **Environment:** Isolated Test Environment (`http://127.0.0.1:4599/api`, `http://127.0.0.1:3095`, `http://127.0.0.1:3096`)
- **Build & TypeScript:** `build:api` (`0`), `apps/admin tsc` (`0`), `apps/web tsc` (`0`), `apps/admin build` (`0`, `/` `16.8 kB`, First Load JS `120 kB`), `apps/web build` (`0`, `/` `10.2 kB`, First Load JS `129 kB`, 12 static pages).
- **Regression Run 1:** `18` suites, `116/116 PASS`, `0 FAIL`, `0 SKIPPED`, `0 TODO` (`29.10s`).
- **Regression Run 2:** `18` suites, `116/116 PASS`, `0 FAIL`, `0 SKIPPED`, `0 TODO` (`23.01s`).
- **Browser / DOM Checks:** 12 representative captures across `320px`–`1920px` and all 4 staff roles + public visitor; `0` horizontal overflows, `0` runtime errors, `0` 5xx responses.
- **Release Status:** **NO-GO** pending resolution of `DEC-05`, `DEC-06`, `DEC-07`, `DEC-13`, `DEC-15`, `DEC-17`, production secrets, and owner visual sign-off.


---

## VEL.15G–VEL.15I Live UAT & Defect Correction Verification (2026-12-04)

- **UAT Builds & Config Guard:** `API_URL_CONFIG_VERIFY_PASS` (`0` leaked `localhost:4500/api` in `apps/web/.next` and `apps/admin/.next`).
- **Regression Run 1 & 2 (19 Suites):** `118/118 PASS` twice consecutively from clean synthetic seeds (`97.67s`, `65.37s`).
- **UAT Visual Gallery:** `docs/design/vel15-uat/index.html` (`32` captures across `320px`–`1920px`).
- **Release Gate:** Remains **NO-GO** until mandatory blockers and owner visual/functional approvals are resolved.


---

## VEL.15J Final 138-Catalogue UAT & Simultaneous Regression (2026-12-04)

- **Simultaneous Operation:** Verified UAT (`4699`/`3195`/`3196`, `.next-uat`) and Test (`4599`/`3095`/`3096`, `.next-test`) running concurrently (`200 OK` on all 6 endpoints).
- **138-Catalogue UAT Route Check:** `138/138` imported product `/products/{slug}` routes returned `200 OK` with exact product name & price (`0` failures); `0` horizontal overflows across `17` viewports (`320px`–`1920px`).
- **Regression Run 1 & 2 (19 Suites):** `119/119 PASS` twice consecutively (`29.42s`, `26.22s`) including `UAT-01`, `UAT-02`, and `UAT-03`.
