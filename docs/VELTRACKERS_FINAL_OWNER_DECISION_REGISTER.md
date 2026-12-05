# VELTRACKERS Final Owner Decision Register (VEL.15)

**Date:** 2026-12-04  
**Purpose:** Consolidated register of all pending owner decisions required before production launch (`GO`).

| Decision ID | Topic | Current State | Impact / Blocker Status | Owner Action Required |
| :--- | :--- | :--- | :--- | :--- |
| **DEC-04** | DVLA Vehicle Lookup Integration | Pending integration; clean manual fallback active | Non-blocking for MVP if manual selection accepted, or configure DVLA API key | Decide whether to launch with manual category selector or provision DVLA VES API key |
| **DEC-05** | Live Stripe Payment Processing | Not live; manual/webhook confirmation tested synthetically | **RELEASE BLOCKER** for automated online card checkout | Provide live Stripe keys + webhook signing secret & approve checkout go-live |
| **DEC-06** | Production Domain, SSL & CORS (`ALLOWED_ORIGINS`) | Local/synthetic URLs only; production DNS/CORS not finalized | **RELEASE BLOCKER** | Confirm final Web/Admin/API domains and strict `ALLOWED_ORIGINS` list |
| **DEC-07** | Transactional Email & SMS Providers | Notifications logged as `LOGGED_ONLY` in D1 | **RELEASE BLOCKER** for automated customer/staff emails & SMS | Select provider (e.g., Resend / Twilio) and supply API credentials |
| **DEC-09** | Product Comparison Matrix Policy | Isolated preview only; public comparison unactivated | Optional UX policy decision | Approve comparison feature activation or keep hidden |
| **DEC-13** | Live GPS Hardware & Telemetry Stream | Device ingest endpoint secured; no live vendor feed connected | **RELEASE BLOCKER** for live customer/fleet GPS monitoring | Confirm hardware vendor protocol & provision `DEVICE_CREDENTIALS_JSON` |
| **DEC-15** | Business D1 Migration & Staff Password Migration (`DEF-H10`) | Untouched by constraint (`138` products preserved) | **RELEASE BLOCKER** | Authorize maintenance window, D1 backup, schema migration & PBKDF2 password reset |
| **DEC-17** | Tracked DB Files in Git (`DEF-C09`) | 4 DB files in `apps/api/data/` still tracked in Git index | **RELEASE BLOCKER** before any remote push/CI | Authorize `git rm --cached` + `.gitignore` update (and history purge if repo was ever public) |
| **VIS-06..15** | Owner Visual Sign-Off (`VEL.06`–`VEL.15`) | Galleries generated (`docs/design/vel14/index.html`, `docs/design/vel15/index.html`) | **RELEASE BLOCKER** | Review screenshots across desktop/tablet/mobile and sign off |
