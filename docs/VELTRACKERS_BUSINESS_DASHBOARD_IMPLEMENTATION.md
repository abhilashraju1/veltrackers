# VELTRACKERS — Business Dashboard & Reporting (VEL.10B)

- **Component:** `apps/admin/src/components/modules/DashboardModule.tsx`
- **Features:**
  - Period filter (`ALL`, `TODAY`, `7D`, `30D`, `CUSTOM` date range) applied across timestamped datasets (`enquiries`, `orders`, `invoices`, `bookings`, `followUps`, `feedback`).
  - Interactive metric drill-down cards (`Enquiries`, `Open Quotations`, `Active Bookings`, `Pending Follow-ups`, `Upcoming Installations`, `Customers`, `Catalogue & Stock`, `Fleet Units Online`) navigating directly to filtered views.
  - Financial breakdown separating `Quoted Value (All)`, `Confirmed Orders (Paid)`, `Invoiced Total`, `Verified Paid Invoices`, and `Outstanding Unpaid`.
  - Independent status distribution progress bars for Enquiries and Quotations (no fabricated conversion rates per `DEF-H10`).
