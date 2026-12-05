# VELTRACKERS — 15-Phase Development Roadmap

**Document ID:** VEL-DOC-08  
**Phase:** VEL.02 — Master Requirements, Defect Register & Preservation Matrix  
**Baseline Commit:** `c8e2c9214043d4e0e1ff951e21f4845426d46a55` (`master`)  

> **Execution Rule:** Each phase must be completed independently, preserving all existing functionality and passing product integrity checksums before advancing. Do not redesign all modules simultaneously.

---

## Phase Overview

| Phase | Title | Primary Focus |
|---|---|---|
| **VEL.01** | Baseline verification & application audit | Source-code audit & migration count (Conditionally Accepted) |
| **VEL.02** | Master requirements, defect register & preservation matrix | Complete 9-document specification & Owner Decision Register (Current Phase) |
| **VEL.03** | Premium design system & original branding | Tokens, typography, colour palette (`#0B1220`, `#1E293B`, `#2563EB`, `#10B981`, `#F8FAFC`), shared UI primitives |
| **VEL.04** | Desktop, tablet & mobile visual mockups | High-fidelity visual mockups (360px–1920px) for owner sign-off before UI rewrites |
| **VEL.05** | Security & critical functionality corrections | Resolve all Critical (`DEF-C01`–`C09`) & High (`DEF-H01`–`H13`) backend/DB defects (**VEL.05A–VEL.05I Synthetic Verified `84/84 PASS`; prod/migrations pending Owner approvals**) |
| **VEL.06** | Homepage & navigation enhancement | White-first hero, accessible mega-menu, mobile drawer, Vehicle Protection Finder (**Implemented & Synthetic/Browser Verified `87/87 PASS`; Owner visual sign-off pending**) |
| **VEL.07** | Product catalogue, comparison & product details | White-first `/products`, `/vehicles/[type]`, `/products/[slug]`, gallery zoom/lightbox, isolated comparison preview (**VEL.07A–F Implemented & Verified `92/92 PASS`; `DEC-09` & Owner visual sign-off pending**) |
| **VEL.08** | Vehicle selection, booking & quotations | 6-stage white-first guided booking (`Fitted` vs `Self-Install`), `409` conflict & out-of-stock recovery, `/quote/[id]` (**VEL.08A–F Implemented & Verified `95/95 PASS`; Owner visual sign-off pending**) |
| **VEL.09** | Payments & customer order experience | White-first `/track`, `/quote/[id]`, `/invoice/[id]`, non-gated `/feedback/[id]` (`DEF-U13` resolved), `Cache-Control: no-store`, `sessionStorage` token scrubbing (**VEL.09A–F Implemented & Verified `97/97 PASS`; `DEC-05` Stripe & Owner visual sign-off pending**) |
| **VEL.10** | Admin dashboard & CRM | Modular white-first Admin App Shell, interactive Dashboard, Enquiries, Quotations, Customer CRM, Follow-ups, Bookings, Orders, Finance, Notification logs & Feedback (**VEL.10A–F Implemented & Verified `102/102 PASS`; Owner visual sign-off pending**) |
| **VEL.11** | Inventory & product management | White-first Inventory directory, 4-section Product Editor, reservation-protected Stock Adjustment, archive-to-DRAFT & delete guards (**VEL.11A–F Implemented & Verified `105/105 PASS`; Owner visual sign-off pending**) |
| **VEL.12** | Installation & engineer experience | White-first Installation Dashboard, Day/Week/Month Calendar, Engineer Allocation (slot/capacity guards), Mobile-first Installer Workspace & disabled evidence previews (**VEL.12A–F Implemented & Verified `108/108 PASS`; Owner visual sign-off pending**) |
| **VEL.13** | Fleet tracking & monitoring | White-first map-centric Fleet Control Centre, freshness classification, IMEI masking, journey history, out-of-order telemetry guard & disabled advanced previews (**VEL.13A–F Implemented & Verified `111/111 PASS`; Owner visual sign-off pending**) |
| **VEL.14** | Performance, accessibility, SEO & responsive optimisation | Admin `next/dynamic` splitting (`16.7 kB` / `120 kB`), `noindex` privacy layouts, clean `robots.txt`/`sitemap.xml`/JSON-LD, `320`–`1920` px verification & `docs/design/vel14/index.html` (**VEL.14A–F Implemented & Verified `116/116 PASS x2`; Owner visual sign-off & VEL.15 blockers pending**) |
| **VEL.15** | Final verification, security audit & release readiness | API security headers (`nosniff`, `Referrer-Policy`, `no-store` on `/api/crm/*` & `/api/auth/*`), 11 release/handover/migration/rollback docs, `116/116 PASS x2` across 18 suites, 12 final Edge CDP captures (`docs/design/vel15/index.html`) (**VEL.15A–F Verified; `NO-GO` until `DEC-05`, `DEC-06`, `DEC-07`, `DEC-13`, `DEC-15`, `DEC-17`, production secrets & owner visual sign-off are resolved**) |

---

## Detailed Phase Specifications

### VEL.03 — Premium Design System & Original Branding
- **Scope:** Establish Veltrackers visual tokens, typography, spacing, and reusable accessible UI components (`Button`, `Badge`, `Card`, `Input`, `Dialog`, `Skeleton`, `Table`).
- **Deliverables:** Design tokens CSS/Tailwind config, shared component library, icon/badge guidelines.
- **Dependencies:** VEL.02 Owner approval of `DEC-01`, `DEC-02`, `DEC-03`.
- **Preservation & Product Integrity:** Zero DB or API route changes; 100% product checksum match.
- **Acceptance Criteria:** WCAG 2.2 AA contrast verified; `Dialog` supports focus trap and `Escape`.
- **Owner Checkpoint:** Approve visual tokens and component showcase before VEL.04.

### VEL.04 — Desktop, Tablet & Mobile Visual Mockups
- **Scope:** Visual mockups across 360px, 390px, 768px, 1024px, 1440px, 1920px for Public Storefront, Booking Journey, Admin/CRM, Installer Workspace, and Fleet Map.
- **Deliverables:** Visual mockup screens clearly distinguished from existing baseline screenshots.
- **Dependencies:** VEL.03.
- **Preservation & Product Integrity:** Mockups use real existing product names/prices/images; no fake reviews.
- **Acceptance Criteria:** Zero horizontal overflow; clear mobile-first hierarchy.
- **Owner Checkpoint:** Explicit visual sign-off before any frontend UI rewrite.

### VEL.05 — Security & Critical Functionality Corrections
- **Scope:** Remediate `DEF-C01`–`DEF-C09` and `DEF-H01`–`DEF-H11`, `DEF-H13` (hashed passwords, fail-closed `AUTH_SECRET`, RBAC, strip `costPrice`, `DRAFT` slug guard, atomic stock reservation, slot conflict validation, server-side pricing, `mode=live` auth, `/telemetry/ingest` auth, customer verification tokens, Git `.db` remediation).
- **Deliverables:** `apps/api` security hardening, additive migration `0005`, Vitest API security & integrity test suite.
- **Dependencies:** VEL.02 Owner decisions (`DEC-05`, `DEC-06`, `DEC-13`, `DEC-15`, `DEC-16`, `DEC-17`).
- **Preservation & Product Integrity:** Export pre-change D1 backup; verify all 5 SHA-256 product checksums match 100% post-migration.
- **Acceptance Criteria:** All Critical security tests pass; zero regressions on existing endpoints.
- **Owner Checkpoint:** Security & API compatibility sign-off before frontend phases.
- **VEL.05I Verification Status:** Code-level remediations for `DEF-C01`–`DEF-C08`, `DEF-H01`–`DEF-H11`, and `DEF-H13` verified (`84/84 PASS` in isolated Test API; `tsc` clean across all 3 workspaces); `DEF-C09` / `DEC-17`, `DEC-05`–`DEC-08`, `DEC-13`, and `DEC-15` remain pending Owner approval.

### VEL.06 — Homepage & Navigation Enhancement
- **Scope:** Redesign `/` and `Navbar.tsx` / `Footer.tsx` using VEL.03/VEL.04 designs; fix `DEF-U08` (keyboard mega-menu) and `DEF-U09` (loading/error states).
- **Deliverables:** Enhanced `apps/web` homepage, accessible mega-menu, live search suggestions.
- **Dependencies:** VEL.03, VEL.04, VEL.05.
- **Preservation & Product Integrity:** All nav links and featured product counts preserved; checksum match.
- **Acceptance Criteria:** Keyboard-only navigation passes; 360px–1920px responsive pass.
- **Owner Checkpoint:** Homepage & navigation visual/functional sign-off (**VEL.06 Implemented; 12 screenshots captured in `tests/screenshots/vel06/`; awaiting Owner visual sign-off before VEL.07**).

### VEL.07 — Product Catalogue, Comparison & Product Details
- **Scope:** Enhance `/products`, `/vehicles/[type]`, `/products/[slug]`; add Product Comparison (`DEC-09`); remove hardcoded review badge (`DEF-U14`).
- **Deliverables:** Filterable/sortable catalogue, comparison drawer, sticky PDP gallery with zoom, server-validated package configurator.
- **Dependencies:** VEL.05, VEL.06.
- **Preservation & Product Integrity:** All 138+ products, SKUs, slugs, prices, and images rendered unmodified.
- **Acceptance Criteria:** Package prices match backend quote/booking totals; comparison works at 360px–1440px.
- **Owner Checkpoint:** Catalogue & PDP sign-off.

### VEL.08 — Vehicle Selection, Booking & Quotations
- **Scope:** Fix `DEF-H12` (Homepage reg/postcode finder) and `DEF-U03` (guided 6-step booking flow); separate Self-Install vs Fitted journeys.
- **Deliverables:** Vehicle Protection Finder, accessible 6-step booking wizard (`QuoteOrderModal` replacement).
- **Dependencies:** VEL.05 (`409` conflict handling), VEL.07, `DEC-04`, `DEC-08`.
- **Preservation & Product Integrity:** Self-install, fitted, and out-of-stock enquiry flows all preserved.
- **Acceptance Criteria:** End-to-end booking completes cleanly with slot conflict & out-of-stock recovery.
- **Owner Checkpoint:** Booking UX sign-off.

### VEL.09 — Payments & Customer Order Experience
- **Scope:** Integrate verified Stripe Checkout on `/quote/[id]`, enhance `/track`, `/invoice/[id]`, and non-gated `/feedback/[id]` (`DEF-U13`).
- **Deliverables:** Verified payment flow, secure `/track` timeline, print-ready VAT invoice, policy-compliant feedback page.
- **Dependencies:** VEL.05, VEL.08, `DEC-05`, `DEC-06`, `DEC-07`.
- **Preservation & Product Integrity:** Existing quote/invoice/feedback routes preserved.
- **Acceptance Criteria:** Unverified payment bypass impossible; invoice status reflects true payment state.
- **Owner Checkpoint:** Payment & customer portal sign-off.

### VEL.10 — Admin Dashboard & CRM
- **Scope:** Decompose monolithic `apps/admin/src/app/page.tsx` (`DEF-U11`), build sidebar App Shell, genuine KPI dashboard, CRM pipeline, omnichannel inbox, and Customer 360 drawer.
- **Deliverables:** Modular `apps/admin` shell + Dashboard + CRM & Quotations workspaces.
- **Dependencies:** VEL.03, VEL.04, VEL.05 (RBAC).
- **Preservation & Product Integrity:** All existing CRM actions (`accept`, `accept-reply`, `follow-ups`) preserved.
- **Acceptance Criteria:** Zero horizontal page overflow (`DEF-U12`); role permissions enforced.
- **Owner Checkpoint:** Admin Dashboard & CRM sign-off.

### VEL.11 — Inventory & Product Management
- **Scope:** Build dedicated Inventory Console module with mandatory delete confirmation (`DEF-U10`), archive-to-DRAFT, and improved product editor.
- **Deliverables:** Modular Inventory Console in `apps/admin`.
- **Dependencies:** VEL.10.
- **Preservation & Product Integrity:** Existing 138+ products protected from accidental deletion or SKU corruption.
- **Acceptance Criteria:** Create, edit, toggle stock, and confirmed-delete pass with checksum verification on untouched products.
- **Owner Checkpoint:** Inventory Console sign-off.

### VEL.12 — Installation & Engineer Experience
- **Scope:** Build Installation Calendar for office staff and mobile-first Installer Workspace (`DEC-10`) with optional checklist (`DEC-11`) and photo/signature (`DEC-12`).
- **Deliverables:** Installation schedule view + `INSTALLER_OWN` mobile workspace.
- **Dependencies:** VEL.05, VEL.10.
- **Preservation & Product Integrity:** Existing `allocate`, status update, and `finish` workflows preserved.
- **Acceptance Criteria:** `INSTALLER_OWN` sees only assigned jobs; completing job issues `ISSUED` (or `PAID` if prepaid) invoice.
- **Owner Checkpoint:** Installation & Engineer workflow sign-off.

### VEL.13 — Fleet Tracking & Monitoring
- **Scope:** Enhance `FleetLiveMap.tsx` for public demo (`/fleet-tracking`) and authenticated live fleet (`apps/admin`), adding offline/stale states and approved advanced features (`DEC-14`).
- **Deliverables:** Polished fleet console with strict `demo` vs `live` separation.
- **Dependencies:** VEL.05 (`DEF-C01`, `DEF-C02`), VEL.10.
- **Preservation & Product Integrity:** 10-truck demo and live ingestion preserved.
- **Acceptance Criteria:** Public route cannot access `mode=live`; offline/stale indicators verified.
- **Owner Checkpoint:** Fleet console sign-off.

### VEL.14 — Performance, Accessibility, SEO & Responsive Optimisation
- **Scope:** Full WCAG 2.2 AA audit, Core Web Vitals tuning (SSR/image sizing), JSON-LD SEO, and 360px–1920px cross-device verification.
- **Deliverables:** Accessibility & performance audit report + targeted fixes.
- **Dependencies:** VEL.06–VEL.13.
- **Preservation & Product Integrity:** Zero functional regressions; product checksum match.
- **Acceptance Criteria:** Lighthouse Performance & SEO ≥ 90; zero critical axe-core violations.
- **Owner Checkpoint:** Quality & accessibility sign-off.

### VEL.15 — Regression Testing & Production Readiness
- **Scope:** Full automated E2E + API regression suite (`DEF-U16`), update `CLOUDFLARE_DEPLOY.md` (`DEF-U15`), configure production Cloudflare secrets/bindings, and run final D1 catalogue checksum verification.
- **Deliverables:** Automated test suite, updated deployment runbook, production readiness sign-off.
- **Dependencies:** VEL.01–VEL.14.
- **Preservation & Product Integrity:** Final SHA-256 checksum comparison against baseline.
- **Acceptance Criteria:** All tests pass; zero open Critical/High defects.
- **Owner Checkpoint:** Final production deployment approval.

---

## VEL.03 Completion Update (2026-12-03)

- **VEL.03 Status:** Completed — Design system foundations, three visual concepts (Concept A, B, and recommended Concept C), component state specifications, responsive rules (`360px`–`1920px`), isolated test environment plan, and static HTML/CSS/JS prototypes (`docs/design/vel03/`) are ready for Owner review.
- **Next Gate:** Owner approval of Concept C (`DEC-01`–`DEC-03`) and isolated test environment plan before proceeding to **VEL.04**.

---

## VEL.04 Completion Update (2026-12-03)

- **VEL.04 Status:** Completed — Central Mockup Explorer, 10 interactive screen mockups (`VEL.04A`–`VEL.04J`), 22 rendered browser screenshots, and 3 verification/register documents created under `docs/`.
- **Next Gate:** Owner visual sign-off on VEL.04 mockups and approval of `DEC-05`, `DEC-06`, `DEC-13`, `DEC-15`, `DEC-16`, `DEC-17`, and the Isolated Test Environment Plan before **VEL.05**.

---

## VEL.05A Completion Update (2026-12-03)

- **VEL.05A Status:** Completed — Isolated test D1 (`apps/api/.wrangler-test/state`), isolation guard, synthetic fixtures, 14-test baseline API suite (`11 PASS`, `3 TODO`), 13 baseline app screenshots (`tests/screenshots/baseline/`), and 5 VEL.05A documents created.
- **Next Gate:** Owner approval of `DEC-05`–`DEC-17` and test `devDependencies` (`vitest`, `@playwright/test`, `@axe-core/playwright`) before **VEL.05B**.

---

## VEL.05B Completion Update (2026-12-03)

- **VEL.05B Status:** Completed — PBKDF2-SHA256 password hashing, fail-closed `AUTH_SECRET`, session payload/expiry validation, and admin login/session fixes verified (`31 PASS`, `0 FAIL`, `3 TODO`).
- **Next Gate:** Owner review of [VELTRACKERS_AUTHENTICATION_MIGRATION_PLAN.md](file:///d:/Abhilash/Onine/Veltrackers/docs/VELTRACKERS_AUTHENTICATION_MIGRATION_PLAN.md) and approval to proceed to **VEL.05C**.

---

## VEL.05C Completion Update (2026-12-03)

- **VEL.05C Status:** Completed — RBAC (`OWNER_ADMIN`, `PLATFORM_ADMIN`, `OFFICE_ADMIN`, `INSTALLER_OWN`), DB role re-validation, installer job scoping, and scoped customer access tokens implemented and verified (`47 PASS`, `0 FAIL`, `3 TODO`).
- **Next Gate:** Owner review of [VELTRACKERS_ROLE_PERMISSION_MATRIX.md](file:///d:/Abhilash/Onine/Veltrackers/docs/VELTRACKERS_ROLE_PERMISSION_MATRIX.md) & [VELTRACKERS_CUSTOMER_ACCESS_MIGRATION_PLAN.md](file:///d:/Abhilash/Onine/Veltrackers/docs/VELTRACKERS_CUSTOMER_ACCESS_MIGRATION_PLAN.md) and approval to proceed to **VEL.05D**.

---

## VEL.05D Completion Update (2026-12-03)

- **VEL.05D Status:** Completed — Live fleet RBAC (`fleet:read_live`), isolated synthetic 10-truck public demo, `X-Device-Key` per-IMEI ingestion auth, and telemetry bounds/replay validation verified (`61 PASS`, `0 FAIL`, `2 TODO`).
- **Next Gate:** Owner review of [VELTRACKERS_DEVICE_AUTHENTICATION_PLAN.md](file:///d:/Abhilash/Onine/Veltrackers/docs/VELTRACKERS_DEVICE_AUTHENTICATION_PLAN.md) (`DEC-13`) and approval to proceed to **VEL.05E**.
