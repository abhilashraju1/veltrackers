-- Add Personal GPS, Magnetic GPS, EV & Marine trackers to D1 so all catalog links & API queries resolve
INSERT OR IGNORE INTO products (
  id, sku, slug, name, brand, category, item_type, status, unit,
  install_required, certification, in_stock, qty_on_hand, reserved_qty, reorder_point, daily_capacity,
  cost_price, sell_price, was_price, fitting_fee, fitting_minutes, subscription_plan, warranty_months,
  summary, features_json, specs_json, whats_in_box_json, images_json, image_url
) VALUES
(
  'ts-extra-micro-mag-4', 'VT-MM4-01', 'the-micro-magnetic-4-covert-car-asset-tracker',
  'THE MICRO MAGNETIC 4 Covert Car & Asset Tracker', 'TrackerShop', 'Magnetic GPS', 'GOODS', 'ACTIVE', 'pcs',
  0, 'UKCA / CE / RED', 1, 15, 0, 3, 4,
  75, 139, 159, 0, 0, '£9.99–£14.99/mo', 24,
  'Ultra-compact magnetic 4G covert GPS tracker with 30-day battery life and waterproof IP67 casing for cars, trailers, and assets.',
  '["Self-Install Ready","Strong Neodymium Magnet","IP67 Waterproof","Live 4G GPS App"]',
  '{"battery":"30-Day Rechargeable","ipRating":"IP67 Waterproof","network":"4G LTE UK & EU","dimensions":"68 x 40 x 24 mm","compatibleMakes":["Range Rover","Mercedes","Audi","BMW","Ford","Volkswagen","All Vehicles"]}',
  '["Micro Magnetic 4 Tracker","Pre-Installed Multi-Network SIM","USB-C Charging Cable","VELTRACKERS Quick Start Guide"]',
  '["/images/products/magnetic-pod.png"]', '/images/products/magnetic-pod.png'
),
(
  'ts-extra-propod-5', 'VT-PP5-02', 'trackershop-pro-pod-5-magnetic-gps',
  'TrackerShop Pro Pod 5 Magnetic GPS', 'TrackerShop', 'Magnetic GPS', 'GOODS', 'ACTIVE', 'pcs',
  0, 'UKCA / CE / RED', 1, 12, 0, 3, 4,
  95, 169, 189, 0, 0, '£9.99–£14.99/mo', 24,
  'Heavy-duty 180-day magnetic GPS tracker built for plant machinery, trailers, caravans, and commercial fleet assets.',
  '["180-Day Standby Battery","Heavy-Duty Magnet","Tamper & Motion Alerts","IP68 Weatherproof"]',
  '{"battery":"180-Day Long-Life","ipRating":"IP68 Weatherproof","network":"4G LTE UK & EU","dimensions":"110 x 65 x 35 mm","compatibleMakes":["All Vehicles","Plant & Machinery","Trailers"]}',
  '["Pro Pod 5 Magnetic Unit","Pre-Installed Multi-Network SIM","Charging Dock","VELTRACKERS Warranty Card"]',
  '["/images/products/magnetic-pod.png"]', '/images/products/magnetic-pod.png'
),
(
  'ts-extra-dementia-gps', 'VT-PER-DEM-03', 'trackershop-dementia-gps-tracker',
  'TrackerShop Dementia & Elderly SOS GPS Tracker', 'TrackerShop', 'Personal GPS', 'GOODS', 'ACTIVE', 'pcs',
  0, 'UKCA / CE / RED', 1, 10, 0, 2, 4,
  65, 119, 139, 0, 0, '£9.99/mo', 24,
  'Lightweight personal GPS pendant with 1-touch SOS button, safe-zone geofence alerts, and two-way voice calling for elderly care.',
  '["1-Touch SOS Alert","Safe-Zone Geofencing","Two-Way Voice Calling","Fall Detection"]',
  '{"battery":"5-Day Rechargeable","ipRating":"IP65 Splashproof","network":"4G LTE UK & EU","dimensions":"48 x 42 x 15 mm","compatibleMakes":["Personal Care"]}',
  '["Dementia SOS Pendant","Lanyard & Charging Cradle","Pre-Installed SIM","VELTRACKERS Support Guide"]',
  '["/images/products/sos-pendant.png"]', '/images/products/sos-pendant.png'
),
(
  'ts-extra-kids-gps', 'VT-PER-KID-04', 'trackershop-kids-gps-tracker',
  'TrackerShop Kids GPS SOS Tracker', 'TrackerShop', 'Personal GPS', 'GOODS', 'ACTIVE', 'pcs',
  0, 'UKCA / CE / RED', 1, 14, 0, 3, 4,
  55, 99, 119, 0, 0, '£9.99/mo', 24,
  'Compact child-safe GPS locator with school-route geofences, live parent app tracking, and instant SOS emergency button.',
  '["Live Parent App","School Safe-Zone Alerts","SOS Panic Button","Compact & Lightweight"]',
  '{"battery":"4-Day Rechargeable","ipRating":"IP65 Splashproof","network":"4G LTE UK & EU","dimensions":"45 x 38 x 14 mm","compatibleMakes":["Personal Care"]}',
  '["Kids GPS Tracker","Clip & Lanyard","USB Charging Cable","Pre-Installed SIM"]',
  '["/images/products/sos-pendant.png"]', '/images/products/sos-pendant.png'
),
(
  'ts-extra-lone-worker', 'VT-PER-LW-05', 'trackershop-lone-worker-gps-tracker',
  'TrackerShop Lone Worker SOS GPS Tracker', 'TrackerShop', 'Personal GPS', 'GOODS', 'ACTIVE', 'pcs',
  0, 'UKCA / CE / RED', 1, 10, 0, 2, 4,
  72, 129, NULL, 0, 0, '£9.99/mo', 24,
  'BS8484-aligned lone worker personal safety tracker with man-down alert, SOS call button, and live dispatcher map.',
  '["Man-Down Detection","2-Way Emergency Voice","Live Dispatcher Map","IP67 Rugged"]',
  '{"battery":"7-Day Rechargeable","ipRating":"IP67 Rugged","network":"4G LTE UK & EU","dimensions":"52 x 44 x 16 mm","compatibleMakes":["Commercial & Lone Worker"]}',
  '["Lone Worker GPS Unit","Belt Clip & Lanyard","Charging Cradle","Pre-Installed SIM"]',
  '["/images/products/sos-pendant.png"]', '/images/products/sos-pendant.png'
),
(
  'ts-extra-leaflet-gps', 'VT-PER-LD-06', 'trackershop-leaflet-distribution-gps-tracker',
  'TrackerShop Leaflet Distribution GPS Tracker', 'TrackerShop', 'Personal GPS', 'GOODS', 'ACTIVE', 'pcs',
  0, 'UKCA / CE / RED', 1, 10, 0, 2, 4,
  60, 109, NULL, 0, 0, '£9.99/mo', 24,
  'High-precision 5-second breadcrumb GPS logger built for leaflet distribution teams, canvassing audits, and proof-of-delivery.',
  '["5-Second Route Breadcrumbs","365-Day Route Replay","Exportable PDF Proof","Pocket-Sized"]',
  '{"battery":"48-Hour Continuous","ipRating":"IP65","network":"4G LTE UK & EU","dimensions":"50 x 40 x 15 mm","compatibleMakes":["Field Teams"]}',
  '["Distribution GPS Logger","Lanyard & Pouch","USB Charger","Pre-Installed SIM"]',
  '["/images/products/sos-pendant.png"]', '/images/products/sos-pendant.png'
),
(
  'ts-extra-ev-gps', 'VT-FLT-EV-07', 'trackershop-electric-vehicle-ev-gps-tracker',
  'TrackerShop Electric Vehicle (EV) GPS Tracker', 'TrackerShop', 'Fleet & Haulage', 'SERVICE', 'ACTIVE', 'pcs',
  1, 'UKCA / CE / RED', 1, 8, 0, 2, 4,
  115, 219, 249, 80, 60, '£12.99/mo', 36,
  'EV-safe low-draw 4G GPS telematics unit compatible with Tesla, Polestar, BYD, and electric vans with 3-day UK mobile fitting.',
  '["EV Battery-Safe Draw","UK Mobile Fitting Included","Live Fleet Map & API","Geofence & Mileage Reports"]',
  '{"battery":"EV 12V Low-Draw + Backup","ipRating":"Automotive Grade","network":"4G LTE UK & EU","dimensions":"OEM Compact","compatibleMakes":["Tesla","BMW","Mercedes","Audi","Volkswagen","Ford"]}',
  '["EV GPS Telematics Unit","Nationwide Mobile Installation","Pre-Installed SIM","36-Month Warranty"]',
  '["/images/products/ev-telematics.png"]', '/images/products/ev-telematics.png'
),
(
  'ts-extra-marine-gps', 'VT-AST-MAR-08', 'trackershop-vessel-boat-marine-gps-tracker',
  'TrackerShop Vessel & Boat Marine GPS Tracker', 'TrackerShop', 'Asset & Plant', 'GOODS', 'ACTIVE', 'pcs',
  0, 'UKCA / CE / RED', 1, 8, 0, 2, 4,
  99, 179, 199, 0, 0, '£9.99/mo', 24,
  'IP68 waterproof marine GPS tracker for boats, yachts, jet skis, and coastal vessels with anchor-drag geofence alerts.',
  '["IP68 Marine Waterproof","Anchor-Drag Geofence","12V/24V + Internal Battery","UK & EU Coastal Roaming"]',
  '{"battery":"12V/24V + 14-Day Backup","ipRating":"IP68 Marine","network":"4G LTE UK & EU","dimensions":"88 x 54 x 25 mm","compatibleMakes":["Marine & Boats"]}',
  '["Marine GPS Unit","Waterproof Power Loom","Pre-Installed Multi-Network SIM","VELTRACKERS Warranty"]',
  '["/images/products/magnetic-pod.png"]', '/images/products/magnetic-pod.png'
);
