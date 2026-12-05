# VELTRACKERS — Design System Foundations

**Document ID:** VEL-DOC-10  
**Phase:** VEL.03 — Premium Design System & Original Veltrackers Visual Identity  
**Status:** Proposed Specification (Pending Owner Approval — `DEC-01`, `DEC-02`, `DEC-03`)  
**Baseline Commit:** `c8e2c9214043d4e0e1ff951e21f4845426d46a55`  

---

## 1. Design System Principles

1. **Engineered Automotive Authority:** High-contrast surfaces, hairline borders (`1px`), restrained chromatic accents, and tabular numeric precision—never a generic Tailwind template.
2. **Light-First Storefront, Dark-Capable Operations:** Public shopping pages use a crisp Pearl White (`#F8FAFC`) canvas anchored by Midnight Navy (`#0B1220`) automotive hero and live telemetry sections. Admin/fleet consoles support optional dark mode.
3. **WCAG 2.2 AA by Default:** Every foreground/background token pair is verified for ≥ 4.5:1 normal text contrast (≥ 3:1 large text/UI).

---

## 2. Colour Tokens & WCAG 2.2 AA Contrast Verification

### 2.1 Core Brand Palette
| Token | Hex | Role |
|---|---|---|
| `--vt-navy-950` | `#0B1220` | **Midnight Navy** — Primary dark automotive surface, hero canvas, dark sidebar |
| `--vt-graphite-800` | `#1E293B` | **Graphite** — Secondary dark surface, telemetry cards, elevated dark panels |
| `--vt-blue-600` | `#2563EB` | **Electric Blue** — Primary CTA, active nav/tab indicator, interactive links |
| `--vt-blue-700` | `#1D4ED8` | **Electric Blue Hover** — Primary CTA hover/pressed state |
| `--vt-emerald-500` | `#10B981` | **Emerald** — Live telemetry pulse, online indicators, step-complete bar |
| `--vt-emerald-700` | `#047857` | **Emerald Text (Light)** — Accessible text/badge foreground on light surfaces |
| `--vt-pearl-50` | `#F8FAFC` | **Pearl White** — Primary public storefront page canvas |

### 2.2 Semantic, Surface, Text & State Tokens

| Category | Token | Light Mode Value | Dark Mode Value |
|---|---|---|---|
| **Surface: Canvas** | `--vt-bg-canvas` | `#F8FAFC` | `#0B1220` |
| **Surface: Card / Elevated** | `--vt-bg-surface` | `#FFFFFF` | `#1E293B` |
| **Surface: Subtle / Muted** | `--vt-bg-subtle` | `#F1F5F9` | `#162032` |
| **Border: Hairline** | `--vt-border-subtle` | `#E2E8F0` | `rgba(255, 255, 255, 0.10)` |
| **Border: Strong / Input** | `--vt-border-strong` | `#CBD5E1` | `rgba(255, 255, 255, 0.20)` |
| **Text: Primary** | `--vt-text-primary` | `#0B1220` | `#F8FAFC` |
| **Text: Secondary** | `--vt-text-secondary` | `#334155` | `#CBD5E1` |
| **Text: Muted** | `--vt-text-muted` | `#64748B` | `#94A3B8` |
| **Hover / Selected Row** | `--vt-bg-hover` | `#EFF6FF` | `rgba(37, 99, 235, 0.14)` |
| **Success** | `--vt-success` / `--vt-success-bg` | `#047857` / `#ECFDF5` | `#34D399` / `rgba(16, 185, 129, 0.14)` |
| **Warning** | `--vt-warning` / `--vt-warning-bg` | `#B45309` / `#FFFBEB` | `#FBBF24` / `rgba(245, 158, 11, 0.14)` |
| **Error / Destructive** | `--vt-danger` / `--vt-danger-bg` | `#B91C1C` / `#FEF2F2` | `#F87171` / `rgba(239, 68, 68, 0.14)` |
| **Info** | `--vt-info` / `--vt-info-bg` | `#1D4ED8` / `#EFF6FF` | `#60A5FA` / `rgba(37, 99, 235, 0.16)` |
| **Disabled Surface / Text** | `--vt-disabled-bg` / `--vt-disabled-text` | `#E2E8F0` / `#64748B` | `#1E293B` / `#64748B` |
| **Keyboard Focus Ring** | `--vt-focus-ring` | `0 0 0 3px rgba(37, 99, 235, 0.45)` | `0 0 0 3px rgba(96, 165, 250, 0.55)` |

### 2.3 WCAG 2.2 AA Contrast Verification (Computed Ratios)
| Pair | Contrast Ratio | WCAG 2.2 AA Result |
|---|---|---|
| `#0B1220` text on `#F8FAFC` (Pearl White) | **18.0:1** | PASS (AAA) |
| `#334155` secondary text on `#FFFFFF` | **10.3:1** | PASS (AAA) |
| `#64748B` muted text on `#FFFFFF` | **4.76:1** | PASS (AA Normal) |
| `#FFFFFF` text on `#2563EB` (Electric Blue) | **5.17:1** | PASS (AA Normal) |
| `#F8FAFC` text on `#0B1220` (Midnight Navy) | **18.0:1** | PASS (AAA) |
| `#CBD5E1` secondary text on `#1E293B` (Graphite) | **9.6:1** | PASS (AAA) |
| `#047857` Emerald text on `#ECFDF5` | **5.3:1** | PASS (AA Normal) |
| `#B91C1C` Error text on `#FEF2F2` | **6.1:1** | PASS (AA Normal) |
| `#0B1220` text on `#FACC15` (UK Reg Plate Amber) | **14.7:1** | PASS (AAA) |

> **Important Note on `#10B981`:** Pure `#10B981` on `#FFFFFF` has a contrast ratio of `2.54:1` (fails AA for small text). Therefore, `#10B981` is strictly reserved for **status dots, icons, progress bars, and dark-surface accents (`#0B1220`/`#1E293B` where it achieves `7.9:1`/`5.7:1`)**, while `#047857` (`5.48:1` on white) is used for light-mode emerald text.

---

## 3. Typography System

### 3.1 Commercially Licensed Font Stack
- **Display & Headings:** `Plus Jakarta Sans` (SIL Open Font License 1.1 — free for commercial web/app use, self-hosted or Google Fonts)
- **Body & Dense UI:** `Inter` (SIL Open Font License 1.1 — `tabular-nums` enabled for prices, metrics, and tables)
- **Monospace (UK Reg, SKU, IMEI, Booking ID):** `JetBrains Mono` (SIL Open Font License 1.1)

### 3.2 Type Scale
| Role | Token | Size / Line-Height | Weight | Tracking | Usage |
|---|---|---|---|---|---|
| **Display Hero** | `--vt-type-display` | `48px / 1.08` (desktop), `32px / 1.12` (mobile) | `800` | `-0.025em` | Storefront hero headline |
| **Page Heading (H1)** | `--vt-type-h1` | `32px / 1.15` (desktop), `24px / 1.2` (mobile) | `700` | `-0.02em` | Catalogue, PDP, Tracker, Admin page titles |
| **Section Heading (H2)** | `--vt-type-h2` | `24px / 1.25` | `700` | `-0.015em` | Feature bands, dashboard sections |
| **Product Title (H3)** | `--vt-type-h3` | `18px / 1.35` | `600` | `-0.01em` | Product cards, modal titles |
| **Body** | `--vt-type-body` | `16px / 1.5` (web), `14px / 1.45` (admin) | `400` | `0` | Descriptions, specs, copy |
| **Caption / Meta** | `--vt-type-caption` | `12px / 1.4` | `500` | `0.01em` | SKU, warranty, timestamps |
| **Form Label** | `--vt-type-label` | `13px / 1.35` | `600` | `0` | Explicit `<label>` above inputs |
| **Price & Metric** | `--vt-type-metric` | `20px–32px / 1.1` | `700` | `-0.02em` | `font-variant-numeric: tabular-nums` |
| **Table Cell** | `--vt-type-table` | `13px / 1.4` | `400` / `500` | `0` | `tabular-nums` for currency & counts |

---

## 4. Spacing, Layout, Radii & Elevation

- **Spacing Scale (4px base):** `4px` (`1`), `8px` (`2`), `12px` (`3`), `16px` (`4`), `20px` (`5`), `24px` (`6`), `32px` (`8`), `48px` (`12`), `64px` (`16`), `80px` (`20`).
- **Containers & Gutters:** Max container `1280px` (`max-w-7xl`) for `apps/web`, fluid `1440px+` for `apps/admin`; horizontal page gutters `16px` (`360px–639px`), `24px` (`640px–1023px`), `32px` (`1024px+`).
- **Card Padding:** `16px` (compact mobile/admin), `24px` (standard product/KPI card), `32px` (PDP configurator/wizard).
- **Form Spacing:** `16px` vertical gap between fields, `6px` gap between `<label>` and `<input>`, `44px` minimum touch height (`min-h-[44px]`).
- **Table Density:** `10px 14px` cell padding (comfortable enterprise density) with `44px` minimum row height.
- **Border Radii:** `6px` (badges/chips), `10px` (inputs/buttons), `16px` (cards), `20px` (modals/drawers).
- **Elevation Hierarchy:**
  - Level 0 (Flat): `1px solid var(--vt-border-subtle)` (default cards, tables).
  - Level 1 (Raised): `0 4px 12px rgba(11, 18, 32, 0.06)` (dropdowns, sticky bars).
  - Level 2 (Overlay): `0 20px 48px rgba(11, 18, 32, 0.18)` (modals, mega-menus, drawers).

---

## 5. Motion & Reduced-Motion Standards

| Interaction | Duration & Easing | Behaviour |
|---|---|---|
| **Button Feedback** | `150ms cubic-bezier(0.2, 0, 0, 1)` | Subtle background shift & `scale(0.98)` on `:active` |
| **Card Hover** | `200ms ease-out` | Border colour shift to `#2563EB` + subtle shadow lift (no layout jump) |
| **Menu / Mega-Menu** | `180ms ease-out` | Opacity `0 -> 1` + `translateY(-4px -> 0)` |
| **Modal / Drawer** | `220ms cubic-bezier(0.16, 1, 0.3, 1)` | Backdrop fade + dialog scale `0.97 -> 1` |
| **Loading Skeleton** | `1.5s linear infinite` | Subtle shimmer (`#E2E8F0` -> `#F1F5F9`) |
| **Reduced Motion** | `@media (prefers-reduced-motion: reduce)` | All transitions/animations collapsed to `0.01ms` |
