# VELTRACKERS — Visual Identity, Reference Analysis & Concept Comparison

**Document ID:** VEL-DOC-11  
**Phase:** VEL.03 — Premium Design System & Original Veltrackers Visual Identity  
**Status:** Proposed Visual Concepts Ready for Owner Selection (`DEC-01`–`DEC-03`)  

---

## 1. Reference Website Findings

| Reference | Category | Verified Design Patterns for Veltrackers Inspiration | Limitations / Notes |
|---|---|---|---|
| **Porsche UK** (`porsche.com/uk/`) | Premium Automotive | Minimalist top navigation; model hub with dual **"Explore"** vs **"Configure"** paths; dynamic pricing summary (inc. VAT); persistent build code for showroom handoff. | Studied via design-system research; Land Rover UK (`landrover.co.uk`) not directly browsed in live session. |
| **Trackershop UK** (`trackershop-uk.com`) | Vehicle Security | Clear insurance-led taxonomy: Thatcham S5, S7, S5 Plus/Deadlock, Ghost/CAT 2 Immobilisers, Security Packages, Dash Cams, Motorhome/Caravan, Fleet, and UK-wide Mobile Installation SLA. | Reference for category clarity only; zero products or assets copied. |
| **Apple UK Store** (`apple.com/uk/store`, `/shop/buy-iphone`) | Product Presentation | Modular step-by-step configurator; sticky bottom/header summary bar showing active package & monthly/upfront price; gallery synced to selected option. | — |
| **Linear & Stripe** (`linear.app`, `stripe.com`) | Admin & Enterprise UI | Hairline `1px` borders instead of heavy drop shadows; 3-tier surface ladder; `tabular-nums` right-aligned numbers in tables; negative tracking on headings; quiet structural sidebar. | HubSpot CRM not directly browsed in live session. |
| **Samsara** (`samsara.com/.../gps-fleet-tracking`) | Fleet Telematics | Map-first "helicopter view"; unified vehicle panel with engine/fuel/speed/idle telemetry; geofence overlays and alert states. | Geotab not directly browsed in live session. |
| **GOV.UK Design System** (`design-system.service.gov.uk`) | Accessibility & Multi-Step Forms | Validation on step submit; Error Summary box at top with focus management and field anchor links; preserve all user-entered inputs on error. | W3C WCAG 2.2 / WAI multi-page tutorials applied as baseline standards. |

---

## 2. Three Original Visual Concepts (Isolated Previews in `docs/design/vel03/`)

All three concepts are built as interactive, non-production HTML/CSS/JS prototypes referencing existing product imagery without modifying any source or database files.

### Concept A — Premium Automotive
- **Aesthetic:** Midnight Navy (`#0B1220`) hero & trust bands paired with Pearl White (`#F8FAFC`) product catalogue sections and Electric Blue (`#2563EB`) primary CTAs.
- **Strengths:** Immediate emotional automotive authority; clear light-mode shopping readability; strong appeal to high-value car/4x4 owners (Range Rover, Porsche, BMW).
- **Trade-offs:** Slightly more editorial hero height on mobile.

### Concept B — Intelligent Technology
- **Aesthetic:** Clean Pearl White (`#F8FAFC`) tech-forward layout led by an interactive **Vehicle Protection Finder** and compact live telemetry strip; minimal decorative elements.
- **Strengths:** Fastest path from landing to vehicle-specific tracker matching; high information density.
- **Trade-offs:** Less emotional/luxury automotive presence for high-end retail buyers.

### Concept C — Automotive Luxury & Enterprise (Recommended)
- **Aesthetic:** Unified Midnight Navy (`#0B1220`) + Graphite (`#1E293B`) + Pearl White (`#F8FAFC`) language bridging the **Public Storefront**, **Linear/Stripe-grade Admin CRM**, **Mobile Installer Workspace**, and **Samsara-grade Fleet Console**.
- **Strengths:** Delivers Concept A's automotive authority on the storefront AND Concept B's precision engineering in the Protection Finder, Admin CRM, and Fleet Map—creating one cohesive Veltrackers brand across all 3 apps.

### Concept Comparison Matrix

| Criterion | Concept A (Premium Automotive) | Concept B (Intelligent Technology) | Concept C (Luxury & Enterprise — Recommended) |
|---|---|---|---|
| **Brand Authority** | High | Medium | **Very High** |
| **Vehicle Discovery Speed** | Medium-High | **High** | **High** |
| **Admin & Fleet Cohesion** | Medium | High | **Very High** |
| **Commercial Credibility (B2C + B2B)** | Strong B2C | Strong B2B | **Balanced B2C & B2B Fleet** |
| **WCAG 2.2 AA Readiness** | High | High | **High** |

**Recommendation:** Adopt **Concept C — Automotive Luxury & Enterprise** for VEL.04 mockups and implementation.

---

## 3. Application-Specific Visual Languages

- **Public Storefront (`apps/web`):** Light-mode Pearl White (`#F8FAFC`) shopping canvas with Midnight Navy (`#0B1220`) hero, Protection Finder, category strips, sticky PDP gallery, and live fleet demo band. Avoids making every screen dark.
- **Admin & CRM (`apps/admin`):** Collapsible Midnight Navy/Graphite sidebar, top global search (`Cmd+K` hint), hairline-bordered KPI cards (real D1 data only), split-pane CRM inbox, tabbed Inventory Console, and optional dark mode (`DEC-03`).
- **Fleet Console:** Map-first layout with searchable vehicle list, `Moving` (`#10B981`), `Idle` (Amber), `Stopped` (Slate), and `Offline` (Red) badges, plus an unmistakable **"PUBLIC DEMO MODE"** banner on `/fleet-tracking`.
- **Installer Workspace (Proposed `DEC-10`):** Mobile-first job cards with large `44px+` touch targets, postcode navigation, status stepper, and proposed checklist/photo/signature steps.
