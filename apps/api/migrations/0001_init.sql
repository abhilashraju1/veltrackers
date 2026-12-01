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
