'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ShieldCheck,
  Truck,
  ArrowRight,
  Award,
  Wrench,
  PackageCheck,
  Radio,
  Star,
  Lock,
  Search,
} from 'lucide-react';
import { apiFetch, CertificateItem, Product } from '@/lib/api';
import { FleetLiveMap } from '@/components/FleetLiveMap';
import { ProductCard } from '@/components/ProductCard';
import { QuoteOrderModal } from '@/components/QuoteOrderModal';

export default function HomePage() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [counts, setCounts] = useState({ without: 34, with: 8 });
  const [certs, setCerts] = useState<CertificateItem[]>([]);
  const [modalProduct, setModalProduct] = useState<Product | null>(null);
  const [regInput, setRegInput] = useState('');
  const [postcodeInput, setPostcodeInput] = useState('BD9 4JB');

  useEffect(() => {
    apiFetch<{ items: Product[]; withoutInstallCount: number; withInstallCount: number }>('/products')
      .then((res) => {
        setProducts(res.items);
        setCounts({ without: res.withoutInstallCount, with: res.withInstallCount });
      })
      .catch(() => {});

    apiFetch<CertificateItem[]>('/certificates')
      .then(setCerts)
      .catch(() => {});
  }, []);

  const handleRegCheck = (e: React.FormEvent) => {
    e.preventDefault();
    const q = regInput.trim();
    router.push(q ? `/products?install=with&q=${encodeURIComponent(q)}` : '/products?install=with');
  };

  const featuredWithInstall = products.filter((p) => p.installRequired).slice(0, 4);
  const featuredWithoutInstall = products.filter((p) => !p.installRequired).slice(0, 4);

  return (
    <div className="bg-white">
      {/* Conversion-First Hero */}
      <section className="border-b border-slate-200 bg-gradient-to-br from-slate-50 via-white to-blue-50/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold">
              <ShieldCheck className="w-4 h-4" />
              Thatcham S5/S7 • Autowatch Ghost-II • GlobalMetrics Verified
            </div>

            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.08]">
              Smarter GPS Tracking for{' '}
              <span className="text-blue-600">10-Truck Fleets</span> &amp; High-Value Vehicles.
            </h1>

            <p className="text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed">
              Samsara-grade live haulage telemetry, {counts.without}+ self-install magnetic &amp; OBD trackers, and
              nationwide mobile fitting for ScorpionTrack S5+ and Ghost-II immobilisers.
            </p>

            {/* Instant UK Reg & Postcode Compatibility Bar */}
            <form
              onSubmit={handleRegCheck}
              className="bg-white p-2 rounded-2xl border border-slate-200 shadow-md flex flex-col sm:flex-row items-stretch sm:items-center gap-2 max-w-xl"
            >
              <div className="flex items-center flex-1 bg-amber-300/20 border border-amber-300 rounded-xl px-3 py-2">
                <span className="text-[10px] font-extrabold bg-blue-700 text-white px-1.5 py-0.5 rounded mr-2">
                  UK
                </span>
                <input
                  value={regInput}
                  onChange={(e) => setRegInput(e.target.value.toUpperCase())}
                  placeholder="ENTER REG (e.g. BD23 KLP)"
                  className="bg-transparent text-sm font-bold text-slate-900 placeholder:text-slate-400 uppercase outline-none w-full"
                />
              </div>
              <input
                value={postcodeInput}
                onChange={(e) => setPostcodeInput(e.target.value.toUpperCase())}
                placeholder="POSTCODE"
                className="sm:w-28 px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold uppercase outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 whitespace-nowrap"
              >
                <Search className="w-4 h-4" /> Check &amp; Quote
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/products?install=without"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs sm:text-sm font-semibold hover:bg-slate-800 whitespace-nowrap"
              >
                <PackageCheck className="w-4 h-4 text-emerald-400" />
                {counts.without}+ Self-Install Trackers
              </Link>
              <Link
                href="/products?install=with"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-800 text-xs sm:text-sm font-semibold hover:bg-slate-50 whitespace-nowrap"
              >
                <Wrench className="w-4 h-4 text-blue-600" />
                Fitted Systems ({counts.with})
              </Link>
              <Link
                href="/fleet-tracking"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:underline px-2 whitespace-nowrap"
              >
                <Truck className="w-4 h-4" /> 10-Truck Live Demo →
              </Link>
            </div>
          </div>

          {/* Right Column: Live Telemetry & Security Preview Card */}
          <div className="lg:col-span-5">
            <div className="bg-slate-900 text-white rounded-3xl p-6 shadow-xl border border-slate-800 space-y-5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400">
                  <Radio className="w-3.5 h-3.5 animate-pulse" /> LIVE FLEET FEED
                </span>
                <span className="text-[11px] text-slate-400 font-mono">10/10 UNITS ONLINE</span>
              </div>

              <div className="bg-slate-800/80 rounded-2xl p-4 border border-slate-700/70 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs text-slate-400">Active Haulage Corridor</div>
                    <div className="font-bold text-base">VLT-HGV-01 • YX72 VLT</div>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 text-xs font-bold">
                    56 mph • Moving
                  </span>
                </div>
                <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                  <div className="h-full w-3/4 bg-gradient-to-r from-blue-500 to-emerald-400 rounded-full" />
                </div>
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>M62 J26 Chain Bar (Bradford → Leeds)</span>
                  <span>Fuel 82%</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-800/60 rounded-xl p-3.5 border border-slate-700/60">
                  <Lock className="w-4 h-4 text-blue-400 mb-1.5" />
                  <div className="text-xs font-bold">Ghost-II Immobiliser</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">Zero RF • 20-Press PIN</div>
                </div>
                <div className="bg-slate-800/60 rounded-xl p-3.5 border border-slate-700/60">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 mb-1.5" />
                  <div className="text-xs font-bold">Thatcham S5+ SVR</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">24/7 Police Liaison</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust & Payment Strip */}
      <section className="border-b border-slate-200 bg-white py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 text-xs font-semibold text-slate-500">
          <div className="flex items-center gap-1.5 text-slate-800">
            <Star className="w-4 h-4 text-emerald-500 fill-emerald-500" />
            <span>4.9/5 Trustpilot Rated • Bradford BD9 4JB</span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <span>THATCHAM S5 &amp; S7</span>
            <span>TASSA AUTHORISED</span>
            <span>GLOBALMETRICS CERTIFIED</span>
            <span>STRIPE • KLARNA • CLEARPAY</span>
          </div>
        </div>
      </section>

      {/* Live 10-Truck Fleet & Haulage Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600">FLEET &amp; HAULAGE</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Live 10-Truck Location &amp; Telemetry Map
            </h2>
          </div>
          <Link
            href="/fleet-tracking"
            className="text-sm font-semibold text-blue-600 hover:underline inline-flex items-center gap-1"
          >
            Open Full Fleet Console <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <FleetLiveMap compact />
      </section>

      {/* With Installation Section */}
      <section className="bg-slate-50 border-y border-slate-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                INVISITRACK MOBILE &amp; GARAGE FITTING
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
                With Professional Installation
              </h2>
            </div>
            <Link
              href="/products?install=with"
              className="text-sm font-semibold text-blue-600 hover:underline inline-flex items-center gap-1"
            >
              View All Installed Systems ({counts.with}) <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {featuredWithInstall.map((p) => (
              <ProductCard key={p.id} product={p} onOrderClick={setModalProduct} />
            ))}
          </div>
        </div>
      </section>

      {/* Without Installation Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-600">
              SELF-INSTALL &amp; MAGNETIC TRACKERS
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Without Installation ({counts.without}+ Units)
            </h2>
          </div>
          <Link
            href="/products?install=without"
            className="text-sm font-semibold text-blue-600 hover:underline inline-flex items-center gap-1"
          >
            Filter All {counts.without}+ Self-Install Trackers <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {featuredWithoutInstall.map((p) => (
            <ProductCard key={p.id} product={p} onOrderClick={setModalProduct} />
          ))}
        </div>
      </section>

      {/* GlobalMetrics & Certifications */}
      <section className="bg-slate-50 border-t border-slate-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-blue-600">VERIFIED COMPLIANCE</p>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
                GlobalMetrics &amp; Thatcham Certifications
              </h2>
            </div>
            <Link
              href="/certifications"
              className="text-sm font-semibold text-blue-600 hover:underline inline-flex items-center gap-1"
            >
              View All Certificates <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {certs.map((c) => (
              <div key={c.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <Award className="w-6 h-6 text-blue-600" />
                  <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                    {c.code}
                  </span>
                </div>
                <h3 className="font-bold text-slate-900 text-sm mb-1">{c.title}</h3>
                <p className="text-xs text-slate-500 mb-3">{c.scope}</p>
                <div className="text-[11px] text-slate-400 border-t border-slate-100 pt-2">
                  Issuer: {c.issuer} • Valid to {c.validUntil}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <QuoteOrderModal
        isOpen={Boolean(modalProduct)}
        onClose={() => setModalProduct(null)}
        product={modalProduct}
      />
    </div>
  );
}
