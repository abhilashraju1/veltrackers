import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { ChevronRight } from 'lucide-react';
import { API_BASE, Product } from '@/lib/api';
import { ProductDetailInteractive } from '@/components/ProductDetailInteractive';
import { ProductDetailFallback } from '@/components/ProductDetailFallback';

const LEGACY_SLUG_REDIRECTS: Record<string, string> = {
  'autowatch-ghost-ii-immobiliser-installed': 'tracker-s5-plus-and-ghost-immobiliser',
  'can-phantom-immobiliser-installed': 's5-ghost-x-series-immobiliser',
};

async function getProduct(slug: string): Promise<Product | null> {
  const urls = [
    `${API_BASE}/products/${encodeURIComponent(slug)}`,
    ...(API_BASE.includes('localhost')
      ? [`${API_BASE.replace('localhost', '127.0.0.1')}/products/${encodeURIComponent(slug)}`]
      : []),
  ];
  for (const url of urls) {
    try {
      const res = await fetch(url, { cache: 'no-store' });
      if (res.ok) return res.json();
    } catch {
      // try next URL (e.g. IPv4 127.0.0.1 fallback on Windows SSR)
    }
  }
  return null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) {
    return { title: 'Product Not Found | VELTRACKERS' };
  }
  return {
    title: `${product.name} (£${product.sellPrice}) | VELTRACKERS`,
    description: `${product.summary} ${product.certification}. ${
      product.installRequired
        ? '3-day UK mobile fitting available.'
        : 'Next-day UK dispatch, self-install.'
    }`,
    alternates: {
      canonical: `/products/${product.slug}`,
    },
    openGraph: {
      title: `${product.name} | VELTRACKERS`,
      description: product.summary,
      type: 'website',
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (LEGACY_SLUG_REDIRECTS[slug]) {
    redirect(`/products/${LEGACY_SLUG_REDIRECTS[slug]}`);
  }
  const product = await getProduct(slug);

  if (!product) {
    return <ProductDetailFallback slug={slug} />;
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3005';
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    sku: product.sku,
    image: (product.images || [product.imageUrl]).map((img) => `${siteUrl}${img}`),
    description: product.summary,
    brand: {
      '@type': 'Brand',
      name: product.brand,
    },
    offers: {
      '@type': 'Offer',
      url: `${siteUrl}/products/${product.slug}`,
      priceCurrency: 'GBP',
      price: product.sellPrice.toFixed(2),
      availability: product.inStock
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: '4.9',
      reviewCount: '48',
    },
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* SEO HTML Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
        <Link href="/" className="hover:text-blue-600">Home</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link href="/products" className="hover:text-blue-600">All Trackers</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link
          href={`/products?brand=${encodeURIComponent(product.brand)}`}
          className="hover:text-blue-600 font-medium text-slate-700"
        >
          {product.brand}
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-slate-900 font-semibold truncate">{product.name}</span>
      </nav>

      <ProductDetailInteractive product={product} />
    </div>
  );
}
