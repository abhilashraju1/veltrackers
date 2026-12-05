# VELTRACKERS — Professionally Fitted Booking Workflow (VEL.08B)

**Document ID:** VEL-DOC-34  
**Phase:** VEL.08B — Professionally Fitted Guided Booking  

---

## 1. Six-Stage Fitted Journey (`installRequired === true`)

1. **Step 1 — Vehicle & Product:** Confirms selected product, manual vehicle category, optional make/model, and required UK vehicle registration (`BD23 KLP` format validation). `DEC-04` automatic DVLA lookup remains pending.
2. **Step 2 — Package Configuration:** Accessible package selection (`std`, `s7`, `s5`, `3yr`) with separate one-time and recurring/subscription details.
3. **Step 3 — Installation Appointment:** Installation postcode validation, optional address notes, live `GET /api/availability?productId=...&date=...` slot picker, retry control, and `"Request Quote Only"` option. HTTP `409` conflicts refresh slots, preserve entered data, and return the customer to Step 3.
4. **Step 4 — Customer Details:** Name, telephone/WhatsApp, email, preferred channel, and notes with field-level validation.
5. **Step 5 — Review & Quotation:** Full summary with `Edit` links back to Steps 1–4 and pre-submit live price/stock revalidation.
6. **Step 6 — Confirmation & Tracking:** Displays `bookingId`, `quoteId`, requested slot, `Pending Payment` status, honest `:LOG_ONLY` notification notice (`DEC-07`), and tokenized `/quote/[id]` and `/track` links.
