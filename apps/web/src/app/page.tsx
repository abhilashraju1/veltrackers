'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  Award,
  Car,
  Cog,
  Compass,
  MapPin,
  Phone,
  Radio,
  Truck,
} from 'lucide-react';
import { apiFetch, CertificateItem, Product } from '@/lib/api';
import { QuoteOrderModal } from '@/components/QuoteOrderModal';
import { HeroShowcase } from '@/components/home/HeroShowcase';
import {
  BentoSolutionsSection,
  InstallationJourneySection,
} from '@/components/home/InteractiveHomeSections';
import { VehicleProtectionFinder } from '@/components/home/VehicleProtectionFinder';
import { HomepageProductCard } from '@/components/home/HomepageProductCard';
import { HomepageFaqSection } from '@/components/home/HomepageFaqSection';
import {
  ErrorRecoveryBanner,
  ProductSkeletonGrid,
  SecondaryLinkButton,
  SectionHeader,
} from '@/components/ui/Primitives';

gsap.registerPlugin(ScrollTrigger);

const FleetLiveMap = dynamic(
  () => import('@/components/FleetLiveMap').then((mod) => mod.FleetLiveMap),
  {
    ssr: false,
    loading: () => (
      <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] h-[380px] flex items-center justify-center text-sm text-[#64748B]">
        Loading interactive fleet demonstration...
      </div>
    ),
  },
);

const VEHICLE_CATEGORIES = [
  {
    slug: 'cars',
    title: 'Cars & Keyless 4x4s',
    subtitle: 'Thatcham S5+, S7 & Ghost-II immobilisers for high-value SUVs and performance vehicles.',
    href: '/vehicles/cars',
    tag: 'Thatcham S5 / Ghost-II',
    icon: Car,
    categories: ['Thatcham S5', 'Thatcham S7', 'Ghost Immobiliser'],
  },
  {
    slug: 'vans',
    title: 'Vans & Commercial',
    subtitle: 'Hardwired 4G trackers and OBD-II plug-and-play units for trades and delivery fleets.',
    href: '/vehicles/vans',
    tag: 'Trades & Couriers',
    icon: Truck,
    categories: ['OBD Plug & Play', 'Fleet & Haulage', 'Magnetic GPS'],
  },
  {
    slug: 'motorhomes',
    title: 'Motorhomes & Caravans',
    subtitle: 'Insurance-approved S7 systems and battery-terminal pods for touring and storage.',
    href: '/vehicles/motorhomes',
    tag: 'UK & EU Coverage',
    icon: Compass,
    categories: ['Thatcham S7', 'Asset & Plant', 'Magnetic GPS'],
  },
  {
    slug: 'plant-machinery',
    title: 'Plant & Machinery',
    subtitle: 'Long-life magnetic and rugged IP-rated asset trackers for trailers and excavators.',
    href: '/vehicles/plant-machinery',
    tag: 'Rugged Asset Pods',
    icon: Cog,
    categories: ['Asset & Plant', 'Magnetic GPS', 'Fleet & Haulage'],
  },
];

const INSTALLATION_STEPS = [
  {
    step: '01',
    title: 'Find your protection',
    description: 'Use the Vehicle Protection Finder or browse by category to match Thatcham S5/S7, Ghost-II, or self-install units.',
  },
  {
    step: '02',
    title: 'Select your product',
    description: 'Compare verified hardware specifications, included subscriptions, and fitting options with transparent pricing.',
  },
  {
    step: '03',
    title: 'Arrange installation',
    description: 'Choose Bradford BD9 workshop fitting, UK mobile engineer scheduling, or direct dispatch for self-install trackers.',
  },
  {
    step: '04',
    title: 'Get protected',
    description: 'Track your booking status online and receive your certification documentation upon completion.',
  },
];

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [counts, setCounts] = useState({ total: 0, without: 0, with: 0 });
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [productsError, setProductsError] = useState('');
  const [certs, setCerts] = useState<CertificateItem[]>([]);
  const [featuredTab, setFeaturedTab] = useState<'all' | 'with' | 'without'>('all');
  const [modalProduct, setModalProduct] = useState<Product | null>(null);

  const loadHomepageData = useCallback(async () => {
    setLoadingProducts(true);
    setProductsError('');
    try {
      const [prodRes, certRes] = await Promise.all([
        apiFetch<{ items: Product[]; total: number; withoutInstallCount: number; withInstallCount: number }>('/products'),
        apiFetch<CertificateItem[]>('/certificates').catch(() => [] as CertificateItem[]),
      ]);
      setProducts(prodRes.items || []);
      setCounts({
        total: prodRes.total || prodRes.items?.length || 0,
        without: prodRes.withoutInstallCount || 0,
        with: prodRes.withInstallCount || 0,
      });
      setCerts(certRes || []);
    } catch {
      setProductsError('Unable to load catalogue products right now. Please try again.');
    } finally {
      setLoadingProducts(false);
    }
  }, []);

  const pageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadHomepageData();
  }, [loadHomepageData]);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.from('.vehicle-card', {
          y: 18,
          opacity: 0,
          duration: 0.5,
          stagger: 0.08,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: '.vehicle-grid', start: 'top 84%', once: true },
        });
        gsap.from('.trust-card', {
          y: 16,
          opacity: 0,
          duration: 0.5,
          stagger: 0.08,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: '.trust-grid', start: 'top 84%', once: true },
        });
      }, pageRef);
      return () => ctx.revert();
    });
    return () => mm.revert();
  }, []);

  useEffect(() => {
    if (loadingProducts) return;
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.fromTo(
          '.featured-card-wrap',
          { y: 12, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.4, stagger: 0.06, ease: 'power2.out', clearProps: 'transform,opacity' },
        );
      }, pageRef);
      return () => ctx.revert();
    });
    return () => mm.revert();
  }, [loadingProducts, featuredTab]);

  const featuredProducts = products
    .filter((p) => {
      if (featuredTab === 'with') return p.installRequired;
      if (featuredTab === 'without') return !p.installRequired;
      return true;
    })
    .slice(0, 4);

  return (
    <div ref={pageRef} className="bg-white text-[#1E293B]">
      {/* Section 3: Signature White-First Automotive Hero */}
      <HeroShowcase totalCount={counts.total} withoutCount={counts.without} />

      {/* Section 4: Interactive Vehicle Protection Finder */}
      <VehicleProtectionFinder />

      {/* Section 5: Explore by Vehicle */}
      <section aria-labelledby="vehicles-heading" className="bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          <SectionHeader
            eyebrow="Explore by Vehicle"
            title="Tailored protection for every vehicle class"
            description="Select your vehicle category to view compatible Thatcham-approved trackers, immobilisers, and asset hardware."
            action={
              <Link
                href="/products"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:underline"
              >
                View all products <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            }
          />

          <div className="vehicle-grid mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {VEHICLE_CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const matchCount = products.filter((p) => cat.categories.includes(p.category)).length;
              return (
                <Link
                  key={cat.slug}
                  href={cat.href}
                  className="vehicle-card group rounded-2xl border border-[#E2E8F0] bg-white hover:border-[#2563EB]/60 hover:bg-[#F8FAFC] hover:shadow-sm p-6 flex flex-col justify-between gap-5 transition-all"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-block text-[11px] font-semibold text-[#2563EB] bg-[#EFF6FF] px-2.5 py-1 rounded-md">
                        {cat.tag}
                      </span>
                      <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-[#0B1220] group-hover:text-[#2563EB] group-hover:border-[#2563EB]/40 transition-colors">
                        <Icon className="w-4 h-4" aria-hidden="true" />
                      </span>
                    </div>
                    <h3 className="font-display font-bold text-lg text-[#0B1220] group-hover:text-[#2563EB] transition-colors">
                      {cat.title}
                    </h3>
                    <p className="text-sm text-[#64748B] leading-relaxed">{cat.subtitle}</p>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#F1F5F9]">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B1220] group-hover:text-[#2563EB]">
                      Browse {cat.title.split(' ')[0]} <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                    {matchCount > 0 && (
                      <span className="text-[11px] font-medium text-[#64748B] tabular-nums">
                        {matchCount} systems
                      </span>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 6: Discover Security Solutions */}
      <BentoSolutionsSection withCount={counts.with} withoutCount={counts.without} />

      {/* Section 7: Featured Existing Products */}
      <section aria-labelledby="featured-heading" className="bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <SectionHeader
              eyebrow="Live Catalogue"
              title="Featured security hardware"
              description="Retrieved directly from the Veltrackers catalogue with live stock status and verified pricing."
            />

            <div className="inline-flex p-1 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] self-start">
              {[
                { key: 'all', label: 'All Featured' },
                { key: 'with', label: 'Fitted Systems' },
                { key: 'without', label: 'Self-Install' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setFeaturedTab(tab.key as 'all' | 'with' | 'without')}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    featuredTab === tab.key
                      ? 'bg-white text-[#0B1220] shadow-xs border border-[#E2E8F0]'
                      : 'text-[#64748B] hover:text-[#0B1220]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {productsError && <ErrorRecoveryBanner message={productsError} onRetry={loadHomepageData} />}

          {loadingProducts ? (
            <ProductSkeletonGrid count={4} />
          ) : featuredProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredProducts.map((product) => (
                <div key={product.id} className="featured-card-wrap">
                  <HomepageProductCard product={product} onOrderClick={setModalProduct} />
                </div>
              ))}
            </div>
          ) : (
            !productsError && (
              <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-8 text-center text-sm text-[#64748B]">
                No featured products matched this filter.{' '}
                <Link href="/products" className="text-[#2563EB] font-semibold hover:underline">
                  Browse the full catalogue
                </Link>
                .
              </div>
            )
          )}

          <div className="flex justify-center pt-2">
            <SecondaryLinkButton href="/products">
              Browse All {counts.total > 0 ? `${counts.total} ` : ''}Security Products <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </SecondaryLinkButton>
          </div>
        </div>
      </section>

      {/* Section 8: Professional Installation Experience */}
      <InstallationJourneySection steps={INSTALLATION_STEPS} />

      {/* Section 9: Interactive Fleet Demonstration */}
      <section aria-labelledby="fleet-demo-heading" className="bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <SectionHeader
              eyebrow="Interactive Fleet Demonstration"
              title="Explore real-time telematics on our 10-truck UK demo"
              description="Simulated demonstration telemetry along UK haulage corridors. Private customer fleets require authenticated staff access."
            />
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#EFF6FF] border border-blue-200 text-[#1D4ED8] text-xs font-semibold self-start">
              <Radio className="w-3.5 h-3.5" aria-hidden="true" /> Synthetic Demo Mode
            </span>
          </div>

          <FleetLiveMap compact mode="demo" />
        </div>
      </section>

      {/* Section 10: Commercial & Fleet Solutions */}
      <section aria-labelledby="commercial-heading" className="bg-[#F8FAFC] border-y border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6">
            <div className="group rounded-3xl bg-white border border-[#E2E8F0] shadow-sm hover:shadow-md transition-all overflow-hidden">
              <img
                src="/images/vel06/commercial-fleet-white.jpg"
                alt="Modern commercial van in pearl-white studio representing Veltrackers fleet hardware"
                className="w-full h-auto object-cover group-hover:scale-[1.02] transition-transform duration-500"
              />
            </div>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
              Commercial &amp; Fleet
            </p>
            <h2 id="commercial-heading" className="font-display text-2xl sm:text-3xl font-bold text-[#0B1220]">
              Hardware &amp; visibility built for vans, HGVs, and plant
            </h2>
            <p className="text-sm sm:text-base text-[#64748B] leading-relaxed">
              Equip commercial vans, trailers, and plant assets with hardwired 12V/24V gateways, OBD-II units, and
              long-life magnetic pods—supported by centralised booking and installation management.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/vehicles/vans"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors"
              >
                Explore Van &amp; Fleet Units <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <SecondaryLinkButton href="/contact">Request Fleet Quote</SecondaryLinkButton>
            </div>
          </div>
        </div>
      </section>

      {/* Section 11: Trust, Certification & Customer Support */}
      <section aria-labelledby="trust-heading" className="bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 space-y-10">
          <SectionHeader
            eyebrow="Compliance & Support"
            title="Verified standards and direct specialist support"
            description="Every system is backed by recognised certification standards and our Bradford BD9 workshop team."
          />

          <div className="trust-grid grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {certs.length > 0 ? (
                certs.slice(0, 4).map((cert) => (
                  <div
                    key={cert.id}
                    className="trust-card rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 space-y-2 hover:border-[#2563EB]/40 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#2563EB]">
                      <span className="inline-flex items-center gap-1.5">
                        <Award className="w-4 h-4" aria-hidden="true" />
                        {cert.issuer}
                      </span>
                      <span className="font-mono text-[11px] text-[#64748B]">{cert.code}</span>
                    </div>
                    <h3 className="font-display font-bold text-sm text-[#0B1220]">{cert.title}</h3>
                    <p className="text-xs text-[#64748B] leading-relaxed">{cert.scope}</p>
                  </div>
                ))
              ) : (
                <div className="sm:col-span-2 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-6 flex items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h3 className="font-display font-bold text-base text-[#0B1220]">
                      Thatcham, TASSA &amp; UKCA Compliance
                    </h3>
                    <p className="text-sm text-[#64748B]">
                      View full certification documentation and insurer guidance.
                    </p>
                  </div>
                  <SecondaryLinkButton href="/certifications">View Certificates</SecondaryLinkButton>
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-6 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <h3 className="font-display font-bold text-lg text-[#0B1220]">Need help choosing?</h3>
                <p className="text-sm text-[#64748B] leading-relaxed">
                  Speak directly with our Bradford BD9 team for vehicle compatibility or quotation support.
                </p>
                <div className="space-y-2 pt-1 text-sm text-[#0B1220]">
                  <a href="tel:+447845991999" className="flex items-center gap-2 font-mono font-semibold hover:text-[#2563EB]">
                    <Phone className="w-4 h-4 text-[#2563EB]" aria-hidden="true" />
                    07845 991999
                  </a>
                  <p className="flex items-start gap-2 text-xs text-[#64748B]">
                    <MapPin className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
                    Highfield Garage, Frizinghall Road, Bradford BD9 4JB
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <SecondaryLinkButton href="/track" className="text-xs px-3">
                  Track Booking
                </SecondaryLinkButton>
                <Link
                  href="/contact"
                  className="min-h-[44px] inline-flex items-center justify-center rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors"
                >
                  Contact Us
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 12: FAQ */}
      <HomepageFaqSection />

      {/* Existing Booking & Quote Modal */}
      {modalProduct && (
        <QuoteOrderModal
          isOpen={Boolean(modalProduct)}
          product={modalProduct}
          onClose={() => setModalProduct(null)}
        />
      )}
    </div>
  );
}
