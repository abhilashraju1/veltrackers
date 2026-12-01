import * as fs from 'fs';
import * as path from 'path';
import { initialDb, Product, TruckTelemetry, CertificateItem } from './data/seed';

// Node 22 built-in SQLite (zero native build tools required)
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { DatabaseSync } = require('node:sqlite') as { DatabaseSync: new (file: string) => any };

const dbDir = path.join(process.cwd(), 'data');
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

export const DB_FILE = path.join(dbDir, 'VELTRACKERS.db');
export const db = new DatabaseSync(DB_FILE);

export function initSchema() {
  db.exec(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      name TEXT NOT NULL,
      role TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      sku TEXT UNIQUE NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      brand TEXT NOT NULL,
      category TEXT NOT NULL,
      install_required INTEGER NOT NULL,
      certification TEXT NOT NULL,
      in_stock INTEGER NOT NULL,
      cost_price REAL NOT NULL,
      sell_price REAL NOT NULL,
      was_price REAL,
      fitting_fee REAL NOT NULL,
      fitting_minutes INTEGER NOT NULL,
      subscription_plan TEXT NOT NULL,
      warranty_months INTEGER NOT NULL,
      summary TEXT NOT NULL,
      features_json TEXT NOT NULL,
      specs_json TEXT NOT NULL,
      whats_in_box_json TEXT NOT NULL DEFAULT '[]',
      images_json TEXT NOT NULL DEFAULT '[]',
      image_url TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS trucks (
      id TEXT PRIMARY KEY,
      unit_code TEXT NOT NULL,
      reg TEXT NOT NULL,
      driver TEXT NOT NULL,
      route TEXT NOT NULL,
      location_name TEXT NOT NULL,
      lat REAL NOT NULL,
      lng REAL NOT NULL,
      speed_mph INTEGER NOT NULL,
      status TEXT NOT NULL,
      imei TEXT NOT NULL,
      fuel_pct INTEGER NOT NULL,
      last_ping TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS truck_locations (
      id TEXT PRIMARY KEY,
      truck_id TEXT NOT NULL,
      lat REAL NOT NULL,
      lng REAL NOT NULL,
      speed_mph INTEGER NOT NULL,
      recorded_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS certificates (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL,
      title TEXT NOT NULL,
      issuer TEXT NOT NULL,
      valid_until TEXT NOT NULL,
      scope TEXT NOT NULL,
      badge_color TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS customers (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL,
      postcode TEXT NOT NULL,
      source TEXT NOT NULL,
      vehicles_json TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS enquiries (
      id TEXT PRIMARY KEY,
      customer_id TEXT NOT NULL,
      customer_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL,
      channel TEXT NOT NULL,
      vehicle_reg TEXT NOT NULL,
      product_name TEXT NOT NULL,
      score INTEGER NOT NULL,
      status TEXT NOT NULL,
      is_out_of_stock_request INTEGER NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS follow_ups (
      id TEXT PRIMARY KEY,
      customer_name TEXT NOT NULL,
      channel TEXT NOT NULL,
      due_at TEXT NOT NULL,
      step TEXT NOT NULL,
      status TEXT NOT NULL,
      note TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS quotations (
      id TEXT PRIMARY KEY,
      customer_id TEXT NOT NULL,
      customer_name TEXT NOT NULL,
      channel TEXT NOT NULL,
      contact_target TEXT NOT NULL,
      vehicle_reg TEXT NOT NULL,
      product_name TEXT NOT NULL,
      subtotal REAL NOT NULL,
      vat REAL NOT NULL,
      total REAL NOT NULL,
      status TEXT NOT NULL,
      pay_link TEXT NOT NULL,
      reply_sent_at TEXT,
      last_reply_text TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      customer_name TEXT NOT NULL,
      product_name TEXT NOT NULL,
      total REAL NOT NULL,
      payment_method TEXT NOT NULL,
      status TEXT NOT NULL,
      channel TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS installations (
      id TEXT PRIMARY KEY,
      customer_name TEXT NOT NULL,
      vehicle_reg TEXT NOT NULL,
      product_name TEXT NOT NULL,
      installer TEXT NOT NULL,
      location TEXT NOT NULL,
      slot TEXT NOT NULL,
      sla_due TEXT NOT NULL,
      status TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS inbox_threads (
      id TEXT PRIMARY KEY,
      customer_name TEXT NOT NULL,
      channel TEXT NOT NULL,
      handle TEXT NOT NULL,
      quote_id TEXT NOT NULL,
      status TEXT NOT NULL,
      messages_json TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      actor TEXT NOT NULL,
      action TEXT NOT NULL,
      entity TEXT NOT NULL,
      detail TEXT NOT NULL,
      time TEXT NOT NULL
    );
  `);

  const prodCols = db.prepare("PRAGMA table_info(products)").all() as Array<{ name: string }>;
  if (!prodCols.some((c) => c.name === 'specs_json')) {
    db.exec("ALTER TABLE products ADD COLUMN specs_json TEXT NOT NULL DEFAULT '{}'");
  }
  if (!prodCols.some((c) => c.name === 'images_json')) {
    db.exec("ALTER TABLE products ADD COLUMN images_json TEXT NOT NULL DEFAULT '[]'");
  }
  if (!prodCols.some((c) => c.name === 'was_price')) {
    db.exec('ALTER TABLE products ADD COLUMN was_price REAL');
  }
  if (!prodCols.some((c) => c.name === 'whats_in_box_json')) {
    db.exec("ALTER TABLE products ADD COLUMN whats_in_box_json TEXT NOT NULL DEFAULT '[]'");
  }
}

export function seedDatabase(force = false) {
  initSchema();
  const countRow = db.prepare('SELECT COUNT(*) as cnt FROM products').get() as { cnt: number };
  if (countRow.cnt > 0 && !force) {
    return { seeded: false, products: countRow.cnt };
  }

  if (force) {
    db.exec(`
      DELETE FROM users;
      DELETE FROM products;
      DELETE FROM trucks;
      DELETE FROM truck_locations;
      DELETE FROM certificates;
      DELETE FROM customers;
      DELETE FROM enquiries;
      DELETE FROM follow_ups;
      DELETE FROM quotations;
      DELETE FROM orders;
      DELETE FROM installations;
      DELETE FROM inbox_threads;
      DELETE FROM audit_logs;
    `);
  }

  const insUser = db.prepare('INSERT INTO users (id, email, password, name, role) VALUES (?, ?, ?, ?, ?)');
  for (const u of initialDb.users) {
    insUser.run(u.id, u.email, u.password, u.name, u.role);
  }

  const insProd = db.prepare(`
    INSERT INTO products (
      id, sku, slug, name, brand, category, install_required, certification, in_stock,
      cost_price, sell_price, was_price, fitting_fee, fitting_minutes, subscription_plan,
      warranty_months, summary, features_json, specs_json, whats_in_box_json, images_json, image_url
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const p of initialDb.products) {
    insProd.run(
      p.id,
      p.sku,
      p.slug,
      p.name,
      p.brand,
      p.category,
      p.installRequired ? 1 : 0,
      p.certification,
      p.inStock ? 1 : 0,
      p.costPrice,
      p.sellPrice,
      p.wasPrice ?? null,
      p.fittingFee,
      p.fittingMinutes,
      p.subscriptionPlan,
      p.warrantyMonths,
      p.summary,
      JSON.stringify(p.features),
      JSON.stringify(p.specs),
      JSON.stringify(p.whatsInBox || []),
      JSON.stringify(p.images || [p.imageUrl]),
      p.imageUrl,
    );
  }

  const insTruck = db.prepare(`
    INSERT INTO trucks (id, unit_code, reg, driver, route, location_name, lat, lng, speed_mph, status, imei, fuel_pct, last_ping)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insLoc = db.prepare(`
    INSERT INTO truck_locations (id, truck_id, lat, lng, speed_mph, recorded_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  for (const t of initialDb.trucks) {
    insTruck.run(t.id, t.unitCode, t.reg, t.driver, t.route, t.locationName, t.lat, t.lng, t.speedMph, t.status, t.imei, t.fuelPct, t.lastPing);
    // Seed 4 historical breadcrumb points leading to current position
    for (let step = 3; step >= 0; step--) {
      insLoc.run(
        `loc-${t.id}-${step}`,
        t.id,
        Number((t.lat - step * 0.018).toFixed(4)),
        Number((t.lng - step * 0.024).toFixed(4)),
        t.status === 'Moving' ? Math.max(40, t.speedMph - step * 2) : 0,
        new Date(Date.now() - step * 180000).toISOString(),
      );
    }
  }

  const insCert = db.prepare('INSERT INTO certificates (id, code, title, issuer, valid_until, scope, badge_color) VALUES (?, ?, ?, ?, ?, ?, ?)');
  for (const c of initialDb.certificates) {
    insCert.run(c.id, c.code, c.title, c.issuer, c.validUntil, c.scope, c.badgeColor);
  }

  const insCust = db.prepare('INSERT INTO customers (id, name, phone, email, postcode, source, vehicles_json) VALUES (?, ?, ?, ?, ?, ?, ?)');
  for (const c of initialDb.customers) {
    insCust.run(c.id, c.name, c.phone, c.email, c.postcode, c.source, JSON.stringify(c.vehicles));
  }

  const insEnq = db.prepare(`
    INSERT INTO enquiries (id, customer_id, customer_name, phone, email, channel, vehicle_reg, product_name, score, status, is_out_of_stock_request, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const e of initialDb.enquiries) {
    insEnq.run(e.id, e.customerId, e.customerName, e.phone, e.email, e.channel, e.vehicleReg, e.productName, e.score, e.status, e.isOutOfStockRequest ? 1 : 0, e.createdAt);
  }

  const insFu = db.prepare('INSERT INTO follow_ups (id, customer_name, channel, due_at, step, status, note) VALUES (?, ?, ?, ?, ?, ?, ?)');
  for (const f of initialDb.followUps) {
    insFu.run(f.id, f.customerName, f.channel, f.dueAt, f.step, f.status, f.note);
  }

  const insQuote = db.prepare(`
    INSERT INTO quotations (id, customer_id, customer_name, channel, contact_target, vehicle_reg, product_name, subtotal, vat, total, status, pay_link, reply_sent_at, last_reply_text)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const q of initialDb.quotations) {
    insQuote.run(q.id, q.customerId, q.customerName, q.channel, q.contactTarget, q.vehicleReg, q.productName, q.subtotal, q.vat, q.total, q.status, q.payLink, q.replySentAt, q.lastReplyText);
  }

  const insOrder = db.prepare('INSERT INTO orders (id, customer_name, product_name, total, payment_method, status, channel, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
  for (const o of initialDb.orders) {
    insOrder.run(o.id, o.customerName, o.productName, o.total, o.paymentMethod, o.status, o.channel, o.createdAt);
  }

  const insInst = db.prepare('INSERT INTO installations (id, customer_name, vehicle_reg, product_name, installer, location, slot, sla_due, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
  for (const j of initialDb.installations) {
    insInst.run(j.id, j.customerName, j.vehicleReg, j.productName, j.installer, j.location, j.slot, j.slaDue, j.status);
  }

  const insInbox = db.prepare('INSERT INTO inbox_threads (id, customer_name, channel, handle, quote_id, status, messages_json) VALUES (?, ?, ?, ?, ?, ?, ?)');
  for (const t of initialDb.inboxThreads) {
    insInbox.run(t.id, t.customerName, t.channel, t.handle, t.quoteId, t.status, JSON.stringify(t.messages));
  }

  const insAudit = db.prepare('INSERT INTO audit_logs (id, actor, action, entity, detail, time) VALUES (?, ?, ?, ?, ?, ?)');
  for (const a of initialDb.auditLogs) {
    insAudit.run(a.id, a.actor, a.action, a.entity, a.detail, a.time);
  }

  return { seeded: true, products: initialDb.products.length };
}

export function mapProductRow(row: any): Product {
  return {
    id: row.id,
    sku: row.sku,
    slug: row.slug,
    name: row.name,
    brand: row.brand,
    category: row.category,
    installRequired: Boolean(row.install_required),
    certification: row.certification,
    inStock: Boolean(row.in_stock),
    costPrice: row.cost_price,
    sellPrice: row.sell_price,
    wasPrice: row.was_price ?? undefined,
    fittingFee: row.fitting_fee,
    fittingMinutes: row.fitting_minutes,
    subscriptionPlan: row.subscription_plan,
    warrantyMonths: row.warranty_months,
    summary: row.summary,
    features: JSON.parse(row.features_json),
    specs: row.specs_json ? JSON.parse(row.specs_json) : undefined,
    whatsInBox: row.whats_in_box_json ? JSON.parse(row.whats_in_box_json) : [],
    images: row.images_json ? JSON.parse(row.images_json) : [row.image_url],
    imageUrl: row.image_url,
  };
}

export function mapTruckRow(row: any): TruckTelemetry {
  return {
    id: row.id,
    unitCode: row.unit_code,
    reg: row.reg,
    driver: row.driver,
    route: row.route,
    locationName: row.location_name,
    lat: row.lat,
    lng: row.lng,
    speedMph: row.speed_mph,
    status: row.status,
    imei: row.imei,
    fuelPct: row.fuel_pct,
    lastPing: row.last_ping,
  };
}

export function mapCertRow(row: any): CertificateItem {
  return {
    id: row.id,
    code: row.code,
    title: row.title,
    issuer: row.issuer,
    validUntil: row.valid_until,
    scope: row.scope,
    badgeColor: row.badge_color,
  };
}

export function addAudit(actor: string, action: string, entity: string, detail: string) {
  db.prepare('INSERT INTO audit_logs (id, actor, action, entity, detail, time) VALUES (?, ?, ?, ?, ?, ?)').run(
    `aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    actor,
    action,
    entity,
    detail,
    new Date().toISOString(),
  );
}
