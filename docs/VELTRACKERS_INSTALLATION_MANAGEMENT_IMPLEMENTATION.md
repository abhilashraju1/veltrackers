# VELTRACKERS — Installation Management & Calendar Implementation (VEL.12A)

- **Components:** `apps/admin/src/components/installations/InstallationsAdminModule.tsx` & `InstallationCalendar.tsx`
- **Features:**
  - Interactive installation dashboard (`Total Installations`, `Unassigned Jobs`, `Active / In Progress`, `Completed Jobs`) with drill-down filtering.
  - Read-only white-first Appointment Calendar supporting `Day`, `Week`, and `Month` views, `Today` / `<` / `>` navigation, status & engineer filters, and UK local time display.
  - Searchable, filterable, paginated installation directory and `DetailDrawer` with progress timeline backed strictly by existing records.
