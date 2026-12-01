'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ShieldCheck, LayoutDashboard, Phone, Menu, X, Search, ChevronDown } from 'lucide-react';
import { useEffect, useState } from 'react';

const MEGA_BRANDS = [
  'ScorpionTrack',
  'Smartrack',
  'Tracker UK',
  'Meta Trak',
  'Vodafone',
  'TrackStar',
  'Autowatch',
  'TrackerShop',
  'RoadAngel',
  'VehicleSecure',
];

const MEGA_MAKES = [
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

const SIMPLE_GROUPS = [
  {
    label: 'Immobilisers',
    href: '/products?category=Ghost+Immobiliser',
    items: [
      { label: 'Autowatch Ghost-II (Fitted)', desc: 'CAN-bus stealth PIN, zero RF signal', href: '/products/autowatch-ghost-ii-immobiliser-installed' },
      { label: 'CAN-PHANTOM Authorised', desc: 'Bradford BD9 & West Yorkshire fitting', href: '/products/can-phantom-immobiliser-installed' },
      { label: 'VehicleSecure Faraday & Locks', desc: 'Relay shields & OBD blockers', href: '/products?brand=VehicleSecure' },
    ],
  },
  {
    label: 'Fleet & Haulage',
    href: '/fleet-tracking',
    items: [
      { label: '10-Truck Live Demo', desc: 'Interactive M62/M1 haulage map', href: '/fleet-tracking' },
      { label: 'HGV & Fleet Hardware', desc: '24V/12V gateways & OBD-II fleet units', href: '/products?category=Fleet+%26+Haulage' },
    ],
  },
  {
    label: 'By Vehicle',
    href: '/vehicles/cars',
    items: [
      { label: 'Cars & Keyless 4x4s', desc: 'Range Rover, BMW, Mercedes S5/Ghost-II', href: '/vehicles/cars' },
      { label: 'Vans & Commercial', desc: 'Trades & courier fleet security', href: '/vehicles/vans' },
      { label: 'Motorhomes & Caravans', desc: 'Leisure S7 & battery-terminal pods', href: '/vehicles/motorhomes' },
      { label: 'Plant & Machinery', desc: '180-day magnetic & solar asset pods', href: '/vehicles/plant-machinery' },
    ],
  },
  {
    label: 'Trust & Support',
    href: '/certifications',
    items: [
      { label: 'GlobalMetrics Certificates', desc: 'Thatcham, TASSA & UKCA compliance', href: '/certifications' },
      { label: 'About & Bradford BD9', desc: 'Highfield Garage & 3-day mobile SLA', href: '/about' },
      { label: 'Contact & Get a Quote', desc: 'WhatsApp 07845 991999 or web enquiry', href: '/contact' },
    ],
  },
];

export function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [quickQuery, setQuickQuery] = useState('');

  useEffect(() => {
    setActiveMenu(null);
    setOpen(false);
  }, [pathname]);

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = quickQuery.trim();
    setActiveMenu(null);
    router.push(q ? `/products?q=${encodeURIComponent(q)}` : '/products');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="bg-slate-900 text-white text-xs py-1.5 px-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 whitespace-nowrap overflow-hidden">
            <span className="inline-flex items-center gap-1.5 text-emerald-400 font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              3-Day Mobile Fitting SLA
            </span>
            <span className="hidden sm:inline text-slate-500">•</span>
            <span className="hidden sm:inline text-slate-300">Bradford BD9 &amp; UK Nationwide</span>
            <span className="hidden md:inline text-slate-500">•</span>
            <span className="hidden md:inline text-slate-300">GlobalMetrics &amp; Thatcham S5/S7</span>
          </div>
          <a
            href="tel:+447845991999"
            className="inline-flex items-center gap-1.5 hover:text-blue-300 whitespace-nowrap font-medium"
          >
            <Phone className="w-3.5 h-3.5 text-emerald-400" /> 07845 991999 (WhatsApp)
          </a>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 relative">
        <Link href="/" className="flex items-center gap-2.5 shrink-0 whitespace-nowrap">
          <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-sm">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div className="leading-none">
            <span className="font-extrabold text-lg tracking-tight text-slate-900">VEL</span>
            <span className="text-lg font-extrabold tracking-tight text-blue-600">TRACKERS</span>
          </div>
        </Link>

        {/* Single-Line Navigation with Controlled Mega-Menu */}
        <nav
          className="hidden lg:flex items-center gap-5 text-sm font-medium text-slate-700 whitespace-nowrap"
          onMouseLeave={() => setActiveMenu(null)}
        >
          <div className="py-5" onMouseEnter={() => setActiveMenu('All Trackers')}>
            <Link
              href="/products"
              onClick={() => setActiveMenu(null)}
              className="inline-flex items-center gap-1 hover:text-blue-600 transition-colors font-semibold text-blue-600"
            >
              All Trackers <ChevronDown className="w-3.5 h-3.5" />
            </Link>

            {activeMenu === 'All Trackers' && (
              <div className="absolute left-4 right-4 top-full bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden z-50 whitespace-normal">
                <div className="p-6 grid grid-cols-4 gap-6 divide-x divide-slate-100">
                  <div className="space-y-5">
                    <div>
                      <h4 className="font-bold text-[11px] uppercase tracking-wider text-slate-400 pb-1.5 border-b border-slate-100 mb-2.5">
                        Magnetic GPS Trackers
                      </h4>
                      <ul className="space-y-1.5 text-xs text-slate-600">
                        <li><Link href="/products?category=Magnetic+GPS" onClick={() => setActiveMenu(null)} className="hover:text-blue-600">All Magnetic GPS Trackers</Link></li>
                        <li><Link href="/products/the-micro-magnetic-4-covert-car-asset-tracker" onClick={() => setActiveMenu(null)} className="hover:text-blue-600 font-semibold text-slate-900">THE MICRO MAGNETIC 4</Link></li>
                        <li><Link href="/products/trackershop-pro-pod-5-magnetic-gps" onClick={() => setActiveMenu(null)} className="hover:text-blue-600">Pro Pod 5 Magnetic GPS</Link></li>
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-bold text-[11px] uppercase tracking-wider text-slate-400 pb-1.5 border-b border-slate-100 mb-2.5">
                        Brands
                      </h4>
                      <div className="grid grid-cols-2 gap-x-3 gap-y-1.5">
                        {MEGA_BRANDS.map((b) => (
                          <Link
                            key={b}
                            href={`/products?brand=${encodeURIComponent(b)}`}
                            onClick={() => setActiveMenu(null)}
                            className="text-xs text-slate-600 hover:text-blue-600 font-medium truncate transition-colors"
                          >
                            {b}
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="pl-6 space-y-5">
                    <div>
                      <h4 className="font-bold text-[11px] uppercase tracking-wider text-slate-400 pb-1.5 border-b border-slate-100 mb-2.5">
                        Personal GPS Trackers
                      </h4>
                      <ul className="space-y-1.5 text-xs text-slate-600">
                        <li><Link href="/products?category=Personal+GPS" onClick={() => setActiveMenu(null)} className="hover:text-blue-600">All Personal GPS Trackers</Link></li>
                        <li><Link href="/products/trackershop-dementia-gps-tracker" onClick={() => setActiveMenu(null)} className="hover:text-blue-600">Dementia Trackers</Link></li>
                        <li><Link href="/products/trackershop-kids-gps-tracker" onClick={() => setActiveMenu(null)} className="hover:text-blue-600">Kids GPS Trackers</Link></li>
                        <li><Link href="/products/trackershop-lone-worker-gps-tracker" onClick={() => setActiveMenu(null)} className="hover:text-blue-600">Lone Worker Trackers</Link></li>
                        <li><Link href="/products/trackershop-leaflet-distribution-gps-tracker" onClick={() => setActiveMenu(null)} className="hover:text-blue-600">Leaflet Distribution Trackers</Link></li>
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-bold text-[11px] uppercase tracking-wider text-slate-400 pb-1.5 border-b border-slate-100 mb-2.5">
                        Accessories
                      </h4>
                      <ul className="space-y-1.5 text-xs text-slate-600">
                        <li><Link href="/products?category=Topup+Credits" onClick={() => setActiveMenu(null)} className="hover:text-blue-600">GPS Tracker Topup Credits</Link></li>
                      </ul>
                    </div>
                  </div>

                  <div className="pl-6">
                    <h4 className="font-bold text-[11px] uppercase tracking-wider text-slate-400 pb-1.5 border-b border-slate-100 mb-2.5">
                      Vehicle &amp; Asset Trackers
                    </h4>
                    <ul className="space-y-2 text-xs text-slate-600">
                      <li><Link href="/products?install=without" onClick={() => setActiveMenu(null)} className="hover:text-blue-600 font-semibold text-emerald-700">Without Installation (34+)</Link></li>
                      <li><Link href="/products?install=with" onClick={() => setActiveMenu(null)} className="hover:text-blue-600 font-semibold text-indigo-700">With Installation (14 Fitted)</Link></li>
                      <li><Link href="/products/trackershop-electric-vehicle-ev-gps-tracker" onClick={() => setActiveMenu(null)} className="hover:text-blue-600">Electric Vehicle (EV) Trackers</Link></li>
                      <li><Link href="/products/trackershop-vessel-boat-marine-gps-tracker" onClick={() => setActiveMenu(null)} className="hover:text-blue-600">Vessel and Boat Trackers</Link></li>
                      <li><Link href="/vehicles/motorhomes" onClick={() => setActiveMenu(null)} className="hover:text-blue-600">Motorhome &amp; Caravan Trackers</Link></li>
                      <li><Link href="/vehicles/plant-machinery" onClick={() => setActiveMenu(null)} className="hover:text-blue-600">Plant, Van &amp; Trailer Trackers</Link></li>
                    </ul>
                  </div>

                  <div className="pl-6">
                    <h4 className="font-bold text-[11px] uppercase tracking-wider text-slate-400 pb-1.5 border-b border-slate-100 mb-2.5">
                      Vehicle Manufacturer
                    </h4>
                    <div className="grid grid-cols-2 gap-x-3 gap-y-1.5">
                      {MEGA_MAKES.map((m) => (
                        <Link
                          key={m}
                          href={`/products?make=${encodeURIComponent(m)}`}
                          onClick={() => setActiveMenu(null)}
                          className="text-xs text-slate-600 hover:text-blue-600 font-medium truncate transition-colors"
                        >
                          {m}
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="bg-slate-50 border-t border-slate-200 px-6 py-3 flex items-center justify-between text-xs">
                  <span className="text-slate-500">
                    Need help choosing Thatcham S5 vs S7 or Ghost-II? Call <strong className="text-slate-800">07845 991999</strong>
                  </span>
                  <Link
                    href="/products"
                    onClick={() => setActiveMenu(null)}
                    className="font-semibold text-blue-600 hover:underline"
                  >
                    View All 48 Trackers →
                  </Link>
                </div>
              </div>
            )}
          </div>

          {SIMPLE_GROUPS.map((group) => (
            <div key={group.label} className="relative py-5" onMouseEnter={() => setActiveMenu(group.label)}>
              <Link
                href={group.href}
                onClick={() => setActiveMenu(null)}
                className="inline-flex items-center gap-1 hover:text-blue-600 transition-colors"
              >
                {group.label}
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </Link>
              {activeMenu === group.label && (
                <div className="absolute left-0 top-full w-72 bg-white rounded-2xl border border-slate-200 shadow-xl p-2 z-50">
                  {group.items.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setActiveMenu(null)}
                      className="block px-3 py-2 rounded-xl hover:bg-slate-50 transition-colors"
                    >
                      <div className="text-xs font-bold text-slate-900">{item.label}</div>
                      <div className="text-[11px] text-slate-500 whitespace-normal">{item.desc}</div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-2.5 shrink-0">
          <form onSubmit={handleQuickSearch} className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              placeholder="Search trackers, S5, Ghost..."
              className="w-48 xl:w-56 pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </form>
          <Link
            href="/crm"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 whitespace-nowrap shadow-sm"
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            CRM Portal
          </Link>
        </div>

        <button
          type="button"
          className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700"
          onClick={() => setOpen(!open)}
          aria-label="Toggle Menu"
        >
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {open && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3 max-h-[80vh] overflow-y-auto">
          <Link href="/products" onClick={() => setOpen(false)} className="block py-1.5 text-sm font-bold text-blue-600">
            All Trackers (48)
          </Link>
          <Link href="/products?install=without" onClick={() => setOpen(false)} className="block py-1.5 text-sm text-slate-700">
            Without Installation (34+)
          </Link>
          <Link href="/products?category=Personal+GPS" onClick={() => setOpen(false)} className="block py-1.5 text-sm text-slate-700">
            Personal GPS (Dementia / Kids / Lone Worker)
          </Link>
          <Link href="/fleet-tracking" onClick={() => setOpen(false)} className="block py-1.5 text-sm text-slate-700">
            10-Truck Live Fleet
          </Link>
          <Link href="/crm" onClick={() => setOpen(false)} className="block w-full text-center py-2.5 rounded-lg bg-slate-900 text-white text-sm font-semibold">
            CRM Portal
          </Link>
        </div>
      )}
    </header>
  );
}
