# VELTRACKERS — VEL.14 Visual Verification & Owner Decision Register

- **Screenshots Captured (`tests/screenshots/vel14/`):** 18 PNGs across Public Storefront & Admin/CRM/Inventory/Installations/Installer/Fleet.
- **Local Review Gallery:** `docs/design/vel14/index.html` (local-only, not a production route).
- **Outstanding Owner Decisions for VEL.15:**
  1. `DEF-C09 / DEC-17` — Database exposure remediation (Release Blocker)
  2. `DEF-H10 / DEC-15` — Approved D1 migrations for stable `customer_id`, `installer_id`, `booking_id`/`quote_id` FKs & transaction atomicity (Release Blocker)
  3. `DEC-04` — DVLA vehicle lookup integration
  4. `DEC-05` — Stripe Checkout & webhook activation (Release Blocker for online payments)
  5. `DEC-06` — Customer access migration, recovery & revocation (Release Blocker)
  6. `DEC-07` — Email/SMS provider activation replacing `LOGGED_ONLY` (Release Blocker)
  7. `DEC-09` — Product comparison general activation
  8. `DEC-13` — Hardware device credentials & compatibility
  9. `DEC-16` — API compatibility decisions
  10. Production secrets (`AUTH_SECRET`, `STRIPE_WEBHOOK_SECRET`), staff password migration, login rate limiting, staff session revocation (Release Blockers)
  11. Optional feature activations: Product lifecycle policy, Installation Checklist/Photo/Signature capture, Fleet Route Replay/Geofencing/Alerts
  12. Canonical production domain (`NEXT_PUBLIC_SITE_URL`) for SEO/sitemap
  13. Optional Playwright / `axe-core` / Lighthouse CI dependency approval
  14. Final owner visual approvals for **VEL.06–VEL.14**
