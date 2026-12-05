# VELTRACKERS — SEO & Structured Data Implementation (VEL.14D)

- **Robots & Sitemap (`apps/web/src/app/robots.ts`, `sitemap.ts`):**
  - Non-production/localhost environments disallow indexing and omit localhost sitemap URLs.
  - Production configuration (`NEXT_PUBLIC_SITE_URL`) disallows `/crm`, `/track`, `/quote/`, `/invoice/`, `/feedback/` and excludes `DRAFT` and synthetic (`test-*`, `prod-custom-*`) products from `/sitemap.xml`.
- **Private Route Indexing Protection:** `robots: { index: false, follow: false }` applied to `/track`, `/quote/[id]`, `/invoice/[id]`, `/feedback/[id]`, `/crm`, and `apps/admin`.
- **Product JSON-LD (`apps/web/src/app/products/[slug]/page.tsx`):** Verified `@type: "Product"`, `priceCurrency: "GBP"`, `InStock`/`OutOfStock`, zero `costPrice`, zero `aggregateRating`, and zero `localhost:3005` fallback URLs (`tests/seo-security.test.mjs` `SEO-01`–`SEO-03` PASS).
- **Pending Decision:** Canonical production domain (`NEXT_PUBLIC_SITE_URL`) remains pending owner confirmation for VEL.15.
