# VELTRACKERS — Admin Bookings, Orders, Finance & Preserved Operations (VEL.10E)

- **Components:**
  - `apps/admin/src/components/modules/BookingsOrdersFinanceModule.tsx`: `BookingsModule`, `OrdersModule`, `PaymentsModule` (idempotent `POST /api/payments/confirm` with `ConfirmDialog`), `InvoicesModule` (documenting `DEF-H10`/`DEC-15` where installation-generated unpaid invoices lack `booking_id`/`quote_id`), `NotificationsModule` (`LOGGED_ONLY` semantics per `DEC-07`), and `FeedbackModule` (unbiased display of all ratings `1`–`5` per `DEF-U13`).
  - `apps/admin/src/components/modules/PreservedOperationsModule.tsx`: Preserved `InventoryPreservedModule` (role-aware delete button), `InstallationsPreservedModule` (`INSTALLER_OWN` restricted vs admin dispatch), and `FleetPreservedModule` (`FleetLiveMap`).
