# VELTRACKERS Owner Manual Testing & UAT Guide (VEL.15I)

**Date:** 2026-12-04  
**Important:** All UAT operations run strictly against the isolated UAT database (`apps/api/.wrangler-uat/state`) using `.next-uat` build artifacts. It contains the authorized read-only import of your **138 business products** (with UAT `reserved_qty` independently initialized to `0`) plus pure synthetic staff, customer, booking, and fleet records. Your original business DB and 661 product images are untouched.

## 1. Launch, Review & Stop Commands (Windows PowerShell)

1. **Start UAT (does NOT wipe your UAT edits):**
   ```powershell
   powershell -ExecutionPolicy Bypass -File scripts/uat-start.ps1
   ```
2. **Open Application URLs:**
   - **Public Storefront:** `http://127.0.0.1:3195`
   - **Admin / CRM / Installer Workspace:** `http://127.0.0.1:3196`
   - **Visual UAT Screenshot Gallery:**
     ```powershell
     Start-Process docs\design\vel15-uat\index.html
     ```
3. **Reset UAT to Clean Synthetic Fixtures (optional, manual only):**
   ```powershell
   powershell -ExecutionPolicy Bypass -File scripts/uat-reset.ps1
   ```
4. **Stop UAT:**
   ```powershell
   powershell -ExecutionPolicy Bypass -File scripts/uat-stop.ps1
   ```

## 2. Protected Temporary Synthetic Staff Accounts (UAT Only — Non-Prod)

Use the synthetic `.example.test` accounts seeded in `tests/fixtures/0002_synthetic_seed.sql` (configured via local test fixtures; never use real staff credentials in UAT):
- **Owner Admin:** `test-owner@example.test` (see local `tests/auth-security.test.mjs` / `tests/admin-crm-experience.test.mjs` for synthetic password)
- **Platform Admin:** `test-platform@example.test`
- **Office Admin:** `test-office@example.test`
- **Installer A:** `test-installer@example.test`
- **Installer B:** `test-installer2@example.test`

## 3. Recommended Owner Walkthrough

1. Browse `/`, `/products`, `/vehicles/luxury-suv`, `/products/test-fitted-s5-tracker`, and `/fleet-tracking` on desktop and mobile widths (`320px`–`1440px`).
2. Submit a synthetic fitted booking on `/products/test-fitted-s5-tracker` and copy the generated Booking Reference + Customer Access Token to test `/track`.
3. Sign in at `http://127.0.0.1:3196` as Owner Admin to inspect Dashboard KPIs, Bookings, Inventory, Installations (allocate Installer A), and Fleet Control Centre.
4. Sign in on mobile width (`375px`) as Installer A (`test-installer@example.test`) to view `TEST-JOB-01` and test Start/Complete actions.
5. Complete physical-device checks (iPhone Safari, Android Chrome, Tablet, Firefox) before granting final sign-off.
