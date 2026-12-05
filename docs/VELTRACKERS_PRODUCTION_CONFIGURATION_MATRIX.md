# VELTRACKERS Production Configuration Matrix (VEL.15)

**Date:** 2026-12-04  
**Note:** No live secrets are stored in Git. All sensitive values must be provisioned via Cloudflare Workers Secrets or encrypted CI environment variables.

## 1. API Worker (`apps/api`) Bindings & Secrets

| Variable / Binding | Type | Required | Isolated Test Value (`wrangler.test.jsonc`) | Production Requirement |
| :--- | :--- | :--- | :--- | :--- |
| `DB` | D1 Binding | Yes | `veltrackers-test-db` (`00000000-...test`) | Production D1 `veltrackers-db` |
| `AUTH_SECRET` | Secret | Yes | Synthetic test string (non-prod) | 32+ byte CSPRNG secret (`wrangler secret put AUTH_SECRET`) |
| `STRIPE_WEBHOOK_SECRET` | Secret | When Stripe live | Synthetic `whsec_test_...` | Live Stripe webhook endpoint secret (`DEC-05`) |
| `DEVICE_CREDENTIALS_JSON` | Secret | When GPS live | Synthetic device map | Production hardware IMEI -> secret key map (`DEC-13`) |
| `ALLOWED_ORIGINS` | Env Var | Yes | `*` (isolated localhost) | Exact production Web + Admin origins (e.g. `https://veltrackers.co.uk,https://admin.veltrackers.co.uk`) (`DEC-06`) |

## 2. Web Storefront (`apps/web`) & Admin Portal (`apps/admin`)

| Variable | App | Isolated Test Value | Production Requirement |
| :--- | :--- | :--- | :--- |
| `NEXT_PUBLIC_API_URL` | `apps/web`, `apps/admin` | `http://127.0.0.1:4599/api` | `https://api.<production-domain>/api` (must be set at **build time** before `next build`) |
| `NEXT_PUBLIC_SITE_URL` | `apps/web` | `http://127.0.0.1:3095` | `https://<production-domain>` (for canonical URLs, `sitemap.xml`, `robots.txt`) |
