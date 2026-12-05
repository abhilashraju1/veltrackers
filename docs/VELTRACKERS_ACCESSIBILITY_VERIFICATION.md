# VELTRACKERS — Accessibility Verification (VEL.14C)

- **Implemented Controls:**
  - `skip-link`, `:focus-visible`, and `@media (prefers-reduced-motion: reduce)` in both `apps/web/src/app/globals.css` and `apps/admin/src/app/globals.css`.
  - `Escape` key closing on drawers/dialogs, explicit form labels, ARIA landmarks (`<nav>`, `<main>`, `role="dialog"`, `role="alert"`, `role="status"`), and non-colour status badges.
- **Limitation:** Automated `axe-core` / Playwright WCAG 2.2 AA scan was not run because those packages are not installed and require separate dependency approval; Edge CDP manual/DOM verification passed with 0 console errors.
