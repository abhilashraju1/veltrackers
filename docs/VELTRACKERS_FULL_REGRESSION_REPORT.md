# VELTRACKERS — VEL.05I Full Regression Report

**Document ID:** VEL-DOC-22  
**Phase:** VEL.05I — Complete Security & Regression Verification  
**Node Runner:** `node --test` (Node.js built-in test runner)  
**Target API:** `http://127.0.0.1:4599/api` (isolated Test API via `apps/api/wrangler.test.jsonc`)

---

## 1. Combined 8-Suite Execution Summary

Executed in a single combined run against freshly seeded `veltrackers-test-db`:

```powershell
node --test tests/api-baseline.test.mjs tests/auth-security.test.mjs tests/authorization-security.test.mjs tests/fleet-security.test.mjs tests/product-pricing-security.test.mjs tests/booking-stock-security.test.mjs tests/payment-invoice-security.test.mjs tests/business-integrity.test.mjs
```

- **Total Tests:** `84`
- **Passed:** `84`
- **Failed:** `0`
- **Cancelled:** `0`
- **Skipped:** `0`
- **TODO:** `0`
- **Duration:** `7920.11 ms` (`exit code 0`)

---

## 2. Suite Breakdown

| Suite | Scope | Result |
|---|---|---|
| `tests/api-baseline.test.mjs` | Public catalogue, filters (`4` active synthetic products, `3` `install=without`, `1` `install=with`), health, CRM auth, availability, booking/quote/invoice auth, `mode=demo`/`mode=live`, `costPrice` strip, `DRAFT` `404` | `14/14 PASS` |
| `tests/auth-security.test.mjs` | PBKDF2-SHA256 hashing/salting, uniform `401` errors, fail-closed `AUTH_SECRET`, JWT expiry/tamper rejection, no plaintext login fallback | `20/20 PASS` |
| `tests/authorization-security.test.mjs` | RBAC matrix (`OWNER_ADMIN`, `OFFICE_ADMIN`, `INSTALLER_OWN`), DB role re-check, job assignment scoping, HMAC `customer_access` token isolation | `16/16 PASS` |
| `tests/fleet-security.test.mjs` | `mode=demo` isolation, `mode=live` `401`/`403`, `X-Device-Key` per-IMEI auth, coordinate/speed/fuel bounds, replay rejection | `13/13 PASS` |
| `tests/product-pricing-security.test.mjs` | `costPrice` admin-only, `DRAFT` `404` on slug/availability/search, server-side package validation, `/enquiries` price tamper resistance | `8/8 PASS` |
| `tests/booking-stock-security.test.mjs` | Concurrent `1`-unit atomic stock reservation (`200` + `409`), slot conflict (`409`), rollback on failure, self-install slot bypass, `installers` schema fields | `5/5 PASS` |
| `tests/payment-invoice-security.test.mjs` | Staff-only `payments/confirm`, GBP/amount validation, idempotent invoice creation, signed `payments/webhook`, unpaid `finish` -> `ISSUED` | `6/6 PASS` |
| `tests/business-integrity.test.mjs` | Same-name customer installation isolation (`DEF-H10`), tokenized feedback ownership (`POST /api/feedback`) | `2/2 PASS` |

---

## 3. TypeScript & Build Verification

- `npm run build:api` (`apps/api`: `tsc --noEmit`): **PASS** (`exit code 0`)
- `npx --workspace=apps/admin tsc --noEmit`: **PASS** (`exit code 0`)
- `npx --workspace=apps/web tsc --noEmit`: **PASS** (`exit code 0`)
