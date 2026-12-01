/**
 * Reusable Catalog Importer for VELTRACKERS
 * Usage: npx tsx src/import-catalog.ts path/to/catalog.json
 * Upserts products, multi-image arrays, specs, wasPrice, and whatsInBox into SQLite.
 */
import * as fs from 'fs';
import * as path from 'path';
import { db, initSchema } from './db';

interface ImportItem {
  sku: string;
  slug: string;
  name: string;
  brand: string;
  category: string;
  installRequired: boolean;
  certification: string;
  inStock?: boolean;
  costPrice?: number;
  sellPrice: number;
  wasPrice?: number;
  fittingFee?: number;
  fittingMinutes?: number;
  subscriptionPlan?: string;
  warrantyMonths?: number;
  summary: string;
  features?: string[];
  specs?: Record<string, any>;
  whatsInBox?: string[];
  images?: string[];
  imageUrl: string;
}

const fileArg = process.argv[2];
if (!fileArg) {
  console.log('Usage: npx tsx src/import-catalog.ts <path-to-catalog.json>');
  process.exit(0);
}

const fullPath = path.resolve(process.cwd(), fileArg);
const raw = JSON.parse(fs.readFileSync(fullPath, 'utf-8')) as ImportItem[];

initSchema();

const upsert = db.prepare(`
  INSERT INTO products (
    id, sku, slug, name, brand, category, install_required, certification, in_stock,
    cost_price, sell_price, was_price, fitting_fee, fitting_minutes, subscription_plan,
    warranty_months, summary, features_json, specs_json, whats_in_box_json, images_json, image_url
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  ON CONFLICT(sku) DO UPDATE SET
    name = excluded.name,
    sell_price = excluded.sell_price,
    was_price = excluded.was_price,
    in_stock = excluded.in_stock,
    summary = excluded.summary,
    features_json = excluded.features_json,
    specs_json = excluded.specs_json,
    whats_in_box_json = excluded.whats_in_box_json,
    images_json = excluded.images_json,
    image_url = excluded.image_url
`);

for (const item of raw) {
  upsert.run(
    `imp-${item.sku}`,
    item.sku,
    item.slug,
    item.name,
    item.brand,
    item.category,
    item.installRequired ? 1 : 0,
    item.certification,
    item.inStock !== false ? 1 : 0,
    item.costPrice ?? Math.round(item.sellPrice * 0.55),
    item.sellPrice,
    item.wasPrice ?? null,
    item.fittingFee ?? 0,
    item.fittingMinutes ?? 0,
    item.subscriptionPlan ?? 'No monthly fee',
    item.warrantyMonths ?? 24,
    item.summary,
    JSON.stringify(item.features || []),
    JSON.stringify(item.specs || {}),
    JSON.stringify(item.whatsInBox || []),
    JSON.stringify(item.images || [item.imageUrl]),
    item.imageUrl,
  );
}

console.log(`Imported/updated ${raw.length} products into SQLite.`);
