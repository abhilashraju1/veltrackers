# VELTRACKERS — Mockup Verification Report (VEL.04)

**Document ID:** VEL-DOC-17  
**Phase:** VEL.04 — High-Fidelity Interactive Application Mockups & Visual Verification  
**Browser Tooling:** Google Chrome (`--headless=new`)  
**Screenshots Directory:** `docs/design/vel04/screenshots/`  

---

## 1. Captured Screenshots Inventory (22 PNGs)

- **Central Explorer:** `explorer-1440.png`, `explorer-390.png`
- **VEL.04A Homepage (All 6 Viewports):** `04a-homepage-360.png`, `04a-homepage-390.png`, `04a-homepage-768.png`, `04a-homepage-1024.png`, `04a-homepage-1440.png`, `04a-homepage-1920.png`
- **VEL.04B Catalogue:** `04b-catalogue-1440.png`, `04b-catalogue-390.png`
- **VEL.04C PDP & Compare:** `04c-pdp-1440.png`, `04c-pdp-390.png`
- **VEL.04D Guided Booking:** `04d-booking-1440.png`, `04d-booking-390.png`
- **VEL.04E Tracking & Support:** `04e-tracking-1440.png`, `04e-tracking-390.png`
- **VEL.04F Admin Shell:** `04f-admin-shell-1440.png`
- **VEL.04G Dashboard & CRM:** `04g-admin-crm-1440.png`
- **VEL.04H Ops & Inventory:** `04h-admin-ops-1440.png`
- **VEL.04I Installer Mobile:** `04i-installer-390.png`
- **VEL.04J Fleet Control:** `04j-fleet-1440.png`, `04j-fleet-390.png`

## 2. Visual Issues Identified & Corrected During Verification

1. **Mobile Header CTA Override (`vel04a-homepage.html`):** Visual inspection of `04a-homepage-390.png` revealed inline `style="display:flex"` on `.nav-cta` was overriding `@media (max-width: 900px) { .nav-cta { display: none; } }`. **Fixed** by moving `.nav-cta` display rules into `<style>` before the media query and re-capturing `360px`/`390px` screenshots.
2. **Mobile Grid & Badge Wrapping (`shared.css`, `vel04a-homepage.html`):** Updated `@media (max-width: 900px)` `.hero-grid` to `minmax(0, 1fr)` and added `max-width: 100%; flex-wrap: wrap;` on `.vt-badge`.
3. **VEL.03 Modal Focus Trap Limitation:** Upgraded `VelModal` in `docs/design/vel04/shared.js` to trap `Tab` / `Shift+Tab` inside open dialogs in addition to `Escape` close and focus restoration.

## 3. Known Limitations

- On Windows, headless Chrome `--window-size=390,844` includes ~16px of OS window frame width, slightly narrowing the inner viewport compared to Playwright's exact `setViewportSize({ width: 390, height: 844 })`.
- Interactive state transitions (clicking tabs, opening modals, toggling dark mode) were verified in JS logic and DOM structure; automated Playwright click-through assertions are scheduled for VEL.05/VEL.15 once the Isolated Test Environment is approved.
