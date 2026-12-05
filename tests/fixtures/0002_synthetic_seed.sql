-- Synthetic Test-Only Fixtures (Fictional Data, Reserved .test Emails)
DELETE FROM bookings WHERE id LIKE 'BK-%';
DELETE FROM quotations WHERE id LIKE 'Q-%';
DELETE FROM orders WHERE id LIKE 'ORD-%';
DELETE FROM installations WHERE id LIKE 'JOB-%';
DELETE FROM invoices WHERE id LIKE 'INV-%';
DELETE FROM customers WHERE id LIKE 'cust-%';
DELETE FROM feedback WHERE id LIKE 'fb-%';
DELETE FROM email_logs WHERE id LIKE 'eml-%';
DELETE FROM products WHERE id LIKE 'prod-custom-%';

INSERT OR REPLACE INTO users (id, email, password, name, role) VALUES
  ('usr-test-owner', 'test-owner@example.test', 'pbkdf2_sha256$100000$cc75380eaf7b3908029076ab422478ea$b790f65fee2f02137c638c7366d8ef892e99fc1faec22ca57f8bac15dc0ebbb7', 'Test Owner Admin', 'OWNER_ADMIN'),
  ('usr-test-platform', 'test-platform@example.test', 'pbkdf2_sha256$100000$29830935fc11eff3d5b60920e038ee4b$afee7980e307a06f19aee50c66a8cf92e5b309b4256182c6e70f97e9d3d590ce', 'Test Platform Admin', 'PLATFORM_ADMIN'),
  ('usr-test-office', 'test-office@example.test', 'pbkdf2_sha256$100000$252482725144c5ec7041c29ed10df778$ddb2c71a3b0c50a8ea9947070ff60dece334185bf423d91990dc31b664564667', 'Test Office Admin', 'OFFICE_ADMIN'),
  ('usr-test-installer', 'test-installer@example.test', 'pbkdf2_sha256$100000$08148fac936e02cef46376224c71c0f2$74ea589307775021668ed16091f556bc7d312facfeb3a98f633720e85131cb6a', 'Test Installer', 'INSTALLER_OWN'),
  ('usr-test-installer2', 'test-installer2@example.test', 'pbkdf2_sha256$100000$08148fac936e02cef46376224c71c0f2$74ea589307775021668ed16091f556bc7d312facfeb3a98f633720e85131cb6a', 'Test Installer Two', 'INSTALLER_OWN'),
  ('usr-test-unknown', 'test-unknown@example.test', 'pbkdf2_sha256$100000$08148fac936e02cef46376224c71c0f2$74ea589307775021668ed16091f556bc7d312facfeb3a98f633720e85131cb6a', 'Test Unknown Role', 'GUEST_UNKNOWN'),
  ('usr-test-legacy', 'test-legacy@example.test', 'plaintext-not-allowed', 'Test Legacy Plaintext User', 'OFFICE_ADMIN');

INSERT OR REPLACE INTO products (
  id, sku, slug, name, brand, category, item_type, status, unit,
  install_required, certification, in_stock, qty_on_hand, reserved_qty, reorder_point, daily_capacity,
  cost_price, sell_price, was_price, fitting_fee, fitting_minutes, subscription_plan, warranty_months,
  summary, features_json, specs_json, whats_in_box_json, images_json, image_url
) VALUES
(
  'test-prod-self', 'TEST-SELF-01', 'test-self-install-tracker',
  'Test Synthetic Self-Install Tracker', 'TestBrand', 'Magnetic GPS', 'GOODS', 'ACTIVE', 'pcs',
  0, 'UKCA / CE / RED', 1, 10, 0, 3, 4,
  70, 149, 179, 0, 0, '£9.99/mo', 24,
  'Synthetic self-install magnetic GPS unit for isolated testing.',
  '["Self-Install Ready","4G LTE"]',
  '{"battery":"30-Day","ipRating":"IP67","network":"4G LTE","dimensions":"68x40x24mm","compatibleMakes":["All Vehicles"]}',
  '["Synthetic Unit","Test SIM"]',
  '["/images/products/asset-tracker.svg"]', '/images/products/asset-tracker.svg'
),
(
  'test-prod-fitted', 'TEST-FIT-01', 'test-fitted-s5-tracker',
  'Test Synthetic Fitted S5 Tracker', 'TestBrand', 'Thatcham S5', 'SERVICE', 'ACTIVE', 'pcs',
  1, 'Thatcham S5 Approved', 1, 8, 0, 2, 4,
  250, 499, NULL, 80, 90, '£12.99/mo', 36,
  'Synthetic professionally fitted S5 tracker for isolated testing.',
  '["UK Mobile Fitting Included","ADR Driver Tags"]',
  '{"battery":"12V Hardwired","ipRating":"Automotive","network":"4G LTE","dimensions":"Compact","compatibleMakes":["Range Rover","BMW","Audi"]}',
  '["Synthetic S5 Unit","Test ADR Tags"]',
  '["/images/products/ghost-immobiliser.png"]', '/images/products/ghost-immobiliser.png'
),
(
  'test-prod-draft', 'TEST-DRAFT-01', 'test-draft-tracker',
  'Test Synthetic Draft Tracker', 'TestBrand', 'Thatcham S7', 'SERVICE', 'DRAFT', 'pcs',
  1, 'Thatcham S7 Approved', 1, 5, 0, 2, 4,
  120, 249, NULL, 80, 60, '£9.99/mo', 24,
  'Synthetic draft product that must remain hidden from public catalogue.',
  '["Draft Only"]',
  '{"battery":"12V","ipRating":"Automotive","network":"4G","dimensions":"Compact","compatibleMakes":["All Vehicles"]}',
  '["Draft Unit"]',
  '["/images/products/dash-cam.svg"]', '/images/products/dash-cam.svg'
),
(
  'test-prod-oos', 'TEST-OOS-01', 'test-out-of-stock-tracker',
  'Test Synthetic Out-of-Stock Tracker', 'TestBrand', 'Fleet & Haulage', 'GOODS', 'ACTIVE', 'pcs',
  0, 'UKCA / CE / RED', 0, 0, 0, 3, 4,
  80, 179, NULL, 0, 0, '£9.99/mo', 24,
  'Synthetic out-of-stock product for backorder enquiry testing.',
  '["Out of Stock Fixture"]',
  '{"battery":"14-Day","ipRating":"IP67","network":"4G LTE","dimensions":"Compact","compatibleMakes":["All Vehicles"]}',
  '["OOS Unit"]',
  '["/images/products/fleet-gateway.svg"]', '/images/products/fleet-gateway.svg'
),
(
  'test-prod-last1', 'TEST-LAST-01', 'test-last-unit-tracker',
  'Test Synthetic Last-Unit Tracker', 'TestBrand', 'Magnetic GPS', 'GOODS', 'ACTIVE', 'pcs',
  0, 'UKCA / CE / RED', 1, 1, 0, 1, 4,
  70, 159, NULL, 0, 0, '£9.99/mo', 24,
  'Synthetic 1-unit product for concurrent stock reservation testing.',
  '["Last Unit Fixture"]',
  '{"battery":"30-Day","ipRating":"IP67","network":"4G LTE","dimensions":"Compact","compatibleMakes":["All Vehicles"]}',
  '["Last Unit"]',
  '["/images/products/asset-tracker.svg"]', '/images/products/asset-tracker.svg'
);

INSERT OR REPLACE INTO installers (id, name, areas, skills, daily_capacity) VALUES
  ('test-inst-01', 'Test Engineer (Synthetic)', 'Testford TD1', 'Thatcham S5/S7', 4),
  ('test-inst-02', 'Test Installer', 'Bradford BD9, Leeds LS1', 'Thatcham S5/S7, Ghost-II', 4),
  ('test-inst-03', 'Test Installer Two', 'Manchester M1, Sheffield S1', 'Fleet & Haulage, S5', 4);

INSERT OR REPLACE INTO customers (id, name, phone, email, postcode, source, vehicles_json) VALUES
  ('test-cust-01', 'Jordan Test', '07700900123', 'jordan.test@example.test', 'TD9 4XX', 'WEBSITE', '["TEST23 VLT"]'),
  ('test-cust-02', 'Morgan Test', '07700900456', 'morgan.test@example.test', 'LS1 4XX', 'WEBSITE', '["TEST24 VLT"]');

INSERT OR REPLACE INTO enquiries (id, customer_id, customer_name, phone, email, channel, vehicle_reg, product_name, score, status, is_out_of_stock_request, created_at) VALUES
  ('test-enq-01', 'test-cust-01', 'Jordan Test', '07700900123', 'jordan.test@example.test', 'WEBSITE', 'TEST23 VLT', 'Test Synthetic Fitted S5 Tracker', 85, 'QUALIFIED', 0, '2026-12-01T10:00:00Z');

INSERT OR REPLACE INTO quotations (id, customer_id, customer_name, channel, contact_target, vehicle_reg, product_name, subtotal, vat, total, status, pay_link, reply_sent_at, last_reply_text) VALUES
  ('TEST-Q-01', 'test-cust-01', 'Jordan Test', 'WEBSITE', 'jordan.test@example.test', 'TEST23 VLT', 'Test Synthetic Fitted S5 Tracker', 415.83, 83.17, 499.00, 'READY', '/quote/TEST-Q-01', NULL, ''),
  ('TEST-Q-02', 'test-cust-02', 'Morgan Test', 'WEBSITE', 'morgan.test@example.test', 'TEST24 VLT', 'Test Synthetic Self-Install Tracker', 124.17, 24.83, 149.00, 'READY', '/quote/TEST-Q-02', NULL, '');

INSERT OR REPLACE INTO bookings (id, quote_id, product_id, product_name, customer_id, customer_name, customer_email, vehicle_reg, installer_id, slot_date, slot_time, status, created_at) VALUES
  ('TEST-BK-01', 'TEST-Q-01', 'test-prod-fitted', 'Test Synthetic Fitted S5 Tracker', 'test-cust-01', 'Jordan Test', 'jordan.test@example.test', 'TEST23 VLT', 'test-inst-01', '2026-12-10', '09:00', 'BOOKED', '2026-12-01T10:05:00Z'),
  ('TEST-BK-02', 'TEST-Q-02', 'test-prod-self', 'Test Synthetic Self-Install Tracker', 'test-cust-02', 'Morgan Test', 'morgan.test@example.test', 'TEST24 VLT', NULL, '2026-12-11', 'Courier', 'BOOKED', '2026-12-01T11:05:00Z');

INSERT OR REPLACE INTO installations (id, customer_name, vehicle_reg, product_name, installer, location, slot, sla_due, status) VALUES
  ('TEST-JOB-01', 'Jordan Test', 'TEST23 VLT', 'Test Synthetic Fitted S5 Tracker', 'Test Installer', 'TD9 4XX', '2026-12-10 09:00', '2026-12-10', 'ASSIGNED'),
  ('TEST-JOB-02', 'Morgan Test', 'TEST24 VLT', 'Test Synthetic Fitted S5 Tracker', 'Test Installer Two', 'LS1 4XX', '2026-12-11 11:30', '2026-12-11', 'ASSIGNED');

INSERT OR REPLACE INTO orders (id, customer_name, product_name, total, payment_method, status, channel, created_at) VALUES
  ('TEST-ORD-01', 'Jordan Test', 'Test Synthetic Fitted S5 Tracker', 499.00, 'Pending Checkout', 'PENDING_PAYMENT', 'WEBSITE', '2026-12-01T10:05:00Z');

INSERT OR REPLACE INTO invoices (id, booking_id, quote_id, customer_name, customer_email, product_name, vehicle_reg, subtotal, vat, total, status, issued_at) VALUES
  ('TEST-INV-01', 'TEST-BK-01', 'TEST-Q-01', 'Jordan Test', 'jordan.test@example.test', 'Test Synthetic Fitted S5 Tracker', 'TEST23 VLT', 415.83, 83.17, 499.00, 'ISSUED', '2026-12-01T10:06:00Z'),
  ('TEST-INV-02', 'TEST-BK-02', 'TEST-Q-02', 'Morgan Test', 'morgan.test@example.test', 'Test Synthetic Self-Install Tracker', 'TEST24 VLT', 124.17, 24.83, 149.00, 'ISSUED', '2026-12-01T11:06:00Z');

INSERT OR REPLACE INTO follow_ups (id, customer_name, channel, due_at, step, status, note) VALUES
  ('test-fu-01', 'Jordan Test', 'WEBSITE', '2026-12-04T09:00:00Z', 'Confirm Slot', 'PENDING', 'Synthetic follow-up');

INSERT OR REPLACE INTO inbox_threads (id, customer_name, channel, handle, quote_id, status, messages_json) VALUES
  ('test-thr-01', 'Jordan Test', 'WEBSITE', 'jordan.test@example.test', 'TEST-Q-01', 'AWAITING_REPLY', '[{"from":"CUSTOMER","text":"Synthetic test enquiry","time":"10:00"}]');

INSERT OR REPLACE INTO trucks (id, unit_code, reg, driver, route, location_name, lat, lng, speed_mph, status, imei, fuel_pct, last_ping) VALUES
  ('test-trk-01', 'TEST-TRK-01', 'TEST 01', 'Test Driver 1', 'Test Corridor M62', 'Test Depot', 53.7950, -1.7590, 52, 'Moving', '999000000000001', 80, 'Test Ping'),
  ('test-trk-02', 'TEST-TRK-02', 'TEST 02', 'Test Driver 2', 'Test Corridor M1', 'Test Hub', 53.8010, -1.5490, 0, 'Idle', '999000000000002', 65, 'Test Ping');

INSERT OR REPLACE INTO truck_locations (id, truck_id, lat, lng, speed_mph, recorded_at) VALUES
  ('test-loc-01', 'test-trk-01', 53.7950, -1.7590, 52, '2026-12-01T10:00:00Z');

INSERT OR REPLACE INTO certificates (id, code, title, issuer, valid_until, scope, badge_color) VALUES
  ('test-cert-01', 'TEST-THATCHAM-S5', 'Test Thatcham S5 Certificate', 'Test Issuer', '2027-12-31', 'Synthetic Scope', 'emerald');
