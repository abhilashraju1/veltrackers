'use client';

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-6 max-w-md w-full text-center space-y-3">
        <h2 className="font-bold text-slate-900">Something went wrong</h2>
        <p className="text-xs text-slate-500">{error.message}</p>
        <button
          type="button"
          onClick={reset}
          className="px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold"
        >
          Try again
        </button>
      </div>
    </div>
  );
}
