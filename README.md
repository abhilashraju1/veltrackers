# VELTRACKERS — Public Storefront, Admin/CRM & Fleet API Platform

Cloudflare Workers + D1 + Next.js (`@opennextjs/cloudflare`) 3-App Monorepo.

## Project Structure
- `apps/web` — **Public Storefront** (`http://localhost:3005` / `veltrackers.co.uk`) — Products, Vehicles, Booking, Track Booking (`/track`), Quote, Invoice, Feedback (zero admin routes/links)
- `apps/admin` — **Admin & CRM Portal** (`http://localhost:3006` / `admin.veltrackers.co.uk`) — Staff Login, Leads, Orders, Installations, Inventory Console, Live Fleet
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
- **Admin & CRM Portal**: `http://localhost:3006` (sign in with provisioned staff credentials; requires `AUTH_SECRET` in `apps/api/.dev.vars` or Cloudflare Secrets and PBKDF2-migrated staff passwords)
- **API Health**: `http://localhost:4500/api/health`

### Isolated UAT, Dev & Automated Regression Launchers (Windows PowerShell)

Environment build outputs are isolated automatically (`distDir` in `next.config.mjs`: `.next` for Dev/Prod, `.next-test` for Test, `.next-uat` for UAT) so Dev (`4500`/`3005`/`3006`), Test (`4599`/`3095`/`3096`), and UAT (`4699`/`3195`/`3196`) can run simultaneously without overwriting each other's build artifacts:

```powershell
# Start isolated UAT (Web 3195, Admin 3196, API 4699; preserves UAT DB edits)
powershell -ExecutionPolicy Bypass -File scripts/uat-start.ps1

# Stop isolated UAT
powershell -ExecutionPolicy Bypass -File scripts/uat-stop.ps1

# Start / stop normal local development safely (4500/3005/3006)
powershell -ExecutionPolicy Bypass -File scripts/dev-start.ps1
powershell -ExecutionPolicy Bypass -File scripts/dev-stop.ps1

# Run full isolated automated regression suite (after starting Test servers on 4599/3095/3096)
node --test --test-concurrency=1 tests/*.test.mjs

# Open the Final Owner UAT Screenshot Gallery
Start-Process docs\design\vel15-uat\index.html
```

See [docs/VELTRACKERS_OWNER_MANUAL_TESTING_GUIDE.md](docs/VELTRACKERS_OWNER_MANUAL_TESTING_GUIDE.md) for synthetic UAT staff accounts and customer booking walkthroughs.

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
