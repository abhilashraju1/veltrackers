# VELTRACKERS UAT Security & Data Integrity Report (VEL.15G.9)

**Date:** 2026-12-04

- **Authentication & Role Isolation:** All 5 synthetic UAT staff accounts (`OWNER_ADMIN`, `PLATFORM_ADMIN`, `OFFICE_ADMIN`, `INSTALLER_OWN` A & B) verified via `/api/auth/login`. Cross-installer `PATCH /api/installations/{id}` rejected with `403`. Invalid customer token on `/track` rejected cleanly (`22-customer-track-unauth-1440.png`).
- **Configuration Isolation:** `node tests/isolation-guard.mjs` & `--uat` passed; `0` requests to `:4500` observed in browser network logs.
- **Concurrency:** Genuine concurrent same-slot booking (`3` parallel requests) returned `[200, 409, 409]`.
- **Accessibility & Performance:** Target WCAG 2.2 AA semantics, explicit labels, skip links, focus styles, and zero horizontal overflow (`scrollWidth <= clientWidth`) verified across `320px`–`1920px`. Formal Lighthouse / axe-core / WCAG certification remains unexecuted (no unauthorized dependency installation).
- **Mandatory Business Data Preservation:** `138` products (`138` active, `0` draft, `1637` qty on hand, `3` reserved), `661` images, and local D1 SQLite/WAL/SHM SHA-256 checksums verified untouched.
