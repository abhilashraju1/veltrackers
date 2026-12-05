# VELTRACKERS Deployment & Rollback Plan (VEL.15)

**Date:** 2026-12-04  
**Target Stack:** Cloudflare Workers (`apps/api`), Cloudflare D1 (`veltrackers-db`), Cloudflare Pages / OpenNext or Next.js Hosting (`apps/web`, `apps/admin`).

## 1. Pre-Deployment Checklist (All Mandatory)

- [ ] Owner sign-off on `DEC-17` (untrack `apps/api/data/*.db*`), `DEC-15` (D1 migration + PBKDF2 staff passwords), `DEC-05` (Stripe), `DEC-06` (Domain/CORS), `DEC-07` (Email/SMS), `DEC-13` (GPS telemetry), and `VEL.06–VEL.15` visual approvals.
- [ ] Export remote D1 backup (`wrangler d1 export veltrackers-db --remote`).
- [ ] Provision production Cloudflare Secrets (`AUTH_SECRET`, `STRIPE_WEBHOOK_SECRET`, `DEVICE_CREDENTIALS_JSON`) and `ALLOWED_ORIGINS`.

## 2. Deployment Order

1. **D1 Migration:** Apply `apps/api/migrations/` to `veltrackers-db --remote` and verify `138` products + 5 catalogue checksums.
2. **API Worker (`apps/api`):** `npx --workspace=apps/api wrangler deploy` -> verify `GET /api/health` returns `200` and `/api/crm/overview` returns `401` unauthenticated.
3. **Web Storefront (`apps/web`):** Build with `NEXT_PUBLIC_API_URL=https://api.<domain>/api` and `NEXT_PUBLIC_SITE_URL=https://<domain>`, deploy, and verify `/`, `/products`, `/robots.txt`, `/sitemap.xml`.
4. **Admin Portal (`apps/admin`):** Build with `NEXT_PUBLIC_API_URL=https://api.<domain>/api`, deploy, and verify staff login with rotated PBKDF2 credentials.

## 3. Rollback Procedure

- **API Worker:** `npx --workspace=apps/api wrangler rollback` to previous deployment version.
- **Web / Admin:** Re-promote previous Cloudflare Pages / hosting deployment alias.
- **D1 Database:** Restore pre-deployment `wrangler d1 export` SQL backup if schema or data integrity issues occur.
