# VELTRACKERS — Authentication & Session Security Specification

**Document ID:** VEL-DOC-23  
**Phase:** VEL.05B — Authentication, Password Security & Session Protection  
**Baseline Commit:** `c8e2c9214043d4e0e1ff951e21f4845426d46a55`  

---

## 1. Password Hashing Mechanism (`apps/api/src/auth.ts`)

- **Algorithm:** PBKDF2-HMAC-SHA256 via Cloudflare Workers Web Crypto API (`crypto.subtle.deriveBits`)
- **Iterations:** `100,000` (Cloudflare Workers Web Crypto maximum supported PBKDF2 iteration count)
- **Salt:** `16` bytes (`128` bits) generated per-password via `crypto.getRandomValues`
- **Derived Key Length:** `256` bits (`32` bytes)
- **Storage Format:** `pbkdf2_sha256$<iterations>$<hex_salt>$<hex_hash>`
- **Verification:** Constant-time byte-level XOR comparison (`constantTimeEqual`). Malformed hashes, invalid iteration counts, and plaintext strings return `false` with zero plaintext fallback.
- **Timing & Enumeration Mitigation:** Unknown email lookups run `verifyPasswordConstantTimeFallback()` against a dummy 100k-iteration PBKDF2 hash and return uniform `401 { message: 'Invalid email or password' }`.

---

## 2. Fail-Closed Signing Secret (`AUTH_SECRET`)

- Removed `DEFAULT_AUTH_SECRET` from `apps/api/src/worker.ts`.
- `requireAuthSecret(c.env.AUTH_SECRET)` rejects missing, empty, or `< 16`-character secrets by throwing `AuthConfigError`.
- `POST /api/auth/login` returns `500 { message: 'Authentication service is not configured' }` when `AUTH_SECRET` is missing/invalid; `verifyAdminToken()` returns `null`.
- Production secret provisioning (to be executed by Owner at deployment): `npx wrangler secret put AUTH_SECRET`.

---

## 3. Session & Token Integrity

- **Signed Payload:** `{ id, email, role, iat, exp }` signed with HMAC-SHA256 (`7`-day TTL).
- **Validation:** `verifyAdminToken` enforces `Bearer <payload>.<sig>`, HMAC signature verification, non-empty string `id`/`email`/`role`, finite `iat`/`exp`, `iat <= now + 60s`, and `now <= exp`.
- **Admin UI (`apps/admin`):** Removed default credential hint (`admin@onine.in / password`), added `401` expired-session auto-logout with clear re-authentication prompt, and separated `401` / `500` / network error messages.
- **Future Hardening Note:** `sessionStorage` (`vlt_token`) remains in place for `apps/admin` SPA compatibility; migrating to `HttpOnly; Secure; SameSite=Strict` cookies + server-side token revocation is documented for future hardening.

---

## 4. Authentication Hardening Follow-Up (VEL.05C Review)

- **OWASP vs. Cloudflare Workers PBKDF2 Limit:** OWASP recommends `600,000` PBKDF2-SHA256 iterations, whereas Cloudflare Workers `workerd` caps `crypto.subtle.deriveBits` PBKDF2 at `100,000` iterations (`cloudflare/workerd#1346`). Future migration to Argon2id (via WASM or Workers-supported binding) is recommended when feasible.
- **Login Rate Limiting:** Per-IP / per-email rate limiting on `POST /api/auth/login` (e.g., Cloudflare Rate Limiting binding) remains pending.
- **Token Lifetime, Revocation & Storage:** `sessionStorage` (`vlt_token`) remains vulnerable to XSS; migrating to `HttpOnly; Secure; SameSite=Strict` cookies, shorter session TTL + refresh tokens, and MFA for `OWNER_ADMIN` / `PLATFORM_ADMIN` are recorded as pending hardening items.
