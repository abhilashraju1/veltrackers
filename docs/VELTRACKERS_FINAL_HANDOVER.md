# VELTRACKERS Final Handover (VEL.15)

**Date:** 2026-12-04  
**Repository:** `D:\Abhilash\Onine\Veltrackers` (Branch `master`, HEAD `c8e2c9214043d4e0e1ff951e21f4845426d46a55`, uncommitted VEL.05–VEL.15 work preserved cleanly).

## 1. Key Workspaces & Entrypoints

- `apps/api`: Cloudflare Worker + Hono OpenAPI backend (`src/worker.ts`, `src/auth.ts`, `src/authz.ts`, `src/pricing.ts`, `src/fleet-device-auth.ts`).
- `apps/web`: Next.js 15 App Router public storefront, booking flow, customer portals (`/track`, `/quote/[id]`, `/invoice/[id]`, `/feedback/[id]`), and fleet demo (`/fleet-tracking`).
- `apps/admin`: Next.js 15 App Router internal Admin, CRM, Inventory, Installations, Installer Mobile Workspace, and Fleet Control Centre (modularized with `next/dynamic`).
- `tests/`: `18` automated Node `--test` suites (`116` tests) + `tests/isolation-guard.mjs` + `tests/fixtures/0002_synthetic_seed.sql`.

## 2. How to Run Isolated Verification Locally

1. Check isolation guard: `node tests/isolation-guard.mjs`
2. Build with isolated API URL:
   - `npm run build:api`
   - `$env:NEXT_PUBLIC_API_URL='http://127.0.0.1:4599/api'; npm --workspace=apps/admin run build; npm --workspace=apps/web run build`
3. Start isolated servers (`4599`, `3095`, `3096`), seed synthetic fixtures, and run:
   `node --test --test-concurrency=1 tests/*.test.mjs`

## 3. Immediate Next Steps for Owner

1. Review visual galleries ([VEL.15](design/vel15/index.html) and [VEL.14](design/vel14/index.html)).
2. Resolve blockers in `docs/VELTRACKERS_FINAL_OWNER_DECISION_REGISTER.md` (`DEC-05`, `DEC-06`, `DEC-07`, `DEC-13`, `DEC-15`, `DEC-17`).
3. Authorize Git cleanup (`VELTRACKERS_GIT_SECURITY_AND_CHECKPOINT_PLAN.md`) and D1 backup/migration (`VELTRACKERS_DATABASE_MIGRATION_AND_RECOVERY_PLAN.md`) before deploying.
