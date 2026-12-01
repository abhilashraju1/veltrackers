export interface ProductSpecs {
  battery: string;
  ipRating: string;
  network: string;
  dimensions: string;
  compatibleMakes: string[];
}

export interface Product {
  id: string;
  sku: string;
  slug: string;
  name: string;
  brand:
    | 'ScorpionTrack'
    | 'Smartrack'
    | 'Tracker UK'
    | 'Meta Trak'
    | 'Vodafone'
    | 'TrackStar'
    | 'RoadAngel'
    | 'Autowatch'
    | 'TrackerShop'
    | 'VehicleSecure';
  category:
    | 'Thatcham S5'
    | 'Thatcham S7'
    | 'Ghost Immobiliser'
    | 'Fleet & Haulage'
    | 'Magnetic GPS'
    | 'Personal GPS'
    | 'OBD Plug & Play'
    | 'Asset & Plant'
    | 'Topup Credits'
    | 'Dash Cam Hardware';
  installRequired: boolean;
  certification: string;
  inStock: boolean;
  costPrice: number;
  sellPrice: number;
  wasPrice?: number;
  fittingFee: number;
  fittingMinutes: number;
  subscriptionPlan: string;
  warrantyMonths: number;
  summary: string;
  features: string[];
  specs: ProductSpecs;
  whatsInBox?: string[];
  images?: string[];
  imageUrl: string;
}

export interface TruckTelemetry {
  id: string;
  unitCode: string;
  reg: string;
  driver: string;
  route: string;
  locationName: string;
  lat: number;
  lng: number;
  speedMph: number;
  status: 'Moving' | 'Idle' | 'Stopped';
  imei: string;
  fuelPct: number;
  lastPing: string;
}

export interface CertificateItem {
  id: string;
  code: string;
  title: string;
  issuer: string;
  validUntil: string;
  scope: string;
  badgeColor: string;
}

export const ALL_VEHICLE_MAKES = [
  'Range Rover',
  'Mercedes',
  'Audi',
  'Porsche',
  'Toyota',
  'Volkswagen',
  'Lexus',
  'Land Rover',
  'Tesla',
  'BMW',
  'Ford',
  'Bentley',
  'Jaguar',
  'Lotus',
];

const defaultSpecs = (
  category: Product['category'],
  makes: string[] = ALL_VEHICLE_MAKES,
): ProductSpecs => {
  if (category === 'Magnetic GPS') {
    return {
      battery: 'Up to 90–180 days standby (10,000mAh Li-Ion)',
      ipRating: 'IP67 / IP68 Waterproof',
      network: '4G LTE / 2G Fallback Multi-Network UK & EU SIM',
      dimensions: '92mm × 62mm × 28mm',
      compatibleMakes: makes,
    };
  }
  if (category === 'Personal GPS') {
    return {
      battery: 'Up to 7 days active SOS standby',
      ipRating: 'IP66 Splashproof',
      network: '4G Multi-Network Roaming SIM',
      dimensions: '54mm × 38mm × 14mm (42g)',
      compatibleMakes: ['Personal / Lone Worker'],
    };
  }
  if (category === 'OBD Plug & Play') {
    return {
      battery: 'Vehicle OBD-II 12V/24V + 180mAh backup',
      ipRating: 'IP54 Cabin Rated',
      network: '4G LTE Cat-M1 / NB-IoT',
      dimensions: '49mm × 45mm × 22mm',
      compatibleMakes: makes,
    };
  }
  if (category === 'Topup Credits') {
    return {
      battery: 'N/A (Digital / Multi-Network SIM Credit)',
      ipRating: 'N/A',
      network: 'UK & EU Multi-Network Roaming',
      dimensions: 'Standard / Micro / Nano / eSIM',
      compatibleMakes: ['All Self-Install Trackers'],
    };
  }
  return {
    battery: '12V/24V Hardwired + Internal Tamper Backup',
    ipRating: 'IP65 Automotive Grade',
    network: '4G LTE + GNSS GPS/GLONASS',
    dimensions: '78mm × 46mm × 19mm',
    compatibleMakes: makes,
  };
};

const withoutInstallRaw: Array<
  Omit<Product, 'id' | 'installRequired' | 'fittingFee' | 'fittingMinutes' | 'specs'> & {
    specs?: ProductSpecs;
  }
> = [
  {
    sku: 'TS-MM4-01',
    slug: 'the-micro-magnetic-4-covert-car-asset-tracker',
    name: 'THE MICRO MAGNETIC 4: Covert Car / Asset Tracker',
    brand: 'TrackerShop',
    category: 'Magnetic GPS',
    certification: 'UKCA / CE / RED',
    inStock: true,
    costPrice: 72,
    sellPrice: 139,
    subscriptionPlan: '£9.99/mo (No contract)',
    warrantyMonths: 24,
    summary: 'Flagship covert neodymium magnetic 4G tracker for cars, vans, trailers, and plant machinery.',
    features: ['Ultra-strong twin magnets', 'IP67 weatherproof', 'Live 10s updates', 'Motion & geofence alerts'],
    imageUrl: '/images/products/magnetic-pod.png',
  },
  {
    sku: 'TS-PP5-02',
    slug: 'trackershop-pro-pod-5-magnetic-gps',
    name: 'TrackerShop Pro Pod 5 Magnetic GPS Tracker',
    brand: 'TrackerShop',
    category: 'Magnetic GPS',
    certification: 'UKCA / CE / RED',
    inStock: true,
    costPrice: 78,
    sellPrice: 149,
    subscriptionPlan: '£11.99/mo',
    warrantyMonths: 24,
    summary: 'Heavy-duty magnetic GPS pod with deep-sleep battery saver for long-term covert asset monitoring.',
    features: ['14–90 day battery modes', 'IP67 waterproof', 'UK & EU roaming SIM', 'Free iOS/Android app'],
    imageUrl: '/images/products/magnetic-pod.png',
  },
  {
    sku: 'TS-DEM-03',
    slug: 'trackershop-dementia-gps-tracker',
    name: 'TrackerShop Dementia Care GPS Tracker & SOS',
    brand: 'TrackerShop',
    category: 'Personal GPS',
    certification: 'UKCA / CE',
    inStock: true,
    costPrice: 55,
    sellPrice: 119,
    subscriptionPlan: '£8.99/mo',
    warrantyMonths: 24,
    summary: 'Lightweight personal GPS pendant/wristband with safe-zone alerts, two-way voice, and instant SOS button.',
    features: ['Safe-zone wander alerts', 'Two-way voice calling', 'Fall detection alert', '7-day battery'],
    imageUrl: '/images/products/personal-gps.png',
  },
  {
    sku: 'TS-KID-04',
    slug: 'trackershop-kids-gps-tracker',
    name: 'TrackerShop Kids Safe-Zone GPS Tracker',
    brand: 'TrackerShop',
    category: 'Personal GPS',
    certification: 'UKCA / CE',
    inStock: true,
    costPrice: 48,
    sellPrice: 99,
    subscriptionPlan: '£7.99/mo',
    warrantyMonths: 24,
    summary: 'Compact school-bag or wrist GPS locator with live route tracking and instant parent geofence notifications.',
    features: ['School/home geofence', 'SOS speed-dial', 'Splashproof IP66', 'Live mobile map'],
    imageUrl: '/images/products/personal-gps.png',
  },
  {
    sku: 'TS-LW-05',
    slug: 'trackershop-lone-worker-gps-tracker',
    name: 'TrackerShop Lone Worker Man-Down GPS Tracker',
    brand: 'TrackerShop',
    category: 'Personal GPS',
    certification: 'BS8484 / UKCA',
    inStock: true,
    costPrice: 68,
    sellPrice: 135,
    subscriptionPlan: '£9.99/mo',
    warrantyMonths: 24,
    summary: 'HSE-compliant lone worker GPS badge with man-down tilt sensor, SOS panic alert, and welfare check-ins.',
    features: ['Man-down & impact alert', 'Instant SOS alert', 'Two-way audio', 'Multi-network SIM'],
    imageUrl: '/images/products/personal-gps.png',
  },
  {
    sku: 'TS-LDT-06',
    slug: 'trackershop-leaflet-distribution-gps-tracker',
    name: 'TrackerShop Leaflet Distribution GPS Tracker',
    brand: 'TrackerShop',
    category: 'Personal GPS',
    certification: 'UKCA / CE',
    inStock: true,
    costPrice: 52,
    sellPrice: 109,
    subscriptionPlan: '£8.99/mo',
    warrantyMonths: 24,
    summary: 'Street-level route verification tracker with 5-second breadcrumb replay for leaflet & door-drop teams.',
    features: ['Street-by-street replay', '365-day route PDF', 'Lightweight pocket unit', 'No setup needed'],
    imageUrl: '/images/products/personal-gps.png',
  },
  {
    sku: 'TS-EV-07',
    slug: 'trackershop-electric-vehicle-ev-gps-tracker',
    name: 'Electric Vehicle (EV) Self-Fit 4G GPS Tracker',
    brand: 'TrackerShop',
    category: 'OBD Plug & Play',
    certification: 'UKCA / CE / E-Mark',
    inStock: true,
    costPrice: 58,
    sellPrice: 129,
    subscriptionPlan: '£9.99/mo',
    warrantyMonths: 36,
    summary: 'Low-draw EV-safe 4G tracker engineered for Tesla, Porsche Taycan, Audi e-tron, and BMW i-Series.',
    features: ['Zero 12V battery drain', 'EV-safe sleep mode', 'Instant tow alert', 'Live UK/EU tracking'],
    imageUrl: '/images/products/obd-unit.png',
  },
  {
    sku: 'TS-VES-08',
    slug: 'trackershop-vessel-boat-marine-gps-tracker',
    name: 'Vessel & Boat Waterproof Marine GPS Tracker',
    brand: 'TrackerShop',
    category: 'Asset & Plant',
    certification: 'IP68 Marine / UKCA',
    inStock: true,
    costPrice: 82,
    sellPrice: 169,
    subscriptionPlan: '£10.99/mo',
    warrantyMonths: 24,
    summary: 'IP68 marine-grade tracker with anchor-drag geofence and bilge/battery disconnect alerts.',
    features: ['Anchor-drag alert', 'IP68 saltwater sealed', '12V/24V or internal battery', 'Coastal 4G'],
    imageUrl: '/images/products/ev-fleet-unit.png',
  },
  {
    sku: 'TS-TOP-09',
    slug: 'trackershop-topup-credits-90-days',
    name: 'TrackerShop GPS Topup Credits (90-Day Multi-Network)',
    brand: 'TrackerShop',
    category: 'Topup Credits',
    certification: 'UK & EU Roaming',
    inStock: true,
    costPrice: 18,
    sellPrice: 35,
    subscriptionPlan: 'Prepaid 90 Days',
    warrantyMonths: 12,
    summary: 'Instant 90-day multi-network M2M airtime topup credit for all TrackerShop Magnetic & Personal GPS pods.',
    features: ['EE/Vodafone/O2/Three roaming', 'Instant remote activation', 'Unlimited GPS pings', 'No contract'],
    imageUrl: '/images/products/topup-sim.png',
  },
  {
    sku: 'TS-MAT-10',
    slug: 'trackershop-micro-4g-covert-asset-tag',
    name: 'TrackerShop Micro 4G Covert Asset Tag',
    brand: 'TrackerShop',
    category: 'Asset & Plant',
    certification: 'UKCA / CE',
    inStock: false,
    costPrice: 54,
    sellPrice: 115,
    subscriptionPlan: '£7.99/mo',
    warrantyMonths: 24,
    summary: 'Matchbox-sized 4G tracker for e-bikes, toolboxes, generators, and motorcycles.',
    features: ['45g ultra-lightweight', 'USB-C fast charge', 'Geo-fence breach alert', 'SOS button'],
    imageUrl: '/images/products/magnetic-pod.png',
  },
];

// Additional Without-Installation lineup (34 total without install)
const extraWithoutTemplates = [
  { name: 'TrackerShop OBD-II Plug & Play Fleet Tracker', brand: 'TrackerShop' as const, category: 'OBD Plug & Play' as const, price: 89, stock: true },
  { name: 'TrackerShop Coban LongLife 180-Day Magnetic', brand: 'TrackerShop' as const, category: 'Magnetic GPS' as const, price: 169, stock: true },
  { name: 'TrackerShop Plant Master 4G Battery Pod', brand: 'TrackerShop' as const, category: 'Asset & Plant' as const, price: 185, stock: true },
  { name: 'TrackerShop Trailer Guard Solar 365', brand: 'TrackerShop' as const, category: 'Fleet & Haulage' as const, price: 219, stock: true },
  { name: 'TrackerShop Caravan & Motorhome Self-Fit', brand: 'TrackerShop' as const, category: 'Asset & Plant' as const, price: 149, stock: true },
  { name: 'TrackerShop Motorcycle Waterproof Pod', brand: 'TrackerShop' as const, category: 'Asset & Plant' as const, price: 129, stock: true },
  { name: 'TrackerShop HGV Trailer Beacon 24V', brand: 'TrackerShop' as const, category: 'Fleet & Haulage' as const, price: 165, stock: true },
  { name: 'TrackerShop Solar Asset Pod 365', brand: 'TrackerShop' as const, category: 'Asset & Plant' as const, price: 229, stock: false },
  { name: 'TrackerShop GPS Topup Credits (365-Day Annual)', brand: 'TrackerShop' as const, category: 'Topup Credits' as const, price: 99, stock: true },
  { name: 'ScorpionTrack Fleet HGV 10-Truck Self-Fit Gateway', brand: 'ScorpionTrack' as const, category: 'Fleet & Haulage' as const, price: 189, stock: true },
  { name: 'ScorpionTrack Leisure & Caravan Self-Fit', brand: 'ScorpionTrack' as const, category: 'Asset & Plant' as const, price: 179, stock: true },
  { name: 'ScorpionTrack Fleet Plug-In OBD-II', brand: 'ScorpionTrack' as const, category: 'OBD Plug & Play' as const, price: 109, stock: true },
  { name: 'ScorpionTrack Bike & ATV Self-Fit', brand: 'ScorpionTrack' as const, category: 'Asset & Plant' as const, price: 139, stock: true },
  { name: 'Smartrack Self-Fit Asset & Plant Pod', brand: 'Smartrack' as const, category: 'Asset & Plant' as const, price: 159, stock: true },
  { name: 'Meta Trak Self-Fit OBD-II Live Tracker', brand: 'Meta Trak' as const, category: 'OBD Plug & Play' as const, price: 119, stock: true },
  { name: 'Vodafone Automotive Self-Fit Fleet Pod', brand: 'Vodafone' as const, category: 'Fleet & Haulage' as const, price: 149, stock: true },
  { name: 'TrackStar Portable Magnetic Asset Unit', brand: 'TrackStar' as const, category: 'Magnetic GPS' as const, price: 155, stock: true },
  { name: 'Tracker UK Long-Life Covert Asset Pod', brand: 'Tracker UK' as const, category: 'Magnetic GPS' as const, price: 175, stock: true },
  { name: 'Road Angel Halo Drive Portable 2K Unit', brand: 'RoadAngel' as const, category: 'Dash Cam Hardware' as const, price: 199, stock: true },
  { name: 'Road Angel Pure Touch Speed Alert', brand: 'RoadAngel' as const, category: 'Dash Cam Hardware' as const, price: 249, stock: true },
  { name: 'Autowatch OBD Diagnostic Port Lock Kit', brand: 'Autowatch' as const, category: 'OBD Plug & Play' as const, price: 79, stock: true },
  { name: 'Autowatch 695RLC Self-Fit Module', brand: 'Autowatch' as const, category: 'Ghost Immobiliser' as const, price: 145, stock: true },
  { name: 'VehicleSecure Faraday Keyless Relay Shield Twin', brand: 'VehicleSecure' as const, category: 'Ghost Immobiliser' as const, price: 29, stock: true },
  { name: 'VehicleSecure Steering Disk Lock Pro', brand: 'VehicleSecure' as const, category: 'Ghost Immobiliser' as const, price: 119, stock: true },
];

const extraWithoutProducts: Product[] = extraWithoutTemplates.map((item, idx) => {
  const num = idx + 11;
  const slug = item.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  return {
    id: `prod-wo-${num}`,
    sku: `TS-WO-${num}`,
    slug,
    name: item.name,
    brand: item.brand,
    category: item.category,
    installRequired: false,
    certification: idx % 3 === 0 ? 'GlobalMetrics Certified' : 'UKCA / CE / RED',
    inStock: item.stock,
    costPrice: Math.round(item.price * 0.55),
    sellPrice: item.price,
    fittingFee: 0,
    fittingMinutes: 0,
    subscriptionPlan:
      item.category === 'Dash Cam Hardware' || item.category === 'Ghost Immobiliser'
        ? 'No monthly fee'
        : item.category === 'Topup Credits'
        ? 'Prepaid 12 Months'
        : '£9.99/mo',
    warrantyMonths: 24,
    summary: `${item.name} — ready-to-ship self-install unit with UK/EU 4G SIM and instant mobile app activation.`,
    features: ['Self-install in minutes', 'UK & EU multi-network SIM', 'Live app & web portal', '24-month warranty'],
    specs: defaultSpecs(item.category),
    imageUrl:
      item.category === 'Magnetic GPS'
        ? '/images/products/magnetic-pod.png'
        : item.category === 'OBD Plug & Play'
        ? '/images/products/obd-unit.png'
        : item.category === 'Fleet & Haulage' || item.category === 'Asset & Plant'
        ? '/images/products/ev-fleet-unit.png'
        : item.category === 'Topup Credits'
        ? '/images/products/topup-sim.png'
        : item.category === 'Dash Cam Hardware'
        ? '/images/products/dash-cam.png'
        : '/images/products/ghost-immobiliser.png',
  };
});

// With Installation (10 Thatcham S5/S7, Ghost-II, Smartrack, Meta Trak, Vodafone, TrackStar, Fleet — excluding Front & Rear / Front Only Dash Cam Installation)
const withInstallProducts: Product[] = [
  {
    id: 'prod-wi-1',
    sku: 'SC-S5P-FIT',
    slug: 'scorpiontrack-s5-plus-installed',
    name: 'ScorpionTrack S5+ Tracker (Fitted)',
    brand: 'ScorpionTrack',
    category: 'Thatcham S5',
    certification: 'Thatcham S5 Approved',
    inStock: true,
    costPrice: 240,
    sellPrice: 499,
    fittingFee: 90,
    fittingMinutes: 90,
    subscriptionPlan: '£13.99/mo or £349 3-Yr',
    warrantyMonths: 36,
    summary: 'Insurance-approved Thatcham S5+ with Automatic Driver Recognition (ADR) tags & remote immobilisation.',
    features: ['24/7 UK Control Centre', 'ADR Driver Tag + App', 'Remote Immobilisation', 'Mobile fitting included'],
    specs: defaultSpecs('Thatcham S5'),
    imageUrl: '/images/products/s5-kit.png',
    installRequired: true,
  },
  {
    id: 'prod-wi-2',
    sku: 'SC-S7-FIT',
    slug: 'scorpiontrack-s7-installed',
    name: 'ScorpionTrack S7 Tracker (Fitted)',
    brand: 'ScorpionTrack',
    category: 'Thatcham S7',
    certification: 'Thatcham S7 Approved',
    inStock: true,
    costPrice: 145,
    sellPrice: 299,
    fittingFee: 80,
    fittingMinutes: 60,
    subscriptionPlan: '£11.99/mo or £249 3-Yr',
    warrantyMonths: 36,
    summary: 'Thatcham S7 insurance-approved stolen vehicle recovery tracker with 24/7 monitoring and tow-away alerts.',
    features: ['Insurer Certificate issued', '24/7 SVR Monitoring', 'Battery tamper alert', 'Mobile UK fitting'],
    specs: defaultSpecs('Thatcham S7'),
    imageUrl: '/images/products/s5-kit.png',
    installRequired: true,
  },
  {
    id: 'prod-wi-3',
    sku: 'AW-GHOST2-FIT',
    slug: 'autowatch-ghost-ii-immobiliser-installed',
    name: 'Autowatch Ghost-II Immobiliser (Fitted)',
    brand: 'VehicleSecure',
    category: 'Ghost Immobiliser',
    certification: 'TASSA / CAN-PHANTOM',
    inStock: true,
    costPrice: 230,
    sellPrice: 499,
    fittingFee: 0,
    fittingMinutes: 75,
    subscriptionPlan: 'No monthly fee (Lifetime)',
    warrantyMonths: 36,
    summary: 'Next-gen CAN-bus immobiliser with zero RF signal, custom 20-press steering PIN, and Service/Valet mode.',
    features: ['No cut wires / No RF', 'Defeats relay & OBD theft', 'Service & Valet Mode', 'Mobile App Tag override'],
    specs: defaultSpecs('Ghost Immobiliser'),
    imageUrl: '/images/products/ghost-immobiliser.png',
    installRequired: true,
  },
  {
    id: 'prod-wi-4',
    sku: 'SM-S5-FIT',
    slug: 'smartrack-s5-d-id-installed',
    name: 'Smartrack S5 D-iD Insurance Tracker (Fitted)',
    brand: 'Smartrack',
    category: 'Thatcham S5',
    certification: 'Thatcham S5 Approved',
    inStock: true,
    costPrice: 235,
    sellPrice: 479,
    fittingFee: 80,
    fittingMinutes: 90,
    subscriptionPlan: '£14.95/mo or £399 3-Yr',
    warrantyMonths: 36,
    summary: 'Global Telemetrics Smartrack S5 with smartphone D-iD driver recognition and 24/7 Secure Control Centre.',
    features: ['Smartphone D-iD tag', '24/7 UK Control Centre', 'Insurer S5 Certificate', 'Nationwide fitting'],
    specs: defaultSpecs('Thatcham S5'),
    imageUrl: '/images/products/s5-kit.png',
    installRequired: true,
  },
  {
    id: 'prod-wi-5',
    sku: 'MT-S5VTS-FIT',
    slug: 'meta-trak-s5-vts-installed',
    name: 'Meta Trak S5-VTS Deadlock Tracker (Fitted)',
    brand: 'Meta Trak',
    category: 'Thatcham S5',
    certification: 'Thatcham S5 Approved',
    inStock: true,
    costPrice: 250,
    sellPrice: 519,
    fittingFee: 80,
    fittingMinutes: 90,
    subscriptionPlan: '£14.95/mo',
    warrantyMonths: 36,
    summary: 'Meta Trak S5-VTS with ID tags, deadlock immobilisation, and OBD port protection.',
    features: ['Deadlock immobilisation', '2x ID Driver Tags', 'Police liaison recovery', 'Mobile fitting'],
    specs: defaultSpecs('Thatcham S5'),
    imageUrl: '/images/products/s5-kit.png',
    installRequired: true,
  },
  {
    id: 'prod-wi-6',
    sku: 'VF-S5-FIT',
    slug: 'vodafone-protect-and-connect-s5-installed',
    name: 'Vodafone Protect & Connect S5 VTS (Fitted)',
    brand: 'Vodafone',
    category: 'Thatcham S5',
    certification: 'Thatcham S5 Approved',
    inStock: true,
    costPrice: 260,
    sellPrice: 549,
    fittingFee: 80,
    fittingMinutes: 90,
    subscriptionPlan: '£16.50/mo',
    warrantyMonths: 36,
    summary: 'OEM-grade Vodafone Automotive S5 tracker approved by Porsche, Ferrari, Range Rover, and Audi insurers.',
    features: ['49-country SVR network', 'ADR driver cards', 'OEM manufacturer spec', 'Mobile UK fitting'],
    specs: defaultSpecs('Thatcham S5', ['Porsche', 'Range Rover', 'Land Rover', 'Audi', 'BMW', 'Mercedes', 'Bentley', 'Jaguar', 'Lotus']),
    imageUrl: '/images/products/s5-kit.png',
    installRequired: true,
  },
  {
    id: 'prod-wi-7',
    sku: 'TSR-S7-FIT',
    slug: 'trackstar-tm470-s7-installed',
    name: 'TrackStar TM470 S7 Insurance Tracker (Fitted)',
    brand: 'TrackStar',
    category: 'Thatcham S7',
    certification: 'Thatcham S7 Approved',
    inStock: true,
    costPrice: 170,
    sellPrice: 349,
    fittingFee: 80,
    fittingMinutes: 75,
    subscriptionPlan: '£14.00/mo',
    warrantyMonths: 36,
    summary: 'BMW, Jaguar & Land Rover approved TrackStar S7 stolen vehicle recovery unit.',
    features: ['BMW/JLR factory approved', '24/7 UK Control Room', 'EU coverage', 'Certificate included'],
    specs: defaultSpecs('Thatcham S7', ['BMW', 'Jaguar', 'Land Rover', 'Range Rover']),
    imageUrl: '/images/products/s5-kit.png',
    installRequired: true,
  },
  {
    id: 'prod-wi-8',
    sku: 'SC-4G-FLT-FIT',
    slug: 'scorpiontrack-4g-fleet-tracker-installed',
    name: 'ScorpionTrack 4G Fleet & Haulage Tracker (Fitted)',
    brand: 'ScorpionTrack',
    category: 'Fleet & Haulage',
    certification: 'GlobalMetrics Certified',
    inStock: true,
    costPrice: 85,
    sellPrice: 219,
    fittingFee: 65,
    fittingMinutes: 45,
    subscriptionPlan: '£12.99/mo Fleet Live',
    warrantyMonths: 36,
    summary: 'Hardwired 4G GPS/GNSS fleet unit with ignition sensing, live 10-truck map view, and remote immobiliser relay.',
    features: ['Live 5-sec GPS updates', '10+ truck fleet console', 'Ignition & PTO telemetry', 'Day-7 auto health check'],
    specs: defaultSpecs('Fleet & Haulage'),
    imageUrl: '/images/products/ev-fleet-unit.png',
    installRequired: true,
  },
  {
    id: 'prod-wi-9',
    sku: 'VS-CAN-PH',
    slug: 'can-phantom-immobiliser-installed',
    name: 'CAN-PHANTOM Authorised Immobiliser (Fitted)',
    brand: 'VehicleSecure',
    category: 'Ghost Immobiliser',
    certification: 'Authorised CAN-PHANTOM',
    inStock: false,
    costPrice: 210,
    sellPrice: 449,
    fittingFee: 0,
    fittingMinutes: 70,
    subscriptionPlan: 'No monthly fee',
    warrantyMonths: 36,
    summary: 'Authorised CAN-PHANTOM stealth immobiliser fitted at Highfield Garage Bradford or mobile across West Yorkshire.',
    features: ['Stealth CAN integration', 'Custom button PIN', 'Garage valet mode', 'Certificate of installation'],
    specs: defaultSpecs('Ghost Immobiliser'),
    imageUrl: '/images/products/ghost-immobiliser.png',
    installRequired: true,
  },
  {
    id: 'prod-wi-10',
    sku: 'TUK-S5-FIT',
    slug: 'tracker-uk-vts-s5-installed',
    name: 'Tracker UK VTS S5 Locate (Fitted)',
    brand: 'Tracker UK',
    category: 'Thatcham S5',
    certification: 'Thatcham S5 Approved',
    inStock: true,
    costPrice: 265,
    sellPrice: 569,
    fittingFee: 80,
    fittingMinutes: 90,
    subscriptionPlan: '£16.58/mo',
    warrantyMonths: 36,
    summary: 'Tracker UK VHF + GPS/GSM S5 system used by all UK police forces—works even inside shipping containers.',
    features: ['VHF + GPS/GSM', 'All UK Police equipped', 'ADR driver tags', 'Container signal penetration'],
    specs: defaultSpecs('Thatcham S5'),
    imageUrl: '/images/products/s5-kit.png',
    installRequired: true,
  },
  {
    id: 'prod-wi-11',
    sku: 'SM-S7-PRO',
    slug: 'smartrack-protector-pro-s7-installed',
    name: 'Smartrack Protector Pro Global S7 (Fitted)',
    brand: 'Smartrack',
    category: 'Thatcham S7',
    certification: 'Thatcham S7 Approved',
    inStock: true,
    costPrice: 135,
    sellPrice: 279,
    fittingFee: 80,
    fittingMinutes: 60,
    subscriptionPlan: '£12.95/mo or £349 3-Yr',
    warrantyMonths: 36,
    summary: 'Global Telemetrics Smartrack S7 insurance-approved tracker with 24/7 stolen vehicle recovery monitoring.',
    features: ['Thatcham S7 Certificate', '24/7 UK Control Centre', 'Battery disconnect alert', 'Mobile UK fitting'],
    specs: defaultSpecs('Thatcham S7'),
    imageUrl: '/images/products/s5-kit.png',
    installRequired: true,
  },
  {
    id: 'prod-wi-12',
    sku: 'SM-S5P-IMOB',
    slug: 'smartrack-s5-plus-imob-installed',
    name: 'Smartrack S5+ iMob Immobilisation (Fitted)',
    brand: 'Smartrack',
    category: 'Thatcham S5',
    certification: 'Thatcham S5 Approved',
    inStock: true,
    costPrice: 270,
    sellPrice: 549,
    fittingFee: 90,
    fittingMinutes: 90,
    subscriptionPlan: '£14.95/mo',
    warrantyMonths: 36,
    summary: 'Smartrack S5+ iMob combining smartphone D-iD driver recognition with no-tag no-start immobilisation.',
    features: ['No-Tag No-Start immobiliser', 'D-iD Smartphone Tag', '24/7 SVR monitoring', 'Insurer S5+ approved'],
    specs: defaultSpecs('Thatcham S5'),
    imageUrl: '/images/products/s5-kit.png',
    installRequired: true,
  },
  {
    id: 'prod-wi-13',
    sku: 'MT-S7-FIT',
    slug: 'meta-trak-s7-shield-installed',
    name: 'Meta Trak Shield S7 Tracker (Fitted)',
    brand: 'Meta Trak',
    category: 'Thatcham S7',
    certification: 'Thatcham S7 Approved',
    inStock: true,
    costPrice: 140,
    sellPrice: 289,
    fittingFee: 80,
    fittingMinutes: 60,
    subscriptionPlan: '£12.95/mo',
    warrantyMonths: 36,
    summary: 'Meta Trak S7 insurance-approved tracker with live app, journey history, and 24/7 recovery team.',
    features: ['Thatcham S7 Certificate', 'Live smartphone app', 'Tow & tamper alerts', 'Mobile UK fitting'],
    specs: defaultSpecs('Thatcham S7'),
    imageUrl: '/images/products/s5-kit.png',
    installRequired: true,
  },
  {
    id: 'prod-wi-14',
    sku: 'TSR-S5-FIT',
    slug: 'trackstar-s5-advance-installed',
    name: 'TrackStar S5 Advance Tracker (Fitted)',
    brand: 'TrackStar',
    category: 'Thatcham S5',
    certification: 'Thatcham S5 Approved',
    inStock: true,
    costPrice: 255,
    sellPrice: 529,
    fittingFee: 80,
    fittingMinutes: 90,
    subscriptionPlan: '£15.50/mo',
    warrantyMonths: 36,
    summary: 'BMW, MINI & Jaguar Land Rover approved Thatcham S5 tracker with automatic driver recognition.',
    features: ['BMW / JLR approved', 'ADR Driver Tags x2', '24/7 police liaison', 'Mobile UK fitting'],
    specs: defaultSpecs('Thatcham S5', ['BMW', 'Jaguar', 'Land Rover', 'Range Rover']),
    imageUrl: '/images/products/s5-kit.png',
    installRequired: true,
  },
];

// 15 additional Autowatch Ghost-II / Ghost-3 / Ghost + Tracker bundles (17 total under brand=Autowatch)
const autowatchGhostTemplates = [
  { slug: 'ghost-immobiliser', name: 'Autowatch Ghost-II Immobiliser (Mobile Fitted)', price: 499, was: undefined, cert: 'TASSA Approved', cat: 'Ghost Immobiliser' as const },
  { slug: 'autowatch-ghost-3-can-fd-immobiliser', name: 'Autowatch Ghost-3 CAN-FD Immobiliser (Fitted)', price: 549, was: 599, cert: 'TASSA Approved', cat: 'Ghost Immobiliser' as const },
  { slug: 'autowatch-ghost-ii-scorpiontrack-s5-bundle', name: 'Autowatch Ghost-II + ScorpionTrack S5 Bundle', price: 699, was: 799, cert: 'Thatcham S5 + TASSA', cat: 'Ghost Immobiliser' as const },
  { slug: 'autowatch-ghost-ii-scorpiontrack-s7-bundle', name: 'Autowatch Ghost-II + ScorpionTrack S7 Bundle', price: 599, was: 649, cert: 'Thatcham S7 + TASSA', cat: 'Ghost Immobiliser' as const },
  { slug: 'autowatch-ghost-ii-smartrack-s5-bundle', name: 'Autowatch Ghost-II + Smartrack S5 D-iD Bundle', price: 729, was: 829, cert: 'Thatcham S5 + TASSA', cat: 'Ghost Immobiliser' as const },
  { slug: 'autowatch-ghost-ii-smartrack-s7-bundle', name: 'Autowatch Ghost-II + Smartrack S7 Protector Bundle', price: 619, was: 669, cert: 'Thatcham S7 + TASSA', cat: 'Ghost Immobiliser' as const },
  { slug: 'autowatch-ghost-ii-meta-trak-s5-bundle', name: 'Autowatch Ghost-II + Meta Trak S5-VTS Bundle', price: 749, was: 849, cert: 'Thatcham S5 + TASSA', cat: 'Ghost Immobiliser' as const },
  { slug: 'autowatch-ghost-ii-vodafone-s5-bundle', name: 'Autowatch Ghost-II + Vodafone S5 VTS Bundle', price: 799, was: 899, cert: 'Thatcham S5 + TASSA', cat: 'Ghost Immobiliser' as const },
  { slug: 'autowatch-ghost-ii-trackstar-s5-bundle', name: 'Autowatch Ghost-II + TrackStar S5 Bundle', price: 769, was: 869, cert: 'Thatcham S5 + TASSA', cat: 'Ghost Immobiliser' as const },
  { slug: 'autowatch-ghost-ii-range-rover-package', name: 'Autowatch Ghost-II Range Rover & Land Rover Package', price: 499, was: undefined, cert: 'TASSA Approved', cat: 'Ghost Immobiliser' as const },
  { slug: 'autowatch-ghost-ii-bmw-m-series-package', name: 'Autowatch Ghost-II BMW & M-Series Package', price: 499, was: undefined, cert: 'TASSA Approved', cat: 'Ghost Immobiliser' as const },
  { slug: 'autowatch-ghost-ii-mercedes-amg-package', name: 'Autowatch Ghost-II Mercedes & AMG Package', price: 499, was: undefined, cert: 'TASSA Approved', cat: 'Ghost Immobiliser' as const },
  { slug: 'autowatch-ghost-ii-audi-rs-package', name: 'Autowatch Ghost-II Audi & RS Package', price: 499, was: undefined, cert: 'TASSA Approved', cat: 'Ghost Immobiliser' as const },
  { slug: 'autowatch-ghost-ii-porsche-package', name: 'Autowatch Ghost-II Porsche Security Package', price: 499, was: undefined, cert: 'TASSA Approved', cat: 'Ghost Immobiliser' as const },
  { slug: 'autowatch-ghost-ii-ford-transit-commercial', name: 'Autowatch Ghost-II Van & Commercial Package', price: 499, was: undefined, cert: 'TASSA Approved', cat: 'Ghost Immobiliser' as const },
];

const autowatchGhostProducts: Product[] = autowatchGhostTemplates.map((g, i) => ({
  id: `prod-aw-ghost-${i + 1}`,
  sku: `AW-GH-${i + 10}`,
  slug: g.slug,
  name: g.name,
  brand: 'Autowatch',
  category: g.cat,
  installRequired: true,
  certification: g.cert,
  inStock: true,
  costPrice: Math.round(g.price * 0.52),
  sellPrice: g.price,
  wasPrice: g.was,
  fittingFee: 0,
  fittingMinutes: 90,
  subscriptionPlan: g.price > 550 ? '£12.99/mo (Tracker) • Ghost Free' : 'No monthly fee (Lifetime)',
  warrantyMonths: 36,
  summary: `${g.name} — TASSA-approved CAN-bus stealth PIN immobilisation with zero RF emissions, Service/Valet Mode, and 3-day UK mobile fitting.`,
  features: ['No Code, No Start (20-press PIN)', 'Zero RF signal / Undetectable', 'Service & Valet Mode', 'Mobile UK fitting included'],
  specs: defaultSpecs('Ghost Immobiliser'),
  whatsInBox: [
    'Autowatch Ghost CAN-bus Immobiliser Module',
    'Pre-loomed Stealth Vehicle Harness',
    'TASSA Verification & Emergency Reset Card',
    'Nationwide Mobile Engineer Installation',
    ...(g.price > 550 ? ['Thatcham Approved GPS Tracker + 2x ADR Tags'] : []),
  ],
  images: [
    '/images/products/ghost-immobiliser.png',
    '/images/products/s5-kit.png',
    '/images/products/obd-unit.png',
    '/images/products/ev-fleet-unit.png',
  ],
  imageUrl: '/images/products/ghost-immobiliser.png',
}));

// NOTE: Front & Rear Dash Cam Installation and Front Only Dash Cam Installation are explicitly excluded per specification.

const defaultGallery = (category: Product['category'], primary: string): string[] => {
  if (category === 'Ghost Immobiliser') {
    return [primary, '/images/products/s5-kit.png', '/images/products/obd-unit.png', '/images/products/ev-fleet-unit.png'];
  }
  if (category === 'Thatcham S5' || category === 'Thatcham S7') {
    return [primary, '/images/products/ghost-immobiliser.png', '/images/products/ev-fleet-unit.png'];
  }
  if (category === 'Magnetic GPS' || category === 'Asset & Plant') {
    return [primary, '/images/products/topup-sim.png', '/images/products/ev-fleet-unit.png'];
  }
  if (category === 'Personal GPS') {
    return [primary, '/images/products/topup-sim.png'];
  }
  return [primary, '/images/products/topup-sim.png', '/images/products/obd-unit.png'];
};

const defaultWhatsInBox = (category: Product['category'], installRequired: boolean): string[] => {
  if (category === 'Thatcham S5' || category === 'Thatcham S7') {
    return [
      'Thatcham Approved GPS/GNSS Tracking Unit',
      '2x Encrypted ADR Driver Recognition Tags',
      'Tamper-Proof Automotive Wiring Loom',
      'Official Insurer Installation Certificate',
      ...(installRequired ? ['UK Mobile Engineer Fitting Included'] : []),
    ];
  }
  if (category === 'Magnetic GPS') {
    return [
      'Waterproof Magnetic 4G GPS Pod',
      'Pre-Installed Multi-Network UK/EU Roaming SIM',
      'USB-C / Magnetic Charging Cable',
      'Quick-Start App Activation Guide',
    ];
  }
  if (category === 'Personal GPS') {
    return [
      'Compact SOS Personal GPS Tracker',
      'Lanyard & Silicone Wristband',
      'Magnetic Charging Dock + USB Cable',
      'Pre-Activated UK/EU Roaming SIM',
    ];
  }
  return [
    'VELTRACKERS Hardware Unit',
    'Pre-Configured SIM / Harness Kit',
    '24–36 Month UK Warranty Card',
  ];
};

export const initialProducts: Product[] = [
  ...withoutInstallRaw.map((p, i) => ({
    ...p,
    id: `prod-wo-${i + 1}`,
    installRequired: false,
    fittingFee: 0,
    fittingMinutes: 0,
    specs: p.specs || defaultSpecs(p.category),
    whatsInBox: defaultWhatsInBox(p.category, false),
    images: defaultGallery(p.category, p.imageUrl),
  })),
  ...extraWithoutProducts.map((p) => ({ ...p, whatsInBox: defaultWhatsInBox(p.category, false), images: defaultGallery(p.category, p.imageUrl) })),
  ...withInstallProducts.map((p) => ({ ...p, whatsInBox: defaultWhatsInBox(p.category, true), images: defaultGallery(p.category, p.imageUrl) })),
  ...autowatchGhostProducts,
];

export const initialTrucks: TruckTelemetry[] = [
  { id: 'trk-01', unitCode: 'VLT-HGV-01', reg: 'YX72 VLT', driver: 'Tariq Mahmood', route: 'Bradford → Leeds M62', locationName: 'M62 J26 Chain Bar', lat: 53.739, lng: -1.724, speedMph: 56, status: 'Moving', imei: '864291050011201', fuelPct: 82, lastPing: '4s ago' },
  { id: 'trk-02', unitCode: 'VLT-HGV-02', reg: 'BD23 KLP', driver: 'Callum Reid', route: 'Leeds → Manchester', locationName: 'M62 J22 Rishworth', lat: 53.643, lng: -1.976, speedMph: 54, status: 'Moving', imei: '864291050011202', fuelPct: 68, lastPing: '2s ago' },
  { id: 'trk-03', unitCode: 'VLT-HGV-03', reg: 'WX71 HGV', driver: 'Imran Khan', route: 'Wakefield → Sheffield', locationName: 'M1 J38 Haigh', lat: 53.606, lng: -1.531, speedMph: 58, status: 'Moving', imei: '864291050011203', fuelPct: 74, lastPing: '6s ago' },
  { id: 'trk-04', unitCode: 'VLT-HGV-04', reg: 'LS24 TRK', driver: 'Dave Thornton', route: 'Halifax Depot', locationName: 'Halifax Ind. Park', lat: 53.724, lng: -1.859, speedMph: 0, status: 'Idle', imei: '864291050011204', fuelPct: 91, lastPing: '9s ago' },
  { id: 'trk-05', unitCode: 'VLT-HGV-05', reg: 'YN73 FRT', driver: 'Bilal Ahmed', route: 'Huddersfield → York', locationName: 'A64 Copmanthorpe', lat: 53.914, lng: -1.148, speedMph: 52, status: 'Moving', imei: '864291050011205', fuelPct: 63, lastPing: '3s ago' },
  { id: 'trk-06', unitCode: 'VLT-HGV-06', reg: 'BD72 LOG', driver: 'Samir Patel', route: 'Bradford → Hull Port', locationName: 'M62 J35 Goole', lat: 53.711, lng: -0.922, speedMph: 55, status: 'Moving', imei: '864291050011206', fuelPct: 49, lastPing: '5s ago' },
  { id: 'trk-07', unitCode: 'VLT-HGV-07', reg: 'MX23 VLT', driver: 'Chris Walker', route: 'Highfield Garage Bay', locationName: 'Bradford BD9 4JB', lat: 53.809, lng: -1.771, speedMph: 0, status: 'Stopped', imei: '864291050011207', fuelPct: 95, lastPing: '12s ago' },
  { id: 'trk-08', unitCode: 'VLT-HGV-08', reg: 'YK71 HUL', driver: 'Zain Ali', route: 'Doncaster → Leeds', locationName: 'A1(M) J42 Selby Fork', lat: 53.784, lng: -1.278, speedMph: 57, status: 'Moving', imei: '864291050011208', fuelPct: 71, lastPing: '4s ago' },
  { id: 'trk-09', unitCode: 'VLT-HGV-09', reg: 'WF24 EXP', driver: 'Liam OConnor', route: 'Wakefield Europort', locationName: 'M62 J31 Normanton', lat: 53.702, lng: -1.425, speedMph: 14, status: 'Moving', imei: '864291050011209', fuelPct: 86, lastPing: '7s ago' },
  { id: 'trk-10', unitCode: 'VLT-HGV-10', reg: 'BD24 VLT', driver: 'Usman Tariq', route: 'Bradford → Birmingham', locationName: 'M1 J29 Chesterfield', lat: 53.195, lng: -1.335, speedMph: 56, status: 'Moving', imei: '864291050011210', fuelPct: 58, lastPing: '3s ago' },
];

export const initialCertificates: CertificateItem[] = [
  {
    id: 'cert-1',
    code: 'GM-UK-2026-S5',
    title: 'GlobalMetrics Vehicle Telemetry & S5 Recovery Audit',
    issuer: 'GlobalMetrics Assurance UK',
    validUntil: '2027-11-30',
    scope: '99.94% GPS Ping Uptime • Sub-12s Alert Dispatch • 24/7 SVR Control Link',
    badgeColor: 'blue',
  },
  {
    id: 'cert-2',
    code: 'THATCHAM-S5-S7',
    title: 'Thatcham Research Category S5 & S7 Compliant Hardware',
    issuer: 'Thatcham / Insurance Approved Supply',
    validUntil: '2027-08-15',
    scope: 'Insurer-accepted S5 ADR & S7 Stolen Vehicle Recovery Certificates',
    badgeColor: 'emerald',
  },
  {
    id: 'cert-3',
    code: 'CAN-PHANTOM-AUTH',
    title: 'Authorised CAN-PHANTOM & Ghost-II Installation Centre',
    issuer: 'CAN-PHANTOM / Autowatch UK',
    validUntil: '2027-12-31',
    scope: 'Certified stealth CAN-bus immobiliser fitting at Bradford BD9 & mobile',
    badgeColor: 'indigo',
  },
  {
    id: 'cert-4',
    code: 'UKCA-CE-RED-2026',
    title: 'UKCA / CE / Radio Equipment Directive (RED) Batch Verified',
    issuer: 'UK Conformity Assessment',
    validUntil: '2028-03-01',
    scope: '4G LTE Bands B1/B3/B7/B20 verified for UK & EU haulage networks',
    badgeColor: 'amber',
  },
];

export const initialUsers = [
  { id: 'usr-admin', email: 'admin@onine.in', password: 'password', name: 'Onine Platform Admin', role: 'OWNER_ADMIN' },
  { id: 'usr-naeem', email: 'naeem@veltrackers.co.uk', password: 'password', name: 'Naeem (Owner)', role: 'OWNER_ADMIN' },
  { id: 'usr-vikas', email: 'vikas@veltrackers.co.uk', password: 'password', name: 'Vikas Kumar Devendra', role: 'PLATFORM_ADMIN' },
  { id: 'usr-william', email: 'william@veltrackers.co.uk', password: 'password', name: 'William (Office Admin)', role: 'OFFICE_ADMIN' },
  { id: 'usr-hassan', email: 'hassan@veltrackers.co.uk', password: 'password', name: 'Hassan (Lead Installer)', role: 'INSTALLER_OWN' },
];

export const initialDb = {
  users: initialUsers,
  products: initialProducts,
  trucks: initialTrucks,
  certificates: initialCertificates,
  customers: [
    { id: 'cust-1', name: 'Aiden Bennett', phone: '+44 7700 900112', email: 'aiden.bennett@yorkshirehaulage.co.uk', postcode: 'BD9 4JB', source: 'WHATSAPP', vehicles: ['BD23 KLP (Range Rover)', 'YX72 VLT (DAF XF)'] },
    { id: 'cust-2', name: 'Sarah Jenkins', phone: '+44 7700 900245', email: 'sarah.j@leedslogistics.co.uk', postcode: 'LS1 4AP', source: 'WEBSITE', vehicles: ['LS24 TRK (Mercedes Sprinter)'] },
    { id: 'cust-3', name: 'Kieran Patel', phone: '+44 7700 900881', email: 'kieran.patel@gmail.com', postcode: 'HD1 2AA', source: 'INSTAGRAM', vehicles: ['HD72 BMW (BMW M4)'] },
  ],
  enquiries: [
    { id: 'enq-1', customerId: 'cust-1', customerName: 'Aiden Bennett', phone: '+44 7700 900112', email: 'aiden.bennett@yorkshirehaulage.co.uk', channel: 'WHATSAPP', vehicleReg: 'BD23 KLP', productName: 'ScorpionTrack S5+ Tracker (Fitted)', score: 85, status: 'QUALIFIED', isOutOfStockRequest: false, createdAt: '2026-11-25T09:15:00Z' },
    { id: 'enq-2', customerId: 'cust-2', customerName: 'Sarah Jenkins', phone: '+44 7700 900245', email: 'sarah.j@leedslogistics.co.uk', channel: 'WEBSITE', vehicleReg: 'LS24 TRK', productName: 'ScorpionTrack Fleet HGV 10-Truck Self-Fit Gateway', score: 90, status: 'QUOTED', isOutOfStockRequest: false, createdAt: '2026-11-25T10:30:00Z' },
    { id: 'enq-3', customerId: 'cust-3', customerName: 'Kieran Patel', phone: '+44 7700 900881', email: 'kieran.patel@gmail.com', channel: 'INSTAGRAM', vehicleReg: 'HD72 BMW', productName: 'CAN-PHANTOM Authorised Immobiliser (Fitted)', score: 75, status: 'NEW', isOutOfStockRequest: true, createdAt: '2026-11-25T11:45:00Z' },
  ],
  followUps: [
    { id: 'fu-1', customerName: 'Aiden Bennett', channel: 'WHATSAPP', dueAt: '2026-11-25T17:00:00Z', step: 'Day 1 Nudge', status: 'PENDING', note: 'Confirm Range Rover keyless fitting slot at BD9' },
    { id: 'fu-2', customerName: 'Sarah Jenkins', channel: 'EMAIL', dueAt: '2026-11-26T10:00:00Z', step: 'Day 3 Fleet Review', status: 'SCHEDULED', note: '10-truck haulage discount approved by Naeem' },
  ],
  quotations: [
    {
      id: 'Q-1042',
      customerId: 'cust-1',
      customerName: 'Aiden Bennett',
      channel: 'WHATSAPP',
      contactTarget: '+44 7700 900112',
      vehicleReg: 'BD23 KLP (Range Rover)',
      productName: 'ScorpionTrack S5+ Tracker (Fitted)',
      subtotal: 415.83,
      vat: 83.17,
      total: 499.0,
      status: 'READY',
      payLink: 'https://pay.veltrackers.co.uk/stripe/Q-1042',
      replySentAt: null as string | null,
      lastReplyText: '',
    },
    {
      id: 'Q-1043',
      customerId: 'cust-2',
      customerName: 'Sarah Jenkins',
      channel: 'EMAIL',
      contactTarget: 'sarah.j@leedslogistics.co.uk',
      vehicleReg: 'LS24 TRK (10x Fleet)',
      productName: 'ScorpionTrack Fleet HGV 10-Truck Self-Fit Gateway',
      subtotal: 1575.0,
      vat: 315.0,
      total: 1890.0,
      status: 'SENT',
      payLink: 'https://pay.veltrackers.co.uk/stripe/Q-1043',
      replySentAt: '2026-11-25T10:40:00Z',
      lastReplyText: 'Quote Q-1043 PDF & Stripe/Klarna pay link emailed to sarah.j@leedslogistics.co.uk',
    },
    {
      id: 'Q-1044',
      customerId: 'cust-3',
      customerName: 'Kieran Patel',
      channel: 'INSTAGRAM',
      contactTarget: '@kieran_m4_uk',
      vehicleReg: 'HD72 BMW',
      productName: 'CAN-PHANTOM Authorised Immobiliser (Fitted)',
      subtotal: 374.17,
      vat: 74.83,
      total: 449.0,
      status: 'READY',
      payLink: 'https://pay.veltrackers.co.uk/stripe/Q-1044',
      replySentAt: null as string | null,
      lastReplyText: '',
    },
  ],
  orders: [
    { id: 'ORD-501', customerName: 'Sarah Jenkins', productName: 'ScorpionTrack Fleet HGV 10-Truck Self-Fit Gateway (x10)', total: 1890.0, paymentMethod: 'Stripe Card', status: 'PAID', channel: 'WEBSITE', createdAt: '2026-11-25T11:00:00Z' },
    { id: 'ORD-502', customerName: 'Marcus Vance', productName: 'THE MICRO MAGNETIC 4: Covert Car / Asset Tracker', total: 139.0, paymentMethod: 'Klarna', status: 'DISPATCHED', channel: 'WHATSAPP', createdAt: '2026-11-24T16:20:00Z' },
  ],
  installations: [
    { id: 'JOB-301', customerName: 'Aiden Bennett', vehicleReg: 'BD23 KLP', productName: 'ScorpionTrack S5+ Tracker (Fitted)', installer: 'Hassan (Own)', location: 'Bradford BD9 4JB', slot: '2026-11-26 10:00', slaDue: '2026-11-28', status: 'SCHEDULED' },
    { id: 'JOB-302', customerName: 'Tariq Mahmood', vehicleReg: 'YX72 VLT', productName: 'ScorpionTrack 4G Fleet & Haulage Tracker', installer: 'Hassan (Own)', location: 'Highfield Garage, Bradford', slot: '2026-11-25 14:30', slaDue: '2026-11-27', status: 'IN_PROGRESS' },
  ],
  inboxThreads: [
    {
      id: 'thr-1',
      customerName: 'Aiden Bennett',
      channel: 'WHATSAPP',
      handle: '+44 7700 900112',
      quoteId: 'Q-1042',
      status: 'AWAITING_REPLY',
      messages: [
        { from: 'CUSTOMER', text: 'Hi, need ScorpionTrack S5+ fitted on my Range Rover BD23 KLP in Bradford.', time: '09:15' },
        { from: 'BOT', text: 'DVLA Verified: 2023 Land Rover Range Rover (Keyless = Yes). Draft Quote Q-1042 (£499 inc VAT) ready for approval.', time: '09:15' },
      ],
    },
    {
      id: 'thr-2',
      customerName: 'Kieran Patel',
      channel: 'INSTAGRAM',
      handle: '@kieran_m4_uk',
      quoteId: 'Q-1044',
      status: 'AWAITING_REPLY',
      messages: [
        { from: 'CUSTOMER', text: 'Saw your reel—how much for CAN-PHANTOM on HD72 BMW? Website says out of stock.', time: '11:45' },
      ],
    },
    {
      id: 'thr-3',
      customerName: 'Sarah Jenkins',
      channel: 'EMAIL',
      handle: 'sarah.j@leedslogistics.co.uk',
      quoteId: 'Q-1043',
      status: 'REPLIED',
      messages: [
        { from: 'CUSTOMER', text: 'We run 10 haulage trucks out of Leeds. Can we get live tracking + Samsara-style map?', time: '10:30' },
        { from: 'STAFF', text: 'Quote Q-1043 PDF & Stripe/Klarna pay link emailed to sarah.j@leedslogistics.co.uk', time: '10:40' },
      ],
    },
  ],
  auditLogs: [
    { id: 'aud-1', actor: 'system', action: 'SEED_INIT', entity: 'Platform', detail: 'Initialized VELTRACKERS & InvisiTrack CRM data core', time: '2026-11-25T09:00:00Z' },
  ],
};
