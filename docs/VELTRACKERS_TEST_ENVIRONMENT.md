# VELTRACKERS — Isolated Test Environment Specification

**Document ID:** VEL-DOC-18  
**Phase:** VEL.05A — Isolated Testing Environment & Application Regression Foundation  
**Baseline Commit:** `c8e2c9214043d4e0e1ff951e21f4845426d46a55`  

---

## 1. Isolation Architecture

| Component | Existing App (Untouched) | Isolated Test Environment (VEL.05A) |
|---|---|---|
| **API URL** | `http://localhost:4500/api` | `http://127.0.0.1:4599/api` |
| **Web URL** | `http://localhost:3005` | `http://127.0.0.1:3095` |
| **Admin URL** | `http://localhost:3006` | `http://127.0.0.1:3096` |
| **Wrangler Config** | `apps/api/wrangler.jsonc` | `apps/api/wrangler.test.jsonc` |
| **Logical D1 Identity** | `veltrackers-db` | `veltrackers-test-db` (`database_id: 00000000-0000-0000-0000-00000000test`) |
| **D1 Persistence Path** | `apps/api/.wrangler/state` | `apps/api/.wrangler-test/state` (gitignored) |
| **Test Auth Secret** | Production/default secret | `veltrackers-isolated-test-secret-only-not-prod` |

---

## 2. Isolation Guard & Safe Startup Commands

`tests/isolation-guard.mjs` verifies before every test run:
1. `TEST_API_URL` targets `127.0.0.1` or `localhost` and never ports `4500`, `3005`, or `3006`.
2. `apps/api/.wrangler-test/state` is distinct from `.wrangler`, `.wrangler/state`, `VELTRACKERS.db`, and `veltrix.db`, and is not a symlink or junction.
3. `apps/api/wrangler.test.jsonc` binds only `veltrackers-test-db` (`00000000-0000-0000-0000-00000000test`).

**Commands:**
```powershell
# 1. Verify isolation guard
node tests/isolation-guard.mjs

# 2. Seed synthetic schema & fixtures into isolated D1
npx --workspace=apps/api wrangler d1 execute veltrackers-test-db --config wrangler.test.jsonc --local --persist-to .wrangler-test/state --file ../../tests/fixtures/0001_test_schema.sql
npx --workspace=apps/api wrangler d1 execute veltrackers-test-db --config wrangler.test.jsonc --local --persist-to .wrangler-test/state --file ../../tests/fixtures/0002_synthetic_seed.sql

# 3. Start isolated Test API (127.0.0.1:4599) and run baseline tests
npx --workspace=apps/api wrangler dev --config wrangler.test.jsonc --local --persist-to .wrangler-test/state --ip 127.0.0.1 --port 4599
node --test tests/api-baseline.test.mjs
```

---

## 3. Proposed Dependency Plan (Awaiting Owner Approval)

Currently `vitest`, `playwright`, and `axe-core` are **not installed** in `node_modules`. Baseline API tests use Node `v22.23.5`'s built-in `node:test` runner, and baseline screenshots use headless Google Chrome. For VEL.05B–VEL.15 automated E2E and a11y testing, Owner approval is requested to add as root `devDependencies`:
- `vitest` (API & unit test runner)
- `@playwright/test` (cross-viewport E2E browser testing with exact `setViewportSize`)
- `@axe-core/playwright` (automated WCAG 2.2 AA audits)
