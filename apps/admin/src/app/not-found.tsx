import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-6 max-w-md w-full text-center space-y-3">
        <h2 className="font-bold text-slate-900">Page not found</h2>
        <Link href="/" className="inline-block px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold">
          Back to Admin Portal
        </Link>
      </div>
    </div>
  );
}
