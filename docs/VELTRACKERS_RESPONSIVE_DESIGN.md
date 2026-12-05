# VELTRACKERS — Responsive Design Specification

**Document ID:** VEL-DOC-13  
**Phase:** VEL.03 — Premium Design System & Original Veltrackers Visual Identity  
**Status:** Proposed Specification  

---

## 1. Target Breakpoints & Viewport Matrix

| Viewport | Breakpoint Class | Container / Gutter | Product Grid | Navigation Behaviour |
|---|---|---|---|---|
| **360px** (Small Mobile) | Base (`< 640px`) | Fluid, `16px` gutter | `1 col` | Hamburger -> Full-screen slide-over drawer; sticky bottom CTA bar on PDP/Booking |
| **390px** (Standard Mobile) | Base (`< 640px`) | Fluid, `16px` gutter | `1 col` | Hamburger -> Full-screen slide-over drawer; `44x44px` minimum touch targets |
| **768px** (Tablet) | `md` (`768px+`) | `720px` / `24px` gutter | `2 cols` | Condensed top nav + slide-over filter drawer on `/products` |
| **1024px** (Small Desktop) | `lg` (`1024px+`) | `960px` / `24px` gutter | `3 cols` | Full mega-menu; persistent filter sidebar on `/products`; Admin sidebar collapsible (`220px`) |
| **1440px** (Desktop) | `xl` (`1280px+`) | `1280px` / `32px` gutter | `3–4 cols` | Full mega-menu; sticky 2-column PDP gallery + configurator; Admin sidebar (`256px`) + split-pane inbox |
| **1920px** (Large Desktop) | `2xl` (`1536px+`) | `1280px` centered (`apps/web`), `1600px` max (`apps/admin`) | `4 cols` | Generous whitespace; wide telemetry map + side vehicle panel |

---

## 2. Component & Layout Adaptation Rules

- **Zero Unwanted Horizontal Overflow:** All pages enforce `overflow-x-hidden` on outer shells while wide data tables wrap or switch to **mobile card views** below `768px` (eliminating `DEF-U12`).
- **Form Layouts:** `1 col` stacked below `640px`; `2 cols` max (`sm:grid-cols-2`) on tablet/desktop. Explicit `<label>` above every input.
- **Sticky Action Buttons:** On mobile (`< 1024px`), PDP ("Book / Buy Now") and Multi-Step Booking ("Continue") pin cleanly to the bottom safe area (`env(safe-area-inset-bottom)`).
- **Dialogs & Modals:** Full-screen sheet on `360px–639px` (`rounded-none` or bottom-sheet `rounded-t-2xl`), centered max-width `640px` (`max-h-[90vh] overflow-y-auto`) on `768px+`.
- **Fleet Map Layout:** Below `1024px`, map (`h-[340px]`) stacks above searchable vehicle list; at `1024px+`, split `4 cols` vehicle list + `8 cols` map (`h-[560px]`).
- **Touch Targets:** Minimum `44x44px` (`min-h-[44px] min-w-[44px]`) for all buttons, checkboxes, nav links, and pagination controls.
