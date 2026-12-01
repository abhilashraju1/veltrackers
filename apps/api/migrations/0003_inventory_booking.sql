-- Phase 1-3: Inventory, Capacity, Installers, Bookings, Invoices, Journey Emails & Social Feedback

ALTER TABLE products ADD COLUMN item_type TEXT NOT NULL DEFAULT 'GOODS';
ALTER TABLE products ADD COLUMN status TEXT NOT NULL DEFAULT 'ACTIVE';
ALTER TABLE products ADD COLUMN unit TEXT NOT NULL DEFAULT 'pcs';
ALTER TABLE products ADD COLUMN qty_on_hand INTEGER NOT NULL DEFAULT 12;
ALTER TABLE products ADD COLUMN reserved_qty INTEGER NOT NULL DEFAULT 0;
ALTER TABLE products ADD COLUMN reorder_point INTEGER NOT NULL DEFAULT 3;
ALTER TABLE products ADD COLUMN daily_capacity INTEGER NOT NULL DEFAULT 4;

UPDATE products SET item_type = 'BUNDLE' WHERE LOWER(name) LIKE '%bundle%';
UPDATE products SET item_type = 'SERVICE' WHERE install_required = 1 AND item_type = 'GOODS';
UPDATE products SET qty_on_hand = 0 WHERE in_stock = 0;

CREATE TABLE IF NOT EXISTS installers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  areas TEXT NOT NULL,
  skills TEXT NOT NULL,
  daily_capacity INTEGER NOT NULL DEFAULT 4
);

INSERT OR IGNORE INTO installers (id, name, areas, skills, daily_capacity) VALUES
  ('inst-hassan', 'Hassan (Own Engineer)', 'Bradford, Leeds, Halifax, Wakefield', 'Thatcham S5/S7, Ghost-II, Fleet 4G', 4),
  ('inst-bilal', 'Bilal (West Yorkshire Mobile)', 'Bradford, Huddersfield, Manchester', 'ScorpionTrack, Smartrack, Ghost-3', 4),
  ('inst-partner', 'UK Nationwide Partner Network', 'All UK Postcodes', 'Thatcham S5/S7, CAN-PHANTOM', 6);

CREATE TABLE IF NOT EXISTS bookings (
  id TEXT PRIMARY KEY,
  quote_id TEXT NOT NULL,
  product_id TEXT NOT NULL,
  product_name TEXT NOT NULL,
  customer_id TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  vehicle_reg TEXT NOT NULL,
  installer_id TEXT,
  slot_date TEXT NOT NULL,
  slot_time TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'BOOKED',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS invoices (
  id TEXT PRIMARY KEY,
  booking_id TEXT,
  quote_id TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  product_name TEXT NOT NULL,
  vehicle_reg TEXT NOT NULL,
  subtotal REAL NOT NULL,
  vat REAL NOT NULL,
  total REAL NOT NULL,
  status TEXT NOT NULL DEFAULT 'ISSUED',
  issued_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS feedback (
  id TEXT PRIMARY KEY,
  booking_id TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  rating INTEGER NOT NULL,
  comment TEXT NOT NULL,
  social_channel TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS email_logs (
  id TEXT PRIMARY KEY,
  to_email TEXT NOT NULL,
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  type TEXT NOT NULL,
  sent_at TEXT NOT NULL
);
