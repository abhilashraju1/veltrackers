# VELTRACKERS — Self-Install & Out-of-Stock Enquiry Workflow (VEL.08C)

**Document ID:** VEL-DOC-35  
**Phase:** VEL.08C — Self-Install Ordering & Out-of-Stock Enquiries  

---

## 1. Six-Stage Self-Install Journey (`installRequired === false`)

1. **Step 1 — Product & Vehicle Reference:** Confirms hardware selection and optional vehicle category/registration.
2. **Step 2 — Package & SIM Configuration:** `std` vs `sim90` (with separated one-time and recurring notes).
3. **Step 3 — Fulfilment & Delivery Details:** Optional delivery postcode/notes, no engineer appointment required, explicit choice between `Order Request (Reserve Stock)` and `Request Quotation Only`, and honest notice that courier/checkout activation is pending `DEC-05`.
4. **Step 4 — Customer Details:** Name, telephone, email, channel, and notes.
5. **Step 5 — Review & Order:** Transparent summary with `Edit` links and server price/stock revalidation.
6. **Step 6 — Confirmation & Tracking:** Displays `bookingId` / `quoteId`, `Pending Payment` status, `:LOG_ONLY` notification notice, and secure links.

## 2. Out-of-Stock & Price Change Recovery

- When `isBookable === false` (or stock runs out mid-flow), the modal transitions cleanly to **Out-of-Stock Enquiry** (`POST /api/enquiries` with `isOutOfStockRequest: true`), preserving customer details without attempting invalid stock reservations or promising restock dates.
- If live server pricing differs from the displayed price at review, `priceNotice` displays the updated authoritative price and requires explicit customer confirmation before submitting.
