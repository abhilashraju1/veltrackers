# VELTRACKERS — Visual Comparison Register

**Document ID:** VEL-DOC-22  
**Phase:** VEL.05A — Isolated Testing Environment & Application Regression Foundation  

---

| Screen | Existing Baseline Screenshot | VEL.04 Mockup | Current Functionality | Existing Visual / UX Limitations | Proposed Improvements | Target Phase | Required Regression Tests |
|---|---|---|---|---|---|---|---|
| **Homepage & Nav** | `tests/screenshots/baseline/web-home-1440.png`, `web-home-390.png` | `docs/design/vel04/vel04a-homepage.html` | Hero, reg/postcode bar, fleet card, featured products, certs | Generic template look; reg bar ignores postcode (`DEF-H12`); keyboard mega-menu gaps (`DEF-U08`) | Concept C Navy/Pearl hero, Vehicle Protection Finder, accessible mega-menu | VEL.06 | Nav links 200; keyboard Escape; 360px–1920px overflow check |
| **Product Catalogue** | `web-products-1440.png`, `web-products-390.png` | `vel04b-catalogue.html` | URL-synced filters (`install`, `brand`, `category`, `cert`, `inStock`, `make`, `q`) | No sorting; no comparison (`DEF-U04`); no mobile filter drawer | Sort controls, comparison tray (`DEC-09`), skeleton/error states | VEL.07 | Filter/sort parity; 138 products intact |
| **Product Detail** | `web-pdp-1440.png` | `vel04c-pdp-compare.html` | Gallery, package selector, Klarna split, specs/FAQ tabs | Hardcoded `4.9 (48 reviews)` (`DEF-U14`); package price mismatch (`DEF-H07`) | Sticky gallery + zoom, server-validated packages, 3-product compare | VEL.07 | Slug resolution; package price matches backend |
| **Booking Journey** | *(Modal on PDP/Home — Playwright pending)* | `vel04d-booking.html` | Availability check, `BOOK` vs `ENQUIRY`, out-of-stock flow | Dense single modal (`DEF-U03`), missing focus trap (`DEF-U07`) | 6-step wizard separating Self-Install vs Fitted | VEL.08 | Atomic stock & slot `409` handling |
| **Customer Tracking** | `web-track-1440.png` | `vel04e-tracking.html` | Booking lookup by ID, 4-step bar, quote/invoice/feedback links | Public PII exposure (`DEF-C07`), `customer_name` join (`DEF-H10`) | Secondary verification (`DEC-06`), `booking_id` FK | VEL.09 | Verified lookup passes; unverified rejected |
| **Admin Login** | `admin-login-1440.png`, `admin-login-390.png` | `vel04f-admin-shell.html` | Email/password login, HMAC token | Plaintext password (`DEF-C03`), no RBAC (`DEF-H01`) | Hashed auth, role-aware shell, dark mode | VEL.05B / VEL.10 | Login for all 4 roles; RBAC `403` checks |
| **Fleet Tracking** | `web-fleet-1440.png` | `vel04j-fleet.html` | 10-truck Leaflet map + subscription plans | `mode=live` exposed publicly (`DEF-C01`) | Strict `demo` vs authenticated `live`, offline indicators | VEL.05B / VEL.13 | `mode=live` `401` unauthenticated |
