# VELTRACKERS — Mobile-First Installer Workspace (VEL.12C)

- **Component:** `apps/admin/src/components/installations/InstallerWorkspaceModule.tsx`
- **Features:**
  - Role-restricted to `INSTALLER_OWN` via `isInstallerRole(user.role)` in `apps/admin/src/app/page.tsx` and enforced server-side in `/api/crm/overview`, `PATCH /api/installations/{id}`, and `PATCH /api/installations/{id}/finish`.
  - Mobile-first `360px`/`390px` job cards with large touch targets (`min-h-[44px]`), status filter pills, `Start Job` (`IN_PROGRESS`), `Complete Job` (`ConfirmDialog`), and `DetailDrawer` with job timeline.
  - Fails safely (`403`) if multiple `INSTALLER_OWN` users share the same name (`DEC-15` pending).
