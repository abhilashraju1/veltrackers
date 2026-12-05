# VELTRACKERS — Header, Mega-Menu, Mobile Nav & Footer Implementation (VEL.06)

**Document ID:** VEL-DOC-26  
**Phase:** VEL.06 — Premium White-First Homepage, Navigation & Automotive Customer Experience  

---

## 1. Header & Mega-Menu (`apps/web/src/components/Navbar.tsx`)

- **White-First Utility Bar:** Replaced dark `bg-slate-900` bar and unverified SLA copy with a clean `#F8FAFC` utility strip displaying Thatcham S5/S7 & Ghost-II specialists, Bradford BD9 workshop & UK mobile fitting, Track Booking (`/track`), and `07845 991999`.
- **Accessible Mega-Menu:** Button triggers with `aria-expanded` and `aria-controls`, hover and click support, `Escape` key and outside-click dismissal, and live category/brand/product counts from `GET /api/products`.
- **Responsive `1024px` Fix:** Inline search input shows at `xl:` (`>=1280px`) with a compact Search icon link at `lg:` (`1024px`), eliminating horizontal overflow (`scrollWidth: 1009 <= 1024`).
- **Mobile Navigation Drawer:** Rendered outside `<header>` (preventing `backdrop-blur` fixed-position clipping) with `role="dialog"`, `aria-modal="true"`, body scroll lock, expandable `By Vehicle` / `Solutions` / `Support` groups, `44px+` touch targets, and `Escape` close restoring focus to the menu button.
- **Public `/crm` Isolation:** Preserved in `LayoutShell.tsx`; no admin routes exposed in public navigation.

## 2. Pearl White Footer (`apps/web/src/components/Footer.tsx`)

- `#F8FAFC` Pearl White background with `#E2E8F0` border, `#0B1220` headings, `#64748B` links, Bradford BD9 address, `07845 991999`, `info@veltrackers.co.uk`, and zero dead social/legal links.
