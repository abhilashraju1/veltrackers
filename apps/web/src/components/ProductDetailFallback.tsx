'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { apiFetch, Product } from '@/lib/api';
import { ProductDetailInteractive } from '@/components/ProductDetailInteractive';

export function ProductDetailFallback({ slug }: { slug: string }) {
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    apiFetch<Product>(`/products/${encodeURIComponent(slug)}`)
      .then((res) => setProduct(res))
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-20 text-center text-sm text-slate-500">
        Loading tracker details...
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4">
        <div className="text-center space-y-4 max-w-md">
          <h1 className="text-3xl font-extrabold text-slate-900">404 — Page Not Found</h1>
          <p className="text-sm text-slate-500">The requested tracker or page could not be found.</p>
          <Link
            href="/products"
            className="inline-block px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700"
          >
            Browse All Trackers
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6">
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
