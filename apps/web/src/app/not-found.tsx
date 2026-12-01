import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
      <h1 className="text-3xl font-extrabold text-slate-900">404 — Page Not Found</h1>
      <p className="text-sm text-slate-600">The requested tracker or page could not be found.</p>
      <Link
        href="/products"
        className="inline-block px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold"
      >
        Browse All Trackers
      </Link>
    </div>
  );
}
