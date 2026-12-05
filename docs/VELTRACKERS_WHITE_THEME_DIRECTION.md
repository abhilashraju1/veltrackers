# VELTRACKERS — Owner-Approved White-First Theme Direction (VEL.06)

**Document ID:** VEL-DOC-24  
**Phase:** VEL.06 — Premium White-First Homepage, Navigation & Automotive Customer Experience  

---

## 1. Owner Direction & Superseded Mockup Decisions

The owner selected **WHITE (`#FFFFFF`)** as the primary application background, superseding earlier VEL.03/VEL.04 recommendations for dark full-width homepage hero cards or dark default admin/fleet backgrounds.

- **Superseded:** VEL.04 Concept C dark hero/telemetry card backgrounds (`#0B1220` full-width blocks) and dark utility top bar (`bg-slate-900` in legacy `Navbar.tsx`).
- **Preserved Historical References:** `docs/design/vel03/` and `docs/design/vel04/` remain untouched as historical reference artifacts.
- **Future Phase Mandate:** Storefront, Catalogue/PDP (VEL.07), Booking/Quotes (VEL.08), Payments/Tracking (VEL.09), Admin/CRM (VEL.10), Inventory (VEL.11), Installer (VEL.12), and Fleet Control Centre (VEL.13) will default to white-first surfaces; optional dark mode for admin/fleet remains a future enhancement only.

---

## 2. Approved Palette & Typography

| Purpose | Hex | Token (`globals.css`) |
|---|---|---|
| Primary background | `#FFFFFF` | `--vt-bg-primary` |
| Secondary background | `#F8FAFC` | `--vt-bg-secondary` |
| Subtle surface | `#F1F5F9` | `--vt-bg-subtle` |
| Primary headings | `#0B1220` | `--vt-text-heading` |
| Primary text | `#1E293B` | `--vt-text-primary` |
| Secondary text | `#64748B` | `--vt-text-secondary` |
| Brand action / hover | `#2563EB` / `#1D4ED8` | `--vt-brand` / `--vt-brand-hover` |
| Soft blue accent | `#EFF6FF` | `--vt-brand-soft` |
| Success / decorative green | `#047857` / `#10B981` | `--vt-success` / `--vt-success-accent` |
| Borders & separators | `#E2E8F0` | `--vt-border` |
| Error / Warning | `#B91C1C` / `#92400E` | `--vt-error` / `--vt-warning` |

- **Typography:** Plus Jakarta Sans (display/headings), Inter (body/forms/nav), JetBrains Mono (`tabular-nums` for registrations, SKUs, and telemetry) configured with local/system fallback stacks in `apps/web/src/app/globals.css` and `apps/web/tailwind.config.ts` (zero unapproved external font requests).

---

## 3. Asset Source & Licence Register (VEL.06)

| Asset Path | Subject | Source & Licence | Product Assets Untouched? |
|---|---|---|---|
| `apps/web/public/images/vel06/hero-luxury-suv-white.jpg` | Unbranded midnight-navy luxury SUV on pure white studio cyclorama | Original AI-generated studio asset created for Veltrackers in this session (stored outside `images/products/`) | Yes (`images/products/` untouched) |
| `apps/web/public/images/vel06/commercial-fleet-white.jpg` | Unbranded silver-white commercial transit van on pearl-white studio floor | Original AI-generated studio asset created for Veltrackers in this session (stored outside `images/products/`) | Yes (`images/products/` untouched) |
