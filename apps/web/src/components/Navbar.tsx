'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ShieldCheck,
  Phone,
  Menu,
  X,
  Search,
  ChevronDown,
  MapPin,
  Wrench,
  PackageCheck,
  ArrowRight,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { apiFetch, Product } from '@/lib/api';

const FALLBACK_BRANDS = [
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

const VEHICLE_MAKES = [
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

const NAV_GROUPS = [
  {
    id: 'vehicles',
    label: 'By Vehicle',
    href: '/vehicles/cars',
    items: [
      { label: 'Cars & Keyless 4x4s', desc: 'Thatcham S5/S7 & Ghost-II protection', href: '/vehicles/cars' },
      { label: 'Vans & Commercial', desc: 'Hardwired, OBD-II & courier security', href: '/vehicles/vans' },
      { label: 'Motorhomes & Caravans', desc: 'Leisure S7 & battery-terminal pods', href: '/vehicles/motorhomes' },
      { label: 'Plant & Machinery', desc: 'Magnetic & rugged asset trackers', href: '/vehicles/plant-machinery' },
    ],
  },
  {
    id: 'solutions',
    label: 'Solutions',
    href: '/products',
    items: [
      { label: 'Self-Install Trackers', desc: 'Magnetic, OBD-II & battery-fit units', href: '/products?install=without' },
      { label: 'Professionally Fitted', desc: 'Thatcham S5, S7 & Ghost-II systems', href: '/products?install=with' },
      { label: 'Ghost Immobilisers', desc: 'Autowatch CAN-bus stealth PIN', href: '/products?category=Ghost+Immobiliser' },
      { label: 'Interactive Fleet Demo', desc: '10-truck UK corridor demonstration', href: '/fleet-tracking' },
    ],
  },
  {
    id: 'support',
    label: 'Support',
    href: '/certifications',
    items: [
      { label: 'Track My Booking', desc: 'Check fitting slot & invoice status', href: '/track' },
      { label: 'Certifications', desc: 'Thatcham, TASSA & UKCA compliance', href: '/certifications' },
      { label: 'About Veltrackers', desc: 'Bradford BD9 workshop & UK fitting', href: '/about' },
      { label: 'Contact & Quote', desc: 'Speak with our specialists', href: '/contact' },
    ],
  },
];

export function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [expandedMobileGroup, setExpandedMobileGroup] = useState<string | null>('vehicles');
  const [quickQuery, setQuickQuery] = useState('');
  const [navProducts, setNavProducts] = useState<Product[]>([]);
  const [navCounts, setNavCounts] = useState({ total: 0, without: 0, with: 0 });

  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeDrawerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let active = true;
    apiFetch<{ total: number; withoutInstallCount: number; withInstallCount: number; items: Product[] }>('/products')
      .then((res) => {
        if (!active) return;
        setNavProducts(res.items || []);
        setNavCounts({
          total: res.total || res.items?.length || 0,
          without: res.withoutInstallCount || 0,
          with: res.withInstallCount || 0,
        });
      })
      .catch(() => {
        // Fallback arrays handle navigation links if products fail to load
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    setActiveMenu(null);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (mobileOpen) {
          setMobileOpen(false);
          menuButtonRef.current?.focus();
        } else if (activeMenu) {
          setActiveMenu(null);
        }
      }
    };
    const onPointerDown = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setActiveMenu(null);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
    };
  }, [activeMenu, mobileOpen]);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
      setTimeout(() => closeDrawerRef.current?.focus(), 10);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const liveBrands = Array.from(new Set(navProducts.map((p) => p.brand).filter(Boolean))).sort();
  const liveCategories = Array.from(new Set(navProducts.map((p) => p.category).filter(Boolean))).sort();
  const featuredSelfInstall = navProducts.filter((p) => !p.installRequired).slice(0, 4);
  const featuredFitted = navProducts.filter((p) => p.installRequired).slice(0, 4);

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = quickQuery.trim();
    setActiveMenu(null);
    setMobileOpen(false);
    router.push(q ? `/products?q=${encodeURIComponent(q)}` : '/products');
  };

  const toggleMenu = (key: string) => {
    setActiveMenu((prev) => (prev === key ? null : key));
  };

  return (
    <>
    <header ref={headerRef} className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-[#E2E8F0]">
      {/* Subtle White-First Utility Strip */}
      <div className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-xs text-[#64748B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-9 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 overflow-hidden whitespace-nowrap">
            <span className="inline-flex items-center gap-1.5 text-[#047857] font-semibold truncate">
              <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] shrink-0" aria-hidden="true" />
              <span>
                Thatcham S5/S7 &amp; Ghost-II
                <span className="hidden min-[380px]:inline"> Specialists</span>
              </span>
            </span>
            <span className="hidden sm:inline text-[#CBD5E1]" aria-hidden="true">
              |
            </span>
            <span className="hidden sm:inline-flex items-center gap-1 text-[#64748B]">
              <MapPin className="w-3.5 h-3.5 text-[#2563EB]" aria-hidden="true" />
              Bradford BD9 Workshop &amp; UK Mobile Fitting
            </span>
          </div>
          <div className="flex items-center gap-4 shrink-0">
            <Link href="/track" className="hidden md:inline hover:text-[#0B1220] font-medium transition-colors">
              Track Booking
            </Link>
            <a
              href="tel:+447845991999"
              className="inline-flex items-center gap-1.5 text-[#0B1220] hover:text-[#2563EB] font-semibold whitespace-nowrap transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-[#2563EB]" aria-hidden="true" />
              <span className="font-mono">07845 991999</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main White Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 relative">
        <Link href="/" className="flex items-center gap-2.5 shrink-0 whitespace-nowrap group" aria-label="Veltrackers Home">
          <span className="w-9 h-9 rounded-xl bg-[#0B1220] group-hover:bg-[#2563EB] text-white flex items-center justify-center transition-colors">
            <ShieldCheck className="w-5 h-5" aria-hidden="true" />
          </span>
          <span className="leading-none font-display text-lg font-extrabold tracking-tight text-[#0B1220]">
            VEL<span className="text-[#2563EB]">TRACKERS</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-0.5 xl:gap-1 text-[13px] xl:text-sm font-medium text-[#1E293B]"
          onMouseLeave={() => setActiveMenu(null)}
        >
          {/* All Trackers Mega-Menu Trigger */}
          <div className="relative py-3" onMouseEnter={() => setActiveMenu('trackers')}>
            <button
              type="button"
              aria-expanded={activeMenu === 'trackers'}
              aria-controls="mega-menu-trackers"
              onClick={() => toggleMenu('trackers')}
              className={`inline-flex items-center gap-1 px-2.5 xl:px-3 py-2 rounded-lg transition-colors whitespace-nowrap ${
                activeMenu === 'trackers' || pathname?.startsWith('/products')
                  ? 'text-[#2563EB] bg-[#EFF6FF] font-semibold'
                  : 'text-[#1E293B] hover:text-[#0B1220] hover:bg-[#F8FAFC]'
              }`}
            >
              Trackers &amp; Security
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${activeMenu === 'trackers' ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </button>

            {activeMenu === 'trackers' && (
              <div
                id="mega-menu-trackers"
                className="absolute left-0 top-full w-[760px] bg-white rounded-2xl border border-[#E2E8F0] shadow-xl p-6 z-50"
              >
                <div className="grid grid-cols-3 gap-6">
                  <div className="space-y-4">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B] pb-2 border-b border-[#E2E8F0] mb-2.5">
                        Categories
                      </p>
                      <ul className="space-y-1.5 text-xs">
                        <li>
                          <Link
                            href="/products"
                            onClick={() => setActiveMenu(null)}
                            className="font-semibold text-[#2563EB] hover:underline"
                          >
                            View Full Catalogue {navCounts.total ? `(${navCounts.total})` : ''}
                          </Link>
                        </li>
                        {liveCategories.slice(0, 6).map((cat) => (
                          <li key={cat}>
                            <Link
                              href={`/products?category=${encodeURIComponent(cat)}`}
                              onClick={() => setActiveMenu(null)}
                              className="text-[#1E293B] hover:text-[#2563EB] transition-colors"
                            >
                              {cat}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B] pb-2 border-b border-[#E2E8F0] mb-2.5">
                        Brands
                      </p>
                      <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs">
                        {(liveBrands.length > 0 ? liveBrands : FALLBACK_BRANDS).slice(0, 8).map((brand) => (
                          <Link
                            key={brand}
                            href={`/products?brand=${encodeURIComponent(brand)}`}
                            onClick={() => setActiveMenu(null)}
                            className="text-[#1E293B] hover:text-[#2563EB] truncate transition-colors"
                          >
                            {brand}
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="border-l border-[#E2E8F0] pl-6 space-y-5">
                    <div>
                      <Link
                        href="/products?install=without"
                        onClick={() => setActiveMenu(null)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#047857] hover:underline mb-2"
                      >
                        <PackageCheck className="w-3.5 h-3.5" aria-hidden="true" />
                        Self-Install {navCounts.without ? `(${navCounts.without})` : ''}
                      </Link>
                      <ul className="space-y-1.5 text-xs text-[#1E293B]">
                        {featuredSelfInstall.map((p) => (
                          <li key={p.id}>
                            <Link
                              href={`/products/${p.slug}`}
                              onClick={() => setActiveMenu(null)}
                              className="hover:text-[#2563EB] block truncate"
                            >
                              {p.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <Link
                        href="/products?install=with"
                        onClick={() => setActiveMenu(null)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:underline mb-2"
                      >
                        <Wrench className="w-3.5 h-3.5" aria-hidden="true" />
                        Professionally Fitted {navCounts.with ? `(${navCounts.with})` : ''}
                      </Link>
                      <ul className="space-y-1.5 text-xs text-[#1E293B]">
                        {featuredFitted.map((p) => (
                          <li key={p.id}>
                            <Link
                              href={`/products/${p.slug}`}
                              onClick={() => setActiveMenu(null)}
                              className="hover:text-[#2563EB] block truncate"
                            >
                              {p.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="border-l border-[#E2E8F0] pl-6">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B] pb-2 border-b border-[#E2E8F0] mb-2.5">
                      By Vehicle Make
                    </p>
                    <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs">
                      {VEHICLE_MAKES.map((make) => (
                        <Link
                          key={make}
                          href={`/products?make=${encodeURIComponent(make)}`}
                          onClick={() => setActiveMenu(null)}
                          className="text-[#1E293B] hover:text-[#2563EB] truncate transition-colors"
                        >
                          {make}
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {NAV_GROUPS.map((group) => (
            <div key={group.id} className="relative py-3" onMouseEnter={() => setActiveMenu(group.id)}>
              <button
                type="button"
                aria-expanded={activeMenu === group.id}
                aria-controls={`mega-menu-${group.id}`}
                onClick={() => toggleMenu(group.id)}
                className={`inline-flex items-center gap-1 px-2.5 xl:px-3 py-2 rounded-lg transition-colors whitespace-nowrap ${
                  activeMenu === group.id
                    ? 'text-[#2563EB] bg-[#EFF6FF] font-semibold'
                    : 'text-[#1E293B] hover:text-[#0B1220] hover:bg-[#F8FAFC]'
                }`}
              >
                {group.label}
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${activeMenu === group.id ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>

              {activeMenu === group.id && (
                <div
                  id={`mega-menu-${group.id}`}
                  className="absolute left-0 top-full w-80 bg-white rounded-2xl border border-[#E2E8F0] shadow-xl p-3 z-50"
                >
                  <ul className="space-y-1">
                    {group.items.map((item) => (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={() => setActiveMenu(null)}
                          className="block rounded-xl px-3.5 py-2.5 hover:bg-[#F8FAFC] transition-colors"
                        >
                          <div className="text-xs font-semibold text-[#0B1220]">{item.label}</div>
                          <div className="text-[11px] text-[#64748B] mt-0.5">{item.desc}</div>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}

          <Link
            href="/fleet-tracking"
            className={`px-3 py-2 rounded-lg transition-colors whitespace-nowrap ${
              pathname === '/fleet-tracking'
                ? 'text-[#2563EB] bg-[#EFF6FF] font-semibold'
                : 'text-[#1E293B] hover:text-[#0B1220] hover:bg-[#F8FAFC]'
            }`}
          >
            Fleet Demo
          </Link>
        </nav>

        {/* Desktop Search & Primary CTA */}
        <div className="hidden lg:flex items-center gap-2 shrink-0">
          <Link
            href="/products"
            aria-label="Search products"
            className="inline-flex xl:hidden items-center justify-center w-10 h-10 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-white text-[#0B1220] transition-colors"
          >
            <Search className="w-4 h-4" aria-hidden="true" />
          </Link>
          <form onSubmit={handleQuickSearch} className="relative hidden xl:block" role="search" aria-label="Search trackers">
            <label htmlFor="header-product-search" className="sr-only">
              Search products, SKUs, or brands
            </label>
            <input
              id="header-product-search"
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              placeholder="Search trackers or SKUs..."
              className="w-52 h-10 pl-9 pr-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white text-xs text-[#0B1220] placeholder:text-[#64748B] transition-colors"
            />
            <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
          </form>

          <Link
            href="/contact"
            className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold whitespace-nowrap transition-colors"
          >
            Get Quote <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>

        {/* Mobile Menu Trigger */}
        <div className="flex lg:hidden items-center gap-2">
          <Link
            href="/products"
            aria-label="Browse catalogue"
            className="inline-flex items-center justify-center w-11 h-11 rounded-xl border border-[#E2E8F0] text-[#0B1220] hover:bg-[#F8FAFC]"
          >
            <Search className="w-4 h-4" aria-hidden="true" />
          </Link>
          <button
            ref={menuButtonRef}
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setMobileOpen(true)}
            className="inline-flex items-center justify-center w-11 h-11 rounded-xl border border-[#E2E8F0] bg-white text-[#0B1220] hover:bg-[#F8FAFC]"
          >
            <Menu className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="fixed inset-0 z-50 lg:hidden bg-[#0B1220]/40 backdrop-blur-xs flex justify-end"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setMobileOpen(false);
              menuButtonRef.current?.focus();
            }
          }}
        >
          <div className="w-full max-w-sm bg-white h-full overflow-y-auto shadow-2xl border-l border-[#E2E8F0] flex flex-col">
            <div className="px-5 h-16 border-b border-[#E2E8F0] flex items-center justify-between shrink-0">
              <span className="font-display font-extrabold text-base text-[#0B1220]">
                VEL<span className="text-[#2563EB]">TRACKERS</span>
              </span>
              <button
                ref={closeDrawerRef}
                type="button"
                aria-label="Close navigation menu"
                onClick={() => {
                  setMobileOpen(false);
                  menuButtonRef.current?.focus();
                }}
                className="inline-flex items-center justify-center w-11 h-11 rounded-xl border border-[#E2E8F0] text-[#0B1220] hover:bg-[#F8FAFC]"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="p-5 space-y-5 flex-1">
              <form onSubmit={handleQuickSearch} role="search" aria-label="Mobile product search" className="flex gap-2">
                <label htmlFor="mobile-product-search" className="sr-only">
                  Search trackers or SKUs
                </label>
                <input
                  id="mobile-product-search"
                  value={quickQuery}
                  onChange={(e) => setQuickQuery(e.target.value)}
                  placeholder="Search trackers, brands, SKUs..."
                  className="flex-1 h-11 px-3.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-sm text-[#0B1220]"
                />
                <button
                  type="submit"
                  className="h-11 px-4 rounded-xl bg-[#2563EB] text-white text-sm font-semibold"
                >
                  Go
                </button>
              </form>

              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  href="/products?install=without"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-1.5 min-h-[44px] px-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#0B1220]"
                >
                  <PackageCheck className="w-4 h-4 text-[#047857]" aria-hidden="true" />
                  Self-Install
                </Link>
                <Link
                  href="/products?install=with"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-1.5 min-h-[44px] px-3 rounded-xl border border-[#E2E8F0] bg-[#EFF6FF] text-xs font-semibold text-[#2563EB]"
                >
                  <Wrench className="w-4 h-4" aria-hidden="true" />
                  Fitted Systems
                </Link>
              </div>

              <div className="divide-y divide-[#E2E8F0] border-y border-[#E2E8F0]">
                {NAV_GROUPS.map((group) => {
                  const isExpanded = expandedMobileGroup === group.id;
                  return (
                    <div key={group.id} className="py-2">
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        onClick={() => setExpandedMobileGroup(isExpanded ? null : group.id)}
                        className="w-full min-h-[44px] flex items-center justify-between text-sm font-semibold text-[#0B1220]"
                      >
                        <span>{group.label}</span>
                        <ChevronDown
                          className={`w-4 h-4 text-[#64748B] transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                          aria-hidden="true"
                        />
                      </button>
                      {isExpanded && (
                        <ul className="pb-2 space-y-1">
                          {group.items.map((item) => (
                            <li key={item.href}>
                              <Link
                                href={item.href}
                                onClick={() => setMobileOpen(false)}
                                className="block rounded-lg px-3 py-2 text-sm text-[#1E293B] hover:bg-[#F8FAFC]"
                              >
                                {item.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="space-y-2.5 pt-2">
                <Link
                  href="/contact"
                  onClick={() => setMobileOpen(false)}
                  className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] text-white text-sm font-semibold"
                >
                  Request a Quote <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/track"
                  onClick={() => setMobileOpen(false)}
                  className="w-full min-h-[44px] inline-flex items-center justify-center rounded-xl border border-[#E2E8F0] text-sm font-semibold text-[#0B1220]"
                >
                  Track My Booking
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
