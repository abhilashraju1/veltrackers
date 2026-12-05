# VELTRACKERS — Authenticated Fleet Control Centre Implementation (VEL.13A)

- **Components:** `apps/admin/src/components/fleet/FleetControlCentre.tsx` & `apps/admin/src/components/LeafletMapCanvas.tsx`
- **Features:**
  - Map-first white-first layout with compact fleet overview (`Total Vehicles`, `Moving`, `Idle`, `Stopped`, `Stale / Last Known`), searchable/filterable Vehicle Directory on the left, interactive Leaflet map (`Fit Fleet`, `Focus`, `Expand`), and mobile `Map`/`List` toggle.
  - Lazy-loaded via `next/dynamic` (`ssr: false`) in `apps/admin/src/app/page.tsx`, reducing Admin `/` bundle from `36.4 kB` (`140 kB` First Load JS) in VEL.12 to `34.9 kB` (`138 kB` First Load JS) in VEL.13.
  - Safe polling: in-flight request guard, `document.hidden` pause, immediate stop and state clear on `401`/`403`, and `Last Known` labeling on recoverable network failures.
