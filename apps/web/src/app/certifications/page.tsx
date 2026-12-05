'use client';

import { useEffect, useState } from 'react';
import { Award, ShieldCheck, CheckCircle2, Eye, X } from 'lucide-react';
import { apiFetch, CertificateItem } from '@/lib/api';

export default function CertificationsPage() {
  const [certs, setCerts] = useState<CertificateItem[]>([]);
  const [activeCert, setActiveCert] = useState<CertificateItem | null>(null);

  useEffect(() => {
    apiFetch<CertificateItem[]>('/certificates').then(setCerts).catch(() => {});
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-10">
      <div>
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-600">
          <ShieldCheck className="w-4 h-4" /> GLOBALMETRICS &amp; THATCHAM ASSURANCE
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-1">
          Verified Certificates &amp; Compliance
        </h1>
        <p className="text-slate-600 mt-2 max-w-2xl text-sm sm:text-base">
          Every VELTRACKERS installation and GlobalMetrics-audited unit carries verifiable compliance
          documentation for UK insurers, fleet operators, and haulage contracts.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {certs.map((c) => (
          <div key={c.id} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <Award className="w-6 h-6" />
              </div>
              <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
                ACTIVE • {c.code}
              </span>
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">{c.title}</h2>
              <p className="text-sm text-slate-600 mt-1">{c.scope}</p>
            </div>
            <div className="flex items-center justify-between text-xs text-slate-500 pt-3 border-t border-slate-100">
              <span className="inline-flex items-center gap-1 text-slate-700 font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" /> {c.issuer} • Valid to {c.validUntil}
              </span>
              <button
                type="button"
                onClick={() => setActiveCert(c)}
                className="inline-flex items-center gap-1 text-blue-600 font-semibold hover:underline"
              >
                <Eye className="w-3.5 h-3.5" /> View Certificate
              </button>
            </div>
          </div>
        ))}
      </div>

      {activeCert && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-2xl border-4 border-double border-blue-200 shadow-2xl max-w-lg w-full p-8 space-y-5 relative">
            <button
              type="button"
              onClick={() => setActiveCert(null)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              aria-label="Close certificate"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="text-center space-y-2 border-b border-slate-200 pb-4">
              <Award className="w-10 h-10 text-blue-600 mx-auto" />
              <div className="text-xs font-bold uppercase tracking-widest text-blue-600">
                Certificate of Compliance
              </div>
              <h3 className="text-xl font-extrabold text-slate-900">{activeCert.title}</h3>
              <div className="font-mono text-xs text-slate-500">Reference: {activeCert.code}</div>
            </div>
            <div className="space-y-2 text-sm text-slate-700">
              <p>
                <strong>Issued To:</strong> VELTRACKERS (Invisi Track UK Ltd, Bradford BD9 4JB)
              </p>
              <p>
                <strong>Assurance Body:</strong> {activeCert.issuer}
              </p>
              <p>
                <strong>Verified Scope:</strong> {activeCert.scope}
              </p>
              <p>
                <strong>Valid Until:</strong> {activeCert.validUntil}
              </p>
            </div>
            <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-xs text-emerald-700 font-semibold">
              <span className="inline-flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" /> Digitally Verified
              </span>
              <button
                type="button"
                onClick={() => setActiveCert(null)}
                className="px-4 py-2 rounded-lg bg-slate-900 text-white font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
