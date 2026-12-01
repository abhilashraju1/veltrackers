# Cloudflare Workers & D1 Deployment Guide (VELTRACKERS)

This project is pre-configured for **Cloudflare Workers + Cloudflare D1 + Next.js (`@opennextjs/cloudflare`)** using **Wrangler**.

---

## 1. Cloudflare Workers & Config Files

| Component | Worker Name | Config File | Entry / Build Output |
|---|---|---|---|
| **Backend API** | `veltrackers-api` | `apps/api/wrangler.jsonc` | `apps/api/src/worker.ts` |
| **Frontend Web** | `veltrackers-web` | `apps/web/wrangler.jsonc` | `apps/web/.open-next/worker.js` + `ASSETS` |

---

## 2. Cloudflare D1 Database Information

- **Binding Name**: `DB`
- **Database Name**: `veltrackers-db`
- **Migrations Directory**: `apps/api/migrations`
- **Migration Files** (executed in order):
  1. `0001_init.sql` — Core schema (`users`, `products`, `customers`, `enquiries`, `quotations`, `orders`, `installations`, `follow_ups`, `inbox_threads`, `fleet_trucks`, `certificates`, `audit_logs`)
  2. `0002_seed.sql` — Initial data (130 products, 10 fleet trucks, 4 certificates, CRM sample records, and 5 staff users)
  3. `0003_inventory_booking.sql` — Inventory stock/capacity columns + `installers` (3 seeded engineers), `bookings`, `invoices`, `feedback`, `email_logs`

### Default Seeded Staff Logins (`/crm`)
| Email | Password | Role |
|---|---|---|
| `admin@onine.in` | `password` | `OWNER_ADMIN` |
| `naeem@veltrackers.co.uk` | `password` | `OWNER_ADMIN` |
| `vikas@veltrackers.co.uk` | `password` | `PLATFORM_ADMIN` |
| `william@veltrackers.co.uk` | `password` | `OFFICE_ADMIN` |
| `hassan@veltrackers.co.uk` | `password` | `INSTALLER_OWN` |

*(Change these passwords in D1 or before public launch.)*

---

## 3. Production Deployment Steps

### Step 1: Install Dependencies & Login to Cloudflare
```bash
npm install
npx wrangler login
```

### Step 2: Create Remote D1 Database
```bash
npx wrangler d1 create veltrackers-db
```
Copy the `database_id` from the output and replace the placeholder `"00000000-0000-0000-0000-000000000000"` in **`apps/api/wrangler.jsonc`**:
```jsonc
"d1_databases": [
  {
    "binding": "DB",
    "database_name": "veltrackers-db",
    "database_id": "<YOUR_CLOUDFLARE_D1_DATABASE_ID>",
    "migrations_dir": "migrations"
  }
]
```

### Step 3: Apply D1 Migrations & Seed Data to Remote DB
```bash
npm run d1:migrate:remote
```

### Step 4: Deploy Backend API Worker
```bash
npm run deploy:api
```
Note the deployed Worker URL (e.g. `https://veltrackers-api.<your-subdomain>.workers.dev`).

### Step 5: Point Frontend to Live API & Deploy Web Worker
Update `NEXT_PUBLIC_API_URL` in **`apps/web/wrangler.jsonc`**:
```jsonc
"vars": {
  "NEXT_PUBLIC_API_URL": "https://veltrackers-api.<your-subdomain>.workers.dev/api"
}
```
Then build and deploy the Next.js OpenNext Worker:
```bash
npm run deploy:web
```

---

## 4. Post-Deploy Verification
1. `GET https://<your-api-url>/api/health` → returns `{ "status": "ok", "database": "cloudflare-d1" }`.
2. Open `https://<your-web-url>/products` → confirm all 130+ products & images load.
3. Open `https://<your-web-url>/crm` → sign in and verify live D1 data & Inventory Console.
