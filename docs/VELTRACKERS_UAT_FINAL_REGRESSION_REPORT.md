# VELTRACKERS UAT Final Regression Report (VEL.15H)

**Date:** 2026-12-04  
**Environment:** Isolated Test Environment (`http://127.0.0.1:4599/api`, `http://127.0.0.1:3095`, `http://127.0.0.1:3096`)  
**Safety Guards:** `node tests/isolation-guard.mjs` (`ISOLATION_GUARD_PASS`) + `node tests/isolation-guard.mjs --uat` (`UAT_ISOLATION_GUARD_PASS`) + `node scripts/verify-api-url-config.mjs http://127.0.0.1:4599/api` (`API_URL_CONFIG_VERIFY_PASS`, `0` leaked `localhost:4500/api`)

## 1. Final TypeScript & Production Builds
- `npm run build:api` -> `0`
- `npx --workspace=apps/admin tsc --noEmit` -> `0`
- `npx --workspace=apps/web tsc --noEmit` -> `0`
- `npm --workspace=apps/admin run build` -> `0` (`/` `16.9 kB`, First Load JS `120 kB`)
- `npm --workspace=apps/web run build` -> `0` (`/` `10.2 kB`, First Load JS `129 kB`, 12 static pages)

## 2. Repeatability Regression Runs (`node --test --test-concurrency=1 tests/*.test.mjs`)
Retained all 116 prior tests across 18 suites + added `tests/uat-regression.test.mjs` (`UAT-01`, `UAT-02`):
- **Run 1 (clean synthetic seed):** `19` suites, `118/118 PASS`, `0 FAIL`, `0 SKIPPED`, `0 TODO`, `0 CANCELLED`, `duration_ms: 97666.9808` (`97.67s`), Exit `0`
- **Run 2 (clean synthetic seed):** `19` suites, `118/118 PASS`, `0 FAIL`, `0 SKIPPED`, `0 TODO`, `0 CANCELLED`, `duration_ms: 65374.5119` (`65.37s`), Exit `0`
