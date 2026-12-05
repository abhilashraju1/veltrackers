import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Customer Feedback | VELTRACKERS',
  robots: { index: false, follow: false },
};

export default function FeedbackLayout({ children }: { children: React.ReactNode }) {
  return children;
}
