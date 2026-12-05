# VELTRACKERS — Shared Component Library Specification

**Document ID:** VEL-DOC-12  
**Phase:** VEL.03 — Premium Design System & Original Veltrackers Visual Identity  
**Status:** Proposed Component Spec (Interactive Prototypes in `docs/design/vel03/components.html`)  

---

## 1. State Coverage Matrix

Every interactive component below defines **Normal**, **Hover**, **Focus (`:focus-visible`)**, **Active**, **Disabled**, **Loading**, and **Error** states where applicable, with minimum `44x44px` touch targets on mobile.

| Component | Normal | Hover | Focus | Active / Selected | Disabled | Loading | Error |
|---|---|---|---|---|---|---|---|
| **Primary Button** | `#2563EB` bg, `#FFFFFF` text | `#1D4ED8` bg | `3px` Electric Blue ring | `scale(0.98)` | `#E2E8F0` bg, `#64748B` text, `not-allowed` | Spinner + `"Processing..."`, `aria-busy` | Inline alert below action |
| **Secondary Button** | `#FFFFFF` bg, `#0B1220` text, `1px #CBD5E1` | `#F1F5F9` bg | `3px` Electric Blue ring | `#E2E8F0` bg | `opacity: 0.5` | Spinner | Inline alert |
| **Destructive Button** | `#B91C1C` bg, `#FFFFFF` text | `#991B1B` bg | `3px` Red ring | `scale(0.98)` | `opacity: 0.5` | Spinner + `"Deleting..."` | Error banner in confirm dialog |
| **Icon Button** | Transparent/`#F1F5F9`, `44x44px` | `#E2E8F0` bg | `3px` focus ring | `#CBD5E1` bg | `opacity: 0.4` | Mini spinner | Tooltip / aria-label |
| **Form Input** | `#FFFFFF` bg, `1px #CBD5E1`, explicit `<label>` | `1px #94A3B8` | `1px #2563EB` + focus ring | — | `#F1F5F9` bg, `#64748B` | Skeleton bar | `1px #B91C1C` + `aria-invalid="true"` + inline message |
| **UK Vehicle Reg Input** | Amber `#FACC15` plate styling, `UK` blue badge, uppercase `JetBrains Mono` | Border darkens | Focus ring | — | Muted plate | Spinner during lookup | Invalid UK VRM format message |
| **Postcode Input** | Uppercase `JetBrains Mono`, UK postcode mask | `1px #94A3B8` | Focus ring | — | Muted | Coverage check spinner | Invalid UK postcode message |
| **Search Bar** | Leading search icon, clear button (`X`) | `1px #94A3B8` | Focus ring + suggestions dropdown | — | Muted | Debounced spinner | `"No matching trackers"` empty state |
| **Select / Dropdown** | Native/custom accessible select with chevron | `1px #94A3B8` | Focus ring | Open listbox (`aria-expanded`) | Muted | — | `aria-invalid` + message |
| **Checkbox & Radio** | `20x20px` control + `44px` row hit area | Border `#2563EB` | Focus ring | `#2563EB` fill + check/dot | `opacity: 0.5` | — | Red border + group error |
| **Tabs** | `role="tablist"`, bottom underline | Text `#0B1220` | Focus ring | `2px #2563EB` underline, `aria-selected="true"` | `opacity: 0.4` | Skeleton panel | Panel error + retry |
| **Product Card** | Real image, brand, SKU, cert badge, fitting/self-install pill, price, CTA | Border `#2563EB`, subtle lift | Focus ring on card link/buttons | Compare checkbox checked | Out-of-stock `"Request Quote"` state | Card skeleton | Image fallback placeholder |
| **Comparison Card** | Sticky spec rows (Cert, Install, Sub, Warranty, Price) | Row highlight | Focus ring | Highlighted differences | — | Skeleton columns | — |
| **Pricing Component** | `tabular-nums`, inc. VAT, `wasPrice` strikethrough, Klarna 3-split | — | — | Selected package highlight | — | Price skeleton | — |
| **Stock Indicator** | Emerald `#047857` (`In Stock`), Amber (`Low Stock: X left`), Slate (`Out of Stock`) | — | — | — | — | Pill skeleton | — |
| **Certification Indicator** | Shield icon + `Thatcham S5`, `Thatcham S7`, `TASSA Approved`, `UKCA / CE` | — | — | — | — | — | — |
| **Status Badge** | Semantic pill (`BOOKED`, `ASSIGNED`, `COMPLETE`, `ISSUED`, `PAID`) | — | — | — | — | — | — |
| **Navigation & Mega-Menu** | Sticky bar, `aria-expanded` triggers, brand/category/vehicle columns | Subtle bg wash | Focus ring | Open panel + `Escape` close | — | Nav skeleton | Fallback static links |
| **Mobile Navigation Drawer** | Slide-over panel, close button, accordion groups | Row wash | Focus-trapped inside drawer | Active route highlight | — | — | — |
| **Modal Dialog** | `role="dialog"`, `aria-modal="true"`, backdrop blur | Close `X` hover | Focus trapped, `Escape` closes, focus restored | — | Backdrop click locked while submitting | Submit spinner | Top error summary |
| **Multi-Step Booking Controls** | 6-step stepper + Back/Continue footer | Button hover | Stepper `aria-current="step"` | Completed steps checkmarked | Future steps locked | Step transition | GOV.UK-style top Error Summary |
| **Progress Timeline** | 4–6 step horizontal/vertical tracker (`Booked -> Assigned -> Installed -> Paid`) | — | — | Active step pulse | Pending grey | Skeleton bar | — |
| **Calendar & Appointment Selector** | Date picker + slot pills (`09:00`, `11:30`, `14:00`, `16:30`) | Available slot border `#2563EB` | Focus ring | Selected slot `#2563EB` fill | Booked/unavailable slot struck-through | Slot loading skeletons | `"No slots on date"` + next available date |
| **Dashboard KPI Card** | Label, `tabular-nums` metric, real D1 delta/subtitle | Subtle border lift | Focus ring if clickable | Active filter | — | Metric skeleton | `"Unavailable"` + retry |
| **Charts** | Clean SVG/bar/line charts with `tabular-nums` tooltips | Tooltip on hover | Keyboard-focusable data points | Selected series | — | Chart skeleton | Empty `"No data in range"` |
| **Data Table & Pagination** | Hairline rows, left-aligned text, right-aligned numbers, page controls | Row wash `#EFF6FF` | Focus ring on row actions | Checked/selected row | Prev/Next disabled at bounds | Table row skeletons | Error banner + retry |
| **Toast & Alerts** | Top-right toast (`aria-live="polite"`) & inline alert banners | Dismiss `X` hover | Focus ring on dismiss | — | — | — | Persistent until dismissed |
| **Skeleton, Empty & Error States** | Shimmer placeholders; icon + message + CTA for empty; red/amber banner + Retry button for error | Retry hover | Focus ring | — | — | — | — |
| **Fleet Vehicle Card & Map Markers** | Unit code, reg, driver, speed, fuel %, last ping, status dot (`Moving`/`Idle`/`Stopped`/`Offline`) | Marker/card highlight | Focus ring | Selected vehicle pan-to-marker | Offline muted state | Map/list skeleton | `"Telemetry feed disconnected"` + Retry |
