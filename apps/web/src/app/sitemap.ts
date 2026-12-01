import type { MetadataRoute } from 'next';
import { API_BASE, Product } from '@/lib/api';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3005';
  const staticRoutes = [
    '',
    '/products',
    '/fleet-tracking',
    '/certifications',
    '/about',
    '/contact',
    '/vehicles/cars',
    '/vehicles/vans',
    '/vehicles/motorhomes',
    '/vehicles/plant-machinery',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: route === '' ? 1 : 0.8,
  }));

  let productRoutes: MetadataRoute.Sitemap = [];
  try {
    const res = await fetch(`${API_BASE}/products`, { cache: 'no-store' });
    if (res.ok) {
      const data = (await res.json()) as { items: Product[] };
      productRoutes = (data.items || []).map((p) => ({
        url: `${baseUrl}/products/${p.slug}`,
        lastModified: new Date(),
        changeFrequency: 'weekly' as const,
        priority: 0.7,
      }));
    }
  } catch {
    // Fallback to static routes if API offline during build
  }

  return [...staticRoutes, ...productRoutes];
}
