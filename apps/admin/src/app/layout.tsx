import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'VELTRACKERS Admin & CRM',
  description: 'InvisiTrack Operations, Inventory, Booking & Live Fleet Platform',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
