import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') || '';
  const isLocal = !configuredUrl || configuredUrl.includes('localhost') || configuredUrl.includes('127.0.0.1');

  return {
    rules: [
      {
        userAgent: '*',
        ...(isLocal
          ? { disallow: '/' }
          : {
              allow: '/',
              disallow: ['/crm', '/track', '/quote/', '/invoice/', '/feedback/'],
            }),
      },
    ],
    ...(isLocal ? {} : { sitemap: `${configuredUrl}/sitemap.xml` }),
  };
}
