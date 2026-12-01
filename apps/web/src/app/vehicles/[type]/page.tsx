'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { apiFetch, Product } from '@/lib/api';
import { ProductCard } from '@/components/ProductCard';
import { QuoteOrderModal } from '@/components/QuoteOrderModal';

const VEHICLE_META: Record<string, { title: string; subtitle: string; filterCategories: string[] }> = {
  cars: {
    title: 'Car & Keyless 4x4 Trackers & Ghost Immobilisers',
    subtitle: 'Thatcham S5+, S7 & Autowatch Ghost-II protection for Range Rover, BMW, Mercedes, Audi, and performance cars.',
    filterCategories: ['Thatcham S5', 'Thatcham S7', 'Ghost Immobiliser'],
  },
  vans: {
    title: 'Van, Commercial & Courier GPS Trackers',
    subtitle: 'OBD-II plug-and-play fleet units, magnetic pods, and hardwired 4G trackers for trades and commercial vans.',
    filterCategories: ['OBD Plug & Play', 'Fleet & Haulage', 'Magnetic GPS'],
  },
  motorhomes: {
    title: 'Motorhome, Caravan & Leisure Trackers',
    subtitle: 'Thatcham S7 insurance-approved & battery-terminal self-fit trackers with EU roaming coverage.',
    filterCategories: ['Thatcham S7', 'Asset & Plant', 'Magnetic GPS'],
  },
  'plant-machinery': {
    title: 'Plant, HGV Trailer & Machinery Asset Trackers',
    subtitle: '180-day magnetic pods, solar asset beacons, and rugged IP68 trackers for excavators, skips, and trailers.',
    filterCategories: ['Asset & Plant', 'Magnetic GPS', 'Fleet & Haulage'],
  },
};

export default function VehicleCategoryPage() {
  const params = useParams<{ type: string }>();
  const type = params?.type || 'cars';
  const meta = VEHICLE_META[type] || VEHICLE_META.cars;

  const [products, setProducts] = useState<Product[]>([]);
  const [modalProduct, setModalProduct] = useState<Product | null>(null);

  useEffect(() => {
    apiFetch<{ items: Product[] }>('/products')
      .then((res) => {
        setProducts(res.items.filter((p) => meta.filterCategories.includes(p.category)));
      })
      .catch(() => {});
  }, [type, meta.filterCategories]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div>
        <Link href="/products" className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline mb-3">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to All Trackers
        </Link>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold mb-2 block w-fit">
          <ShieldCheck className="w-3.5 h-3.5" /> UK Insurer &amp; Fleet Approved
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900">{meta.title}</h1>
        <p className="text-slate-600 text-sm sm:text-base mt-2 max-w-2xl">{meta.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} onOrderClick={setModalProduct} />
        ))}
      </div>

      <QuoteOrderModal isOpen={Boolean(modalProduct)} onClose={() => setModalProduct(null)} product={modalProduct} />
    </div>
  );
}
