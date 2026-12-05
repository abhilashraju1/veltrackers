# VELTRACKERS — Isolated Testing Environment Plan

**Document ID:** VEL-DOC-14  
**Phase:** VEL.03 — Premium Design System & Original Veltrackers Visual Identity  
**Status:** Proposed Plan — **Requires Separate Owner Approval Before Provisioning**  

> **Why This Plan Is Needed:** During VEL.02, authenticated browser testing was blocked because `POST /api/auth/login` writes to `audit_logs` in the existing local D1 database (`apps/api/.wrangler`). No test database may touch or risk the existing 138-product local/remote D1 records.

---

## 1. Isolation Architecture

| Layer | Production / Existing Local | Isolated Synthetic Test Environment (Proposed) |
|---|---|---|
| **D1 Storage Directory** | `apps/api/.wrangler/state` | Separate `--persist-to .wrangler-test/state` (gitignored, never touches `.wrangler/state`) |
| **Database Name / Data** | Existing `veltrackers-db` (138 products + real records) | Synthetic test DB seeded with schema + synthetic products/customers |
| **Staff Accounts** | Existing `users` rows | Synthetic test-only accounts (e.g., `test-owner@example.test`, `test-installer@example.test`) |
| **Ports** | API `4500`, Web `3005`, Admin `3006` | Isolated test ports: API `4599`, Web `3095`, Admin `3096` |
| **API URL Guard** | `NEXT_PUBLIC_API_URL` | Explicitly bound to `http://localhost:4599/api` during test runs; fail-fast guard if pointing to `workers.dev` or `veltrackers.co.uk` |

---

## 2. Safe Browser & Automated Regression Testing Plan

1. **Provision (Only After Approval):** Start Wrangler API on port `4599` with `--persist-to apps/api/.wrangler-test/state`, apply migrations + synthetic test seed ONLY to `.wrangler-test`.
2. **Browser & Screenshot Verification:** Run Playwright/Chrome across `360px`, `390px`, `768px`, `1024px`, `1440px`, `1920px` covering Homepage, Mega-Menu, `/products`, `/products/[slug]`, Booking Wizard, `/track`, Staff Login, Admin Dashboard, CRM, Inventory, Installations, and Fleet Map.
3. **Automated Regression Suite (VEL.05 & VEL.15):**
   - **Vitest API Suite:** Test auth, RBAC, `costPrice` omission, `DRAFT` slug guard, atomic stock (`409`), slot conflicts (`409`), server-side pricing, `mode=live` `401`, `/telemetry/ingest` `401`, and idempotent invoices.
   - **Playwright + axe-core E2E:** Verify zero WCAG 2.2 AA critical violations and zero unintended horizontal overflow.
4. **Product Preservation Check:** Run the VEL.02 SHA-256 checksum script against the untouched `apps/api/.wrangler` database before and after every test run to prove `100%` isolation.
5. **Cleanup:** Tear down test servers and delete `.wrangler-test/` after test completion; verify `git status` is clean.
