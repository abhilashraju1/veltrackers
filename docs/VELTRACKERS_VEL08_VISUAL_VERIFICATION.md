# VELTRACKERS — VEL.08 Visual, Responsive & Regression Verification

**Document ID:** VEL-DOC-37  
**Phase:** VEL.08E–VEL.08F — Security, Regression & Visual Verification  
**Target URL:** `http://127.0.0.1:3095/` + `http://127.0.0.1:4599/api`  
**Screenshots Directory:** `tests/screenshots/vel08/`

---

## 1. Captured Screenshots (24/24)

- **Fitted Journey (`1440px`):** `fitted-step-01-vehicle-product-1440.png` through `fitted-step-06-confirmation-1440.png`
- **Self-Install Journey (`1440px`):** `self-install-step-01-1440.png` through `self-install-step-06-1440.png`
- **Mobile & Recovery:** `fitted-booking-360.png`, `fitted-booking-390.png`, `fitted-appointment-390.png`, `fitted-review-390.png`, `fitted-confirmation-390.png`, `self-install-booking-390.png`, `self-install-review-390.png`, `booking-validation-errors.png`, `booking-slot-conflict.png`, `booking-out-of-stock-enquiry.png`, `quotation-1440.png`, `quotation-390.png`

## 2. Interactive & Responsive Checks

- **Quotation Page Overflow:** `scrollWidth <= clientWidth` passed (`ok: true`) at `360`, `390`, `768`, `1024`, `1440`, and `1920`.
- **Browser Flows Verified:** Fitted 6-step booking + real `409` slot-conflict recovery + confirmation; Self-install 6-step order + confirmation; Out-of-stock enquiry; Validation errors; `/quote/{id}?token=...` rendering; `0` console errors (`[]`).

## 3. Regression & Build Results

- **Combined 11-Suite Regression (`node --test`):** `95/95 PASS`, `0 FAIL`, `0 SKIPPED`, `0 TODO` (`10585.20 ms`, `exit code 0`).
- **TypeScript (`api`, `admin`, `web`):** All exited `0`.
- **Next.js Production Build (`apps/web`):** `/`: `10.2 kB` (`129 kB`), `/products`: `9.68 kB` (`125 kB`), `/products/[slug]`: `7.82 kB` (`123 kB`), `/quote/[id]`: `3.54 kB` (`110 kB`), `/vehicles/[type]`: `6.13 kB` (`125 kB`).
