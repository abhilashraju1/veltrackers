import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3005';
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/crm'],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
