# VELTRACKERS — Public Storefront, Admin/CRM & Fleet API Platform

Cloudflare Workers + D1 + Next.js (`@opennextjs/cloudflare`) 3-App Monorepo.

## Project Structure
- `apps/web` — **Public Storefront** (`http://localhost:3005` / `veltrackers.co.uk`) — Products, Vehicles, Booking, Track Booking (`/track`), Quote, Invoice, Feedback (zero admin routes/links)
- `apps/admin` — **Admin & CRM Portal** (`http://localhost:3006` / `admin.veltrackers.co.uk`) — Staff Login (`admin@onine.in` / `password`), Leads, Orders, Installations, Inventory Console, Live Fleet
- `apps/api` — **Hono + Cloudflare D1 Backend API** (`http://localhost:4500` / `api.veltrackers.co.uk`) — Shared REST API with HMAC-SHA256 admin auth & `DRAFT` product filtering
- `apps/api/migrations` — D1 SQLite migrations & seed data (`0001_init.sql`, `0002_seed.sql`, `0003_inventory_booking.sql`)

---

## 1. Local Setup & Database

```powershell
# 1. Install dependencies for all 3 workspaces
npm install

# 2. Create & seed local Cloudflare D1 database
npm run d1:migrate:local

# 3. Start Backend API (Terminal 1 - port 4500)
npm run dev:api

# 4. Start Public Website (Terminal 2 - port 3005)
npm run dev:web

# 5. Start Admin & CRM Portal (Terminal 3 - port 3006)
npm run dev:admin
```

- **Public Storefront**: `http://localhost:3005` (Booking tracker: `http://localhost:3005/track`)
- **Admin & CRM Portal**: `http://localhost:3006` (`admin@onine.in` / `password`)
- **API Health**: `http://localhost:4500/api/health`

### Local Cloudflare Worker Preview (Optional)
```powershell
npm run build:api
npm run preview:web    # Builds & runs web Worker via Wrangler on port 3005
npm run preview:admin  # Builds & runs admin Worker via Wrangler on port 3006
```

---

## 2. Adding to Git

```bash
git init
git add .
git commit -m "Initial VELTRACKERS 3-app commit"
```

---

## 3. Production Deployment (Cloudflare + Wrangler)

All 3 Workers + D1 deploy under **one Cloudflare account** and **one domain** (using subdomains):

1. **Authenticate Wrangler**: `npx wrangler login`
2. **Create Remote D1 Database**: `npx wrangler d1 create veltrackers-db` and set `database_id` in `apps/api/wrangler.jsonc`.
3. **Apply Migrations & Seed to Remote D1**: `npm run d1:migrate:remote`
4. **Configure API Secrets/Vars** in `apps/api/wrangler.jsonc` (or `wrangler secret put`):
   - `ALLOWED_ORIGINS`: `https://veltrackers.co.uk,https://admin.veltrackers.co.uk`
   - `AUTH_SECRET`: strong random secret string
5. **Deploy API**: `npm run deploy:api`
6. **Deploy Public Web & Admin**:
   - Update `NEXT_PUBLIC_API_URL` in `apps/web/wrangler.jsonc` and `apps/admin/wrangler.jsonc` (and `NEXT_PUBLIC_WEB_URL` in `apps/admin/wrangler.jsonc`), then run:
   ```bash
   npm run deploy:web
   npm run deploy:admin
   ```
