import * as fs from 'fs';
import * as path from 'path';
import { db, initSchema } from './db';

interface ShopifyProduct {
  id: number;
  title: string;
  handle: string;
  body_html: string;
  vendor: string;
  product_type: string;
  tags: string[];
  variants: Array<{
    sku: string;
    price: string;
    compare_at_price: string | null;
  }>;
  images: Array<{
    src: string;
  }>;
}

function stripHtml(html: string): string {
  return (html || '')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&pound;/g, '£')
    .replace(/\s+/g, ' ')
    .trim();
}

function mapBrand(vendor: string, title: string): string {
  const s = `${vendor} ${title}`.toLowerCase();
  if (s.includes('scorpion')) return 'ScorpionTrack';
  if (s.includes('smartrack')) return 'Smartrack';
  if (s.includes('meta trak') || s.includes('metatrak')) return 'Meta Trak';
  if (s.includes('vodafone')) return 'Vodafone';
  if (s.includes('trackstar')) return 'TrackStar';
  if (s.includes('autowatch') || s.includes('ghost')) return 'Autowatch';
  if (s.includes('road angel') || s.includes('roadangel')) return 'RoadAngel';
  if (s.includes('tracker uk')) return 'Tracker UK';
  return 'TrackerShop';
}

function mapCategory(type: string, title: string): string {
  const s = `${type} ${title}`.toLowerCase();
  if (s.includes('ghost') || s.includes('immobiliser')) return 'Ghost Immobiliser';
  if (s.includes('s5')) return 'Thatcham S5';
  if (s.includes('s7')) return 'Thatcham S7';
  if (s.includes('magnetic') || s.includes('pod') || s.includes('coban')) return 'Magnetic GPS';
  if (s.includes('dementia') || s.includes('kids') || s.includes('lone worker') || s.includes('personal') || s.includes('leaflet')) {
    return 'Personal GPS';
  }
  if (s.includes('obd')) return 'OBD Plug & Play';
  if (s.includes('topup') || s.includes('top-up') || s.includes('credit') || s.includes('sim')) return 'Topup Credits';
  if (s.includes('fleet') || s.includes('hgv') || s.includes('trailer')) return 'Fleet & Haulage';
  if (s.includes('dash cam')) return 'Dash Cam Hardware';
  return 'Asset & Plant';
}

async function downloadImage(url: string, destFile: string): Promise<boolean> {
  if (fs.existsSync(destFile) && fs.statSync(destFile).size > 1000) {
    return true;
  }
  try {
    const res = await fetch(url);
    if (!res.ok) return false;
    const buf = Buffer.from(await res.arrayBuffer());
    fs.writeFileSync(destFile, buf);
    return true;
  } catch {
    return false;
  }
}

async function main() {
  initSchema();

  const imgOutDir = path.resolve(process.cwd(), '../web/public/images/products/synced');
  if (!fs.existsSync(imgOutDir)) {
    fs.mkdirSync(imgOutDir, { recursive: true });
  }

  let allProducts: ShopifyProduct[] = [];
  for (let page = 1; page <= 4; page++) {
    const res = await fetch(`https://www.trackershop-uk.com/products.json?limit=250&page=${page}`);
    if (!res.ok) break;
    const data = (await res.json()) as { products: ShopifyProduct[] };
    if (!data.products || data.products.length === 0) break;
    allProducts = allProducts.concat(data.products);
    if (data.products.length < 250) break;
  }

  // Filter out Front & Rear Dash Cam Installation and Front Only Dash Cam Installation as requested
  const filtered = allProducts.filter((p) => {
    const t = p.title.toLowerCase();
    if (t.includes('front & rear dash cam') || t.includes('front and rear dash cam')) return false;
    if (t.includes('front only dash cam') || t.includes('front facing dash cam')) return false;
    return p.images && p.images.length > 0;
  });

  console.log(`Fetched ${allProducts.length} Shopify products; syncing ${filtered.length} products...`);

  // Clear old placeholder products so the catalog reflects exact synced products + images cleanly
  db.exec('DELETE FROM products');

  const upsert = db.prepare(`
    INSERT INTO products (
      id, sku, slug, name, brand, category, install_required, certification, in_stock,
      cost_price, sell_price, was_price, fitting_fee, fitting_minutes, subscription_plan,
      warranty_months, summary, features_json, specs_json, whats_in_box_json, images_json, image_url
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(slug) DO UPDATE SET
      name = excluded.name,
      brand = excluded.brand,
      category = excluded.category,
      sell_price = excluded.sell_price,
      was_price = excluded.was_price,
      summary = excluded.summary,
      images_json = excluded.images_json,
      image_url = excluded.image_url
  `);

  let syncedCount = 0;
  for (let i = 0; i < filtered.length; i++) {
    const p = filtered[i];
    const variant = p.variants?.[0];
    const price = Number(variant?.price || 149);
    const wasPrice = variant?.compare_at_price ? Number(variant.compare_at_price) : null;
    const brand = mapBrand(p.vendor, p.title);
    const category = mapCategory(p.product_type, p.title);
    const installRequired =
      category === 'Thatcham S5' ||
      category === 'Thatcham S7' ||
      category === 'Ghost Immobiliser' ||
      p.title.toLowerCase().includes('installed') ||
      p.title.toLowerCase().includes('fitting');

    const localImages: string[] = [];
    const imgsToFetch = p.images.slice(0, 6);
    for (let idx = 0; idx < imgsToFetch.length; idx++) {
      const src = imgsToFetch[idx].src;
      const extMatch = src.split('?')[0].match(/\.(jpg|jpeg|png|webp)$/i);
      const ext = extMatch ? extMatch[1].toLowerCase() : 'jpg';
      const fileName = `${p.handle}-${idx + 1}.${ext}`;
      const dest = path.join(imgOutDir, fileName);
      const ok = await downloadImage(src, dest);
      if (ok) {
        localImages.push(`/images/products/synced/${fileName}`);
      }
    }

    if (localImages.length === 0) continue;

    const cleanSummary = stripHtml(p.body_html).slice(0, 260) || `${p.title} supplied by VELTRACKERS.`;
    const sku = (variant?.sku || `VT-TS-${p.id}`).slice(0, 32);

    upsert.run(
      `ts-${p.id}`,
      `${sku}-${i}`,
      p.handle,
      p.title,
      brand,
      category,
      installRequired ? 1 : 0,
      category === 'Ghost Immobiliser'
        ? 'TASSA Approved'
        : category === 'Thatcham S5'
        ? 'Thatcham S5 Approved'
        : category === 'Thatcham S7'
        ? 'Thatcham S7 Approved'
        : 'UKCA / CE / RED',
      price > 0 ? 1 : 0,
      Math.round(price * 0.55),
      price,
      wasPrice && wasPrice > price ? wasPrice : null,
      installRequired ? 80 : 0,
      installRequired ? 75 : 0,
      category === 'Ghost Immobiliser' ? 'No monthly fee' : '£9.99–£14.99/mo',
      installRequired ? 36 : 24,
      cleanSummary,
      JSON.stringify([
        installRequired ? 'UK Mobile Fitting Included' : 'Self-Install Ready',
        category === 'Ghost Immobiliser' ? 'CAN-Bus Stealth PIN' : 'Live 4G GPS Tracking',
        '24/7 UK Support & Warranty',
        'Card, Klarna & Clearpay Available',
      ]),
      JSON.stringify({
        battery: installRequired ? '12V/24V Hardwired + Backup' : 'Rechargeable / OBD-II',
        ipRating: category === 'Magnetic GPS' ? 'IP67 Waterproof' : 'Automotive Grade',
        network: '4G LTE / Multi-Network UK & EU',
        dimensions: 'OEM Compact Spec',
        compatibleMakes: ['Range Rover', 'Mercedes', 'Audi', 'Porsche', 'Toyota', 'Volkswagen', 'Lexus', 'Land Rover', 'Tesla', 'BMW', 'Ford', 'Bentley', 'Jaguar', 'Lotus'],
      }),
      JSON.stringify([
        `${p.title} Hardware Unit`,
        installRequired ? 'Nationwide Mobile Engineer Installation' : 'Pre-Installed Multi-Network SIM',
        'VELTRACKERS Warranty & Support Card',
      ]),
      JSON.stringify(localImages),
      localImages[0],
    );
    syncedCount++;
  }

  console.log(`Synced ${syncedCount} products with exact local images into SQLite!`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
