# VELTRACKERS — Storefront, Fleet Telematics & CRM Platform

Cloudflare Workers + D1 + Next.js (`@opennextjs/cloudflare`) monorepo.

## Project Structure
- `apps/api` — Hono + Zod OpenAPI + Cloudflare D1 Worker (`http://localhost:4500`)
- `apps/web` — Next.js 15 App Router + OpenNext Cloudflare (`http://localhost:3005`)
- `apps/api/migrations` — D1 SQLite migrations & seed data:
  - `0001_init.sql`: Core schema (`products`, `users`, `customers`, `enquiries`, `quotations`, `orders`, `installations`, `follow_ups`, `fleet_trucks`, `certificates`, `audit_logs`, etc.)
  - `0002_seed.sql`: Seed data (130 products, 10 fleet trucks, 4 certificates, CRM sample records, admin user `admin@onine.in` / `password`)
  - `0003_inventory_booking.sql`: Inventory stock/capacity fields + `installers`, `bookings`, `invoices`, `feedback`, `email_logs`

---

## 1. Local Setup & Database

```powershell
# 1. Install dependencies
npm install

# 2. Create & seed local Cloudflare D1 database (runs 0001, 0002, 0003)
npm run d1:migrate:local

# 3. Start Backend API (Terminal 1 - port 4500)
npm run dev:api

# 4. Start Frontend Web App (Terminal 2 - port 3005)
npm run dev:web
```

- **Storefront**: `http://localhost:3005`
- **CRM & Inventory Console**: `http://localhost:3005/crm` (`admin@onine.in` / `password`)
- **API Health**: `http://localhost:4500/api/health`

### Custom Ports
```powershell
# API on custom port (e.g. 5500)
cd apps/api && npx wrangler dev --port 5500

# Web on custom port (e.g. 4000)
cd apps/web && $env:NEXT_PUBLIC_API_URL="http://localhost:5500/api"; npx next dev -p 4000
```

---

## 2. Adding to Git

```bash
git init
git add .
git commit -m "Initial VELTRACKERS commit"
```
(`.gitignore` already excludes `node_modules`, `.next`, `.open-next`, `.wrangler`, `.dev.vars`, and `*.tsbuildinfo`.)

---

## 3. Production Deployment (Cloudflare + Wrangler)

1. **Authenticate Wrangler**:
   ```bash
   npx wrangler login
   ```
2. **Create Remote D1 Database**:
   ```bash
   npx wrangler d1 create veltrackers-db
   ```
   Copy the returned `database_id` into `apps/api/wrangler.jsonc`.
3. **Apply Migrations & Seed to Remote D1**:
   ```bash
   npm run d1:migrate:remote
   ```
4. **Deploy API Worker**:
   ```bash
   npm run deploy:api
   ```
5. **Deploy Web App**:
   Update `NEXT_PUBLIC_API_URL` in `apps/web/wrangler.jsonc` to your deployed API URL (e.g. `https://veltrackers-api.<subdomain>.workers.dev/api`), then run:
   ```bash
   npm run deploy:web
   ```
