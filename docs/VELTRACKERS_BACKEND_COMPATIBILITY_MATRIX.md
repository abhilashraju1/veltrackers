# VELTRACKERS — Backend & Database Compatibility Matrix

**Document ID:** VEL-DOC-07  
**Phase:** VEL.02 — Master Requirements, Defect Register & Preservation Matrix  
**Baseline Commit:** `c8e2c9214043d4e0e1ff951e21f4845426d46a55` (`master`)  

---

## 1. Architecture & Runtime Baseline

- **Backend:** Hono + `@hono/zod-openapi` (`apps/api/src/worker.ts`, 1,501 lines) running on Cloudflare Workers.
- **Database:** Cloudflare D1 (SQLite) via `env.DB` binding (`apps/api/wrangler.jsonc`).
- **Frontends:** `apps/web` (port 3005) and `apps/admin` (port 3006) via Next.js 15 + `@opennextjs/cloudflare`.

---

## 2. Existing API Contracts & Frontend Dependencies

| Endpoint | Method | Consumers | Auth (Current) | Auth (Proposed) | Compatibility & Security Plan |
|---|---|---|---|---|---|
| `/api/health` | `GET` | `apps/admin` | Public | Public | Retain as-is (`{ status: 'ok', database: 'cloudflare-d1' }`). |
| `/api/auth/login` | `POST` | `apps/admin` | Public | **VEL.05B Applied (Local/Synthetic):** PBKDF2-SHA256 (`100k` iter) + fail-closed `AUTH_SECRET` | `{ token, user }` shape preserved; production user migration & `AUTH_SECRET` secret pending. |
| `/api/products` | `GET` | `apps/web`, `apps/admin` | Public (`includeDraft=true` checks token) | **VEL.05E Applied:** `costPrice` omitted unless admin (`E-01`/`E-02`) | Filter params preserved (`install`, `brand`, `category`, `cert`, `inStock`, `make`, `q`). |
| `/api/products/{slug}` | `GET` | `apps/web` | Public (no `DRAFT` filter!) | **VEL.05E Applied:** `ACTIVE` only (`404` for `DRAFT` unless admin) | `costPrice` omitted unless admin. |
| `/api/products` | `POST` | `apps/admin` | Admin token | `OWNER_ADMIN` / `PLATFORM_ADMIN` / `OFFICE_ADMIN` | Retain payload & response; enforce RBAC and log `admin.email` in `audit_logs`. |
| `/api/products/{id}` | `PUT`, `DELETE` | `apps/admin` | Admin token | `OWNER_ADMIN` / `PLATFORM_ADMIN` (`DELETE` restricted to `OWNER_ADMIN`/`PLATFORM_ADMIN`) | Enforce RBAC; preserve existing seeded/custom IDs. |
| `/api/products/{id}/toggle-stock` | `PATCH` | `apps/admin` | Admin token | Admin roles | Retain contract; use atomic stock update. |
| `/api/availability` | `GET` | `apps/web` (`QuoteOrderModal`) | Public | Public | Retain `{ productId, date, inStock, availableQty, dailyCapacity, fittingMinutes, slotsAvailable, isBookable }`. |
| `/api/bookings` | `POST` | `apps/web` (`QuoteOrderModal`) | Public | **VEL.05E/F Applied:** Server-side `packageId` pricing, atomic stock reservation + rollback, `409` slot conflict | Returns `accessToken` + tokenized `feedbackUrl` + `notification` (`LOGGED_ONLY`). |
| `/api/bookings/{id}` | `GET` | `apps/web` (`/track`) | Public (by ID only) | **VEL.05C/H Applied:** Scoped HMAC customer token OR staff `crm:read` (`401`/`403`) | Installation lookup narrowed to `(customer_name, vehicle_reg, product_name)`; `booking_id` FK pending `DEC-15`. |
| `/api/enquiries` | `POST` | `apps/web` (`QuoteOrderModal`, `/contact`) | Public | **VEL.05E Applied:** Server-side product/package price (`CUSTOM_QUOTE_PENDING` if no `productId`) | Client `sellPrice` ignored. |
| `/api/enquiries/{id}/accept` | `PATCH` | `apps/admin` | Admin token | Admin roles | Retain; record `admin.email` in `audit_logs`. |
| `/api/quotes/{id}` | `GET` | `apps/web` (`/quote/[id]`) | Public (by ID only) | **VEL.05C Applied:** Scoped HMAC customer token OR staff `crm:read` (`401`/`403`) | Requires `?token=` or staff session. |
| `/api/quotations/{id}/accept-reply` | `POST` | `apps/admin` | Admin token | Admin roles | Retain; record `admin.email` in `audit_logs`. |
| `/api/payments/confirm` | `POST` | `apps/web`, `apps/admin` | Public | **VEL.05G Applied:** Staff `crm:write` only + GBP/amount check + idempotent invoice | Live Stripe Checkout activation pending `DEC-05`. |
| `/api/payments/webhook` | `POST` | Stripe | — | **VEL.05G Applied (Synthetic):** HMAC-SHA256 `Stripe-Signature` verification | `STRIPE_WEBHOOK_SECRET` deployment & `DEC-05` pending. |
| `/api/invoices/{id}` | `GET` | `apps/web` (`/invoice/[id]`) | Public (by ID only) | **VEL.05C Applied:** Scoped HMAC customer token OR staff `crm:read` (`401`/`403`) | Requires `?token=` or staff session. |
| `/api/feedback` | `POST` | `apps/web` (`/feedback/[id]`) | Public | **VEL.05H Applied:** `authorizeCustomerOrStaff` (`X-Customer-Token` / staff) | `DEF-U13` rating-gating UI cleanup deferred to VEL.09. |
| `/api/fleet/telemetry` | `GET` | `apps/web` (`demo`), `apps/admin` (`live`) | Public for `demo` & `live` | **VEL.05D Applied:** `demo`: isolated synthetic; `live`: `fleet:read_live` (`401`/`403`) | `demo` no longer reads `trucks` table; `INSTALLER_OWN` denied `live` (`403`). |
| `/api/telemetry/ingest` | `POST` | Hardware GPS trackers | Public (no auth) | **VEL.05D Applied (Synthetic):** `X-Device-Key` bound per IMEI + bounds + replay check | Hardware provisioning (`DEC-13`/`DEC-15`) pending before production rollout. |
| `/api/certificates` | `GET` | `apps/web` | Public | Public | Retain as-is. |
| `/api/crm/overview` | `GET` | `apps/admin` | Admin token | **VEL.05C/F Applied:** Role-filtered (`INSTALLER_OWN` sees assigned jobs); `installers` (`areas`, `skills`, `daily_capacity`) | Aligned with D1 `installers` schema (`DEF-H13`). |
| `/api/installations/{id}/allocate`, `/finish`, `/{id}` | `PATCH` | `apps/admin` | Admin token | **VEL.05C/F/G/H Applied:** Ops/Admin (`finish` & status also `INSTALLER_OWN` for assigned jobs) | `finish` sets `'ISSUED'` unless `quote.status === 'PAID'`, returns `notification` + tokenized `feedbackUrl`. |
| `/api/follow-ups/{id}` | `PATCH` | `apps/admin` | Admin token | Admin roles | Retain; record `admin.email` in `audit_logs`. |

---

## 3. Database Schema & Additive Migration Plan (Requires Owner Approval — `DEC-15`)

Existing migrations `0001_init.sql` through `0004_extra_trackers.sql` remain untouched. All future schema changes in **VEL.05+** must be **additive-only** (`0005_security_and_fk_integrity.sql`):

1. `users`: Add `password_hash TEXT` and `password_salt TEXT` (or migrate `password` column safely after hashing).
2. `installations`: Add `booking_id TEXT` (backfill from existing `bookings` where possible without altering customer/product records).
3. `bookings` / `quotations` / `invoices`: Add `access_token TEXT` for secure customer lookup; add unique index on `invoices(quote_id)` (or `idempotency_key`) to prevent duplicate invoices.
4. `installers`: Align columns (`areas`, `skills`, `daily_capacity`) with optional `email TEXT`, `phone TEXT`, `active INTEGER DEFAULT 1`.
5. `email_logs`: Add `delivery_status TEXT DEFAULT 'LOGGED'` and `provider_id TEXT` for real email provider tracking.
6. **Cloudflare D1 Compatibility:** All SQL must remain standard SQLite/D1 compatible (no `ALTER TABLE ... DROP COLUMN` unless D1-verified, no multi-statement race conditions—use atomic `UPDATE ... WHERE` and `db.batch()`).
