'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ShieldCheck, Phone, Menu, X, Search, ChevronDown } from 'lucide-react';
import { useEffect, useState } from 'react';
import { apiFetch, Product } from '@/lib/api';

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
      { label: 'TRACKER S5 + Ghost Immobiliser', desc: 'Autowatch CAN-bus stealth PIN + S5', href: '/products/tracker-s5-plus-and-ghost-immobiliser' },
      { label: 'Scorpion X-Series + S5 Bundle', desc: 'Bradford BD9 & UK nationwide fitting', href: '/products/s5-ghost-x-series-immobiliser' },
      { label: 'VehicleSecure Faraday & Locks', desc: 'Relay shields & OBD blockers', href: '/products?brand=VehicleSecure' },
    ],
  },
  {
    label: 'Fleet & Haulage',
    href: '/fleet-tracking',
    items: [
      { label: '10-Truck Live Demo', desc: 'Interactive M62/M1 haulage map', href: '/fleet-tracking' },
      { label: 'HGV & Fleet Hardware', desc: '24V/12V gateways & OBD-II fleet units', href: '/products?q=Fleet' },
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
      { label: 'Track My Booking', desc: 'Check fitting slot, engineer & invoice', href: '/track' },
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
  const [navProducts, setNavProducts] = useState<Product[]>([]);
  const [navCounts, setNavCounts] = useState({ total: 0, without: 0, with: 0 });

  useEffect(() => {
    apiFetch<{ total: number; withoutInstallCount: number; withInstallCount: number; items: Product[] }>('/products')
      .then((res) => {
        setNavProducts(res.items || []);
        setNavCounts({
          total: res.total || res.items?.length || 0,
          without: res.withoutInstallCount || 0,
          with: res.withInstallCount || 0,
        });
      })
      .catch(() => {});
  }, []);

  const liveBrands = Array.from(new Set(navProducts.map((p) => p.brand).filter(Boolean))).sort();
  const liveCategories = Array.from(new Set(navProducts.map((p) => p.category).filter(Boolean))).sort();
  const featuredSelfInstall = navProducts.filter((p) => !p.installRequired).slice(0, 4);
  const featuredFitted = navProducts.filter((p) => p.installRequired).slice(0, 4);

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
                        Categories (Live)
                      </h4>
                      <ul className="space-y-1.5 text-xs text-slate-600">
                        {liveCategories.map((cat) => (
                          <li key={cat}>
                            <Link
                              href={`/products?category=${encodeURIComponent(cat)}`}
                              onClick={() => setActiveMenu(null)}
                              className="hover:text-blue-600 font-medium"
                            >
                              {cat}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-bold text-[11px] uppercase tracking-wider text-slate-400 pb-1.5 border-b border-slate-100 mb-2.5">
                        Brands
                      </h4>
                      <div className="grid grid-cols-2 gap-x-3 gap-y-1.5">
                        {(liveBrands.length > 0 ? liveBrands : MEGA_BRANDS).map((b) => (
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
                        Self-Install Trackers
                      </h4>
                      <ul className="space-y-1.5 text-xs text-slate-600">
                        <li>
                          <Link href="/products?install=without" onClick={() => setActiveMenu(null)} className="hover:text-blue-600 font-semibold text-emerald-700">
                            All Self-Install {navCounts.without ? `(${navCounts.without})` : ''}
                          </Link>
                        </li>
                        {featuredSelfInstall.map((p) => (
                          <li key={p.id}>
                            <Link href={`/products/${p.slug}`} onClick={() => setActiveMenu(null)} className="hover:text-blue-600 block truncate">
                              {p.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="pl-6">
                    <h4 className="font-bold text-[11px] uppercase tracking-wider text-slate-400 pb-1.5 border-b border-slate-100 mb-2.5">
                      Fitted Security &amp; Fleet
                    </h4>
                    <ul className="space-y-2 text-xs text-slate-600">
                      <li>
                        <Link href="/products?install=with" onClick={() => setActiveMenu(null)} className="hover:text-blue-600 font-semibold text-indigo-700">
                          All Fitted Systems {navCounts.with ? `(${navCounts.with})` : ''}
                        </Link>
                      </li>
                      {featuredFitted.map((p) => (
                        <li key={p.id}>
                          <Link href={`/products/${p.slug}`} onClick={() => setActiveMenu(null)} className="hover:text-blue-600 block truncate">
                            {p.name}
                          </Link>
                        </li>
                      ))}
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
                    View All {navCounts.total ? `${navCounts.total} ` : ''}Trackers →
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
          <form onSubmit={handleQuickSearch} className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              placeholder="Search trackers, S5, Ghost..."
              className="w-full pl-8 pr-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-xs focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </form>
          <Link href="/products" onClick={() => setOpen(false)} className="block py-1.5 text-sm font-bold text-blue-600">
            All Trackers
          </Link>
          <Link href="/products?install=without" onClick={() => setOpen(false)} className="block py-1.5 text-sm text-slate-700">
            Without Installation
          </Link>
          <Link href="/products?category=Asset+%26+Plant" onClick={() => setOpen(false)} className="block py-1.5 text-sm text-slate-700">
            Asset &amp; Portable GPS
          </Link>
          <Link href="/fleet-tracking" onClick={() => setOpen(false)} className="block py-1.5 text-sm text-slate-700">
            10-Truck Live Fleet
          </Link>
          <Link href="/track" onClick={() => setOpen(false)} className="block py-1.5 text-sm font-semibold text-blue-600">
            Track My Booking
          </Link>
        </div>
      )}
    </header>
  );
}
