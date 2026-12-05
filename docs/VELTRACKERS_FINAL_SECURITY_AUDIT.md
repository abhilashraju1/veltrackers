# VELTRACKERS Final Security Audit (VEL.15)

**Date:** 2026-12-04  
**Scope:** Application security posture, auth/authz controls, data protection, and remaining production release blockers.

## 1. Remediated Controls (Verified in VEL.05–VEL.15)

1. **Staff Authentication (`apps/api/src/auth.ts`, `authz.ts`):**
   - PBKDF2-SHA256 (`100,000` iterations) password verification with constant-time fallback; legacy plaintext records fail closed (`test-legacy@example.test` rejected).
   - HMAC-SHA256 signed JWTs (`AUTH_SECRET` required; missing secret throws `AuthConfigError` and fails closed with 500/401).
   - Zero hardcoded credentials or test passwords in `apps/web` or `apps/admin` UI components (`VEL10-01` verified).
2. **Role-Based Access Control (`authz.ts`):**
   - Strictly enforces `OWNER_ADMIN`, `PLATFORM_ADMIN`, `OFFICE_ADMIN`, `INSTALLER_OWN`; unknown roles fail closed (`403`).
   - `INSTALLER_OWN` scoped strictly to own assigned installations (`canAccessInstallation`), denied `costPrice`, CRM financials, inventory writes, and admin fleet controls.
3. **Customer Record Isolation & Token Hygiene:**
   - `/api/bookings/{id}`, `/api/quotes/{id}`, `/api/invoices/{id}`, and `/api/feedback/{id}` require signed customer access tokens or authorized staff roles.
   - `Cache-Control: no-store` enforced on `/api/crm/*`, `/api/auth/*`, and sensitive customer record endpoints.
   - Global API response headers added in `apps/api/src/worker.ts` (`X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`).
   - Customer portal token moved from URL query params into `sessionStorage` with `history.replaceState` URL scrubbing.
4. **Business Integrity & Server-Side Pricing:**
   - Authoritative server-side pricing (`resolveAuthoritativeProductPrice`), package cross-product checks (`E-04`), negative/zero quantity rejection (`E-05`), `DRAFT` product isolation (`E-03`), `costPrice` stripping (`E-01`/`E-02`), and atomic stock/slot reservation guards (`409`).
5. **Fleet Device Security:**
   - Device telemetry ingest requires `X-Device-Key` / configured credentials (`DEVICE_CREDENTIALS_JSON`), rejects future timestamps and out-of-order replays, and masks IMEIs for non-privileged views.

## 2. Unresolved Security & Release Blockers (Mandatory Before Production)

| ID | Severity | Finding | Current State | Required Action |
| :--- | :--- | :--- | :--- | :--- |
| **DEF-C09 / DEC-17** | **CRITICAL** | Local SQLite DB files tracked in Git (`apps/api/data/VELTRACKERS.db`, `veltrix.db`, `veltrix.db-shm`, `veltrix.db-wal`) | Verified present via `git ls-files apps/api/data`; untouched per safety constraints | Owner must authorize untracking/history cleanup and add `*.db`/`*.sqlite*` to `.gitignore` before pushing |
| **DEF-H10 / DEC-15** | **HIGH** | Schema migrations & live staff password migration (`PBKDF2`) not yet applied to live local/remote D1 | Preserved untouched (`138` products intact) | Owner-approved maintenance window + backup + migration execution |
| **SEC-PROD-01** | **HIGH** | Production Cloudflare secrets (`AUTH_SECRET`, `STRIPE_WEBHOOK_SECRET`, `DEVICE_CREDENTIALS_JSON`, `ALLOWED_ORIGINS`) not provisioned for live deploy | Test-only values exist in `wrangler.test.jsonc` | Generate cryptographically strong production secrets via `wrangler secret put` |
| **SEC-DEV-01** | **MEDIUM** | Local untracked `.dev.vars` / `.env*` hygiene must be confirmed excluded before any remote push | `.dev.vars` is in `.gitignore`; `.env*` should also be explicitly ignored | Update `.gitignore` with owner authorization |
