import Link from 'next/link';
import { MapPin, ShieldCheck, Wrench, Clock } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-10">
      <div className="space-y-3">
        <span className="text-xs font-bold uppercase tracking-wider text-blue-600">ABOUT VELTRACKERS</span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
          Bradford BD9 Fitting Centre &amp; UK-Wide GPS Security
        </h1>
        <p className="text-slate-600 text-base leading-relaxed">
          Operating from Highfield Garage, Frizinghall Road, Bradford BD9 4JB, VELTRACKERS (Invisi Track UK Ltd)
          combines TASSA-registered immobiliser engineering, Thatcham S5/S7 approved vehicle recovery, Samsara-grade
          10-truck fleet telemetry, and 34+ self-install TrackerShop units.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-slate-50 rounded-2xl border border-slate-200 p-5 space-y-2">
          <Clock className="w-6 h-6 text-blue-600" />
          <h2 className="font-bold text-slate-900">3-Day Mobile Fitting SLA</h2>
          <p className="text-xs text-slate-600">
            From deposit confirmation to installed vehicle within 3 working days across Bradford, Leeds, Wakefield,
            Halifax, Huddersfield &amp; nationwide.
          </p>
        </div>
        <div className="bg-slate-50 rounded-2xl border border-slate-200 p-5 space-y-2">
          <ShieldCheck className="w-6 h-6 text-emerald-600" />
          <h2 className="font-bold text-slate-900">Authorised CAN-PHANTOM &amp; S5</h2>
          <p className="text-xs text-slate-600">
            Certified ScorpionTrack, Autowatch Ghost-II, and GlobalMetrics-verified hardware with instant digital
            insurer certificates.
          </p>
        </div>
        <div className="bg-slate-50 rounded-2xl border border-slate-200 p-5 space-y-2">
          <MapPin className="w-6 h-6 text-indigo-600" />
          <h2 className="font-bold text-slate-900">Highfield Garage Workshop</h2>
          <p className="text-xs text-slate-600">
            Frizinghall Road, Bradford BD9 4JB • Mon–Sat 9am to 8pm • Direct WhatsApp &amp; Phone: 07845 991999.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link href="/products" className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700">
          Browse All Trackers
        </Link>
        <Link href="/contact" className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-800 text-sm font-semibold hover:bg-slate-50">
          <Wrench className="w-4 h-4 inline mr-1.5" /> Book a Fitting / Contact Us
        </Link>
      </div>
    </div>
  );
}
