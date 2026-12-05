# VELTRACKERS — Customer Tracking Implementation (VEL.09A / VEL.09E)

**Document ID:** VEL-DOC-38  
**Phase:** VEL.09A — Premium Customer Tracking Experience  

---

## 1. Key Changes (`apps/web/src/app/track/page.tsx` & `apps/web/src/lib/customerToken.ts`)

- **White-First Customer Portal:** Replaced dark `bg-slate-900` card header with `#FFFFFF` / `#F8FAFC` surfaces, `#E2E8F0` borders, `#0B1220` headings, and `#2563EB` / `#047857` status indicators.
- **Scoped Access & Token Scrubbing:** Preserves VEL.05C token-scoped `GET /api/bookings/{id}` authorization (`401`/`403` error recovery). `resolveAndScrubCustomerToken()` extracts `?token=` into tab-scoped `sessionStorage` and removes it from the visible URL bar via `window.history.replaceState`.
- **Separate Visual Timelines:**
  - **Professionally Fitted (6 stages):** Booking received -> Quotation / payment -> Appointment scheduled -> Engineer assigned -> Installation in progress -> Installation completed.
  - **Self-Install (5 stages):** Order request received -> Quotation / payment -> Order confirmed -> Fulfilment progress (with honest note that live courier tracking is unavailable) -> Delivery completed.
- **Interactions & States:** Skeleton loader, `Refresh` button with `Updated HH:MM:SS` timestamp, honest `:LOG_ONLY` notification notice (`DEC-07`), and authorized links to Quotation, VAT Invoice, Feedback, and Support (`07845 991999`).
