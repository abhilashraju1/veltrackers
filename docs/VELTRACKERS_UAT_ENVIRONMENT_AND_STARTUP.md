# VELTRACKERS UAT Environment & Startup Guide (VEL.15G.1)

**Date:** 2026-12-04  
**Isolation Mode:** Strict physical & network separation from business D1 (`apps/api/.wrangler/state`) and automated test persistence (`apps/api/.wrangler-test/state`).

## 1. Environment Separation Matrix

| Environment | API URL | Web URL | Admin URL | Persistence Path | Wrangler Config |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Test (Automated)** | `http://127.0.0.1:4599/api` | `http://127.0.0.1:3095` | `http://127.0.0.1:3096` | `apps/api/.wrangler-test/state` | `apps/api/wrangler.test.jsonc` |
| **UAT (Manual / Browser)** | `http://127.0.0.1:4699/api` | `http://127.0.0.1:3195` | `http://127.0.0.1:3196` | `apps/api/.wrangler-uat/state` | `apps/api/wrangler.uat.jsonc` |
| **Business Local D1 (Preserved)** | Untouched | Untouched | Untouched | `apps/api/.wrangler/state` | Untouched |

## 2. Build-Time & Isolation Verification

- `node tests/isolation-guard.mjs --uat` verifies UAT persistence does not overlap business or test paths and has no symlinks/junctions.
- `VELTRACKERS_ISOLATED_MODE=uat` / `test` fails closed in `apps/web/src/lib/api.ts` and `apps/admin/src/lib/api.ts` if `NEXT_PUBLIC_API_URL` is unset or points to `:4500`.
- `node scripts/verify-api-url-config.mjs <expected-url>` scans `.next/server` & `.next/static/chunks` and guarantees `0` leaked `localhost:4500/api` strings.

## 3. Repeatable Windows Startup / Reset / Shutdown Commands

- **Start UAT (no automatic DB wipe):** `powershell -ExecutionPolicy Bypass -File scripts/uat-start.ps1`
- **Stop UAT:** `powershell -ExecutionPolicy Bypass -File scripts/uat-stop.ps1`
- **Manual Synthetic Reset (only when desired):** `powershell -ExecutionPolicy Bypass -File scripts/uat-reset.ps1`
- **Open Visual Gallery:** `Start-Process docs\design\vel15-uat\index.html`
