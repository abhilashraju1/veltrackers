import { FleetLiveMap } from '@/components/FleetLiveMap';
import Link from 'next/link';
import { CheckCircle2, Truck } from 'lucide-react';

export default function FleetTrackingPage() {
  const plans = [
    {
      name: 'Self-Install Fleet Lite',
      price: '£8.99',
      unit: '/vehicle/mo',
      features: ['OBD-II or Magnetic 4G GPS', 'Live 15s location updates', 'HMRC mileage & geofencing', 'No long-term contract'],
    },
    {
      name: 'Haulage Pro (10+ Trucks)',
      price: '£12.99',
      unit: '/truck/mo',
      featured: true,
      features: ['5-second live telemetry', '10-truck unified map console', 'Ignition, idle & fuel alerts', '365-day route replay & API'],
    },
    {
      name: 'Thatcham S5+ Fleet Security',
      price: '£14.99',
      unit: '/vehicle/mo',
      features: ['24/7 SVR Control Centre', 'ADR Driver Tag + App', 'Remote immobilisation', 'Insurance certificate issued'],
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-12 overflow-x-hidden">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-600">
            <Truck className="w-4 h-4" /> SAMSARA-GRADE HAULAGE TELEMETRY
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-1">
            Live Fleet &amp; 10-Truck Haulage Tracking
          </h1>
          <p className="text-slate-600 mt-2 max-w-2xl text-sm sm:text-base">
            Monitor all 10 trucks in real time across UK &amp; EU corridors—live speed, route status, driver ID,
            fuel level, and IMEI device health in one white-label VELTRACKERS console.
          </p>
        </div>
        <Link
          href="/products?category=Fleet+%26+Haulage"
          className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700"
        >
          Shop Fleet Hardware
        </Link>
      </div>

      <FleetLiveMap />

      <div>
        <h2 className="text-2xl font-bold text-slate-900 mb-6">Fleet Subscription Plans</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`rounded-2xl p-6 border ${
                plan.featured
                  ? 'border-blue-600 bg-blue-50/30 shadow-md'
                  : 'border-slate-200 bg-white'
              }`}
            >
              <h3 className="font-bold text-lg text-slate-900">{plan.name}</h3>
              <div className="mt-3 mb-5">
                <span className="text-3xl font-extrabold text-slate-900">{plan.price}</span>
                <span className="text-sm text-slate-500 ml-1">{plan.unit}</span>
              </div>
              <ul className="space-y-2.5 text-sm text-slate-700 mb-6">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <Link
                href="/products?category=Fleet+%26+Haulage"
                className="block w-full text-center py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800"
              >
                Select Hardware
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
