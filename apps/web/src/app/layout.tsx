import type { Metadata } from 'next';
import './globals.css';
import { LayoutShell } from '@/components/LayoutShell';

export const metadata: Metadata = {
  title: 'VELTRACKERS | Fleet & Haulage GPS Tracking, Thatcham S5/S7 & Ghost Immobilisers',
  description:
    'Live 10-truck fleet & haulage GPS tracking, Thatcham S5/S7 approved vehicle trackers, Autowatch Ghost-II immobilisers, and 34+ self-install GPS units.',
};

const localBusinessJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'AutoRepair',
  name: 'VELTRACKERS (Invisi Track UK Ltd)',
  telephone: '+447845991999',
  email: 'info@veltrackers.co.uk',
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Highfield Garage, Frizinghall Road',
    addressLocality: 'Bradford',
    postalCode: 'BD9 4JB',
    addressCountry: 'GB',
  },
  areaServed: ['Bradford', 'Leeds', 'Wakefield', 'Halifax', 'Huddersfield', 'United Kingdom'],
  openingHours: 'Mo-Sa 09:00-20:00',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body suppressHydrationWarning className="min-h-screen bg-white text-slate-900">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd) }}
        />
        <LayoutShell>{children}</LayoutShell>
      </body>
    </html>
  );
}
