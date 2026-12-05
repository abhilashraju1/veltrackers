# VELTRACKERS — Admin Login, Shell & Shared Component Library (VEL.10A)

- **Components Created:**
  - `apps/admin/src/lib/types.ts`: Role permission helpers (`isCrmRole`, `isInstallerRole`, `canDeleteProducts`, `canAccessSection`) and domain types.
  - `apps/admin/src/components/ui/AdminUI.tsx`: `PageHeader`, `MetricCard`, `StatusBadge`, `SearchFilterBar`, `TableContainer` (with pagination), `DetailDrawer`, `ConfirmDialog`, `ErrorBanner`, `EmptyState`, `LoadingSkeleton`, `ActivityTimeline`.
  - `apps/admin/src/components/auth/AdminLoginView.tsx`: White-first Staff Sign In screen with explicit labels, password visibility toggle, client validation, loading state, and zero exposed credentials.
  - `apps/admin/src/components/shell/AdminShell.tsx`: White sidebar (`#FFFFFF`) with collapsible desktop toggle, mobile navigation drawer (`Escape` + backdrop close), role-aware module grouping, API health indicator, refresh button, and state-clearing Sign Out.
- **Role Verification:** `OWNER_ADMIN`, `PLATFORM_ADMIN`, and `OFFICE_ADMIN` see authorized CRM/Finance/Operations/CX navigation; `INSTALLER_OWN` sees only `Installations` and skips `/products?includeDraft=true`.
