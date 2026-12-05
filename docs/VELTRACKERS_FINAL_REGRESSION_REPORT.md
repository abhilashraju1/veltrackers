# VELTRACKERS Final Regression Report (VEL.15)

**Date:** 2026-12-04  
**Environment:** Isolated Test Environment (`http://127.0.0.1:4599/api`, `http://127.0.0.1:3095`, `http://127.0.0.1:3096`, `apps/api/.wrangler-test/state`, `apps/api/wrangler.test.jsonc`)  
**Safety Guard:** `node tests/isolation-guard.mjs` -> `ISOLATION_GUARD_PASS`

## 1. Build & TypeScript Verification

| Workspace / Command | Result | Key Metrics |
| :--- | :--- | :--- |
| `npm run build:api` | PASS (`0`) | Clean TypeScript compile |
| `npx --workspace=apps/admin tsc --noEmit` | PASS (`0`) | Zero TypeScript errors |
| `npx --workspace=apps/web tsc --noEmit` | PASS (`0`) | Zero TypeScript errors |
| `npm --workspace=apps/admin run build` | PASS (`0`) | `/` `16.8 kB`, First Load JS `120 kB` |
| `npm --workspace=apps/web run build` | PASS (`0`) | `/` `10.2 kB`, First Load JS `129 kB`, 12 static pages generated |

## 2. Repeatability Regression Runs (`node --test --test-concurrency=1 tests/*.test.mjs`)

Both runs executed sequentially from a clean synthetic seed (`tests/fixtures/0002_synthetic_seed.sql`, `24` SQL commands):

- **Run 1:** `18` suites, `116/116 PASS`, `0 FAIL`, `0 SKIPPED`, `0 TODO`, `duration_ms: 29101.0914` (`29.10s`)
- **Run 2:** `18` suites, `116/116 PASS`, `0 FAIL`, `0 SKIPPED`, `0 TODO`, `duration_ms: 23013.325` (`23.01s`)

Note: Before rebuilding with `NEXT_PUBLIC_API_URL=http://127.0.0.1:4599/api`, an initial run failed 2 SSR product-detail tests (`VEL07-03`, `SEO-03`) because `apps/web` had been built without `NEXT_PUBLIC_API_URL` set (defaulting to `localhost:4500/api`). Rebuilding `apps/admin` and `apps/web` with `NEXT_PUBLIC_API_URL=http://127.0.0.1:4599/api` resolved both immediately, after which Run 1 and Run 2 passed `116/116` cleanly.
