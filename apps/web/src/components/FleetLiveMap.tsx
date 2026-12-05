'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { Truck, Navigation, RefreshCw, Fuel, Radio, ShieldAlert } from 'lucide-react';
import { apiFetch, TruckTelemetry } from '@/lib/api';

const LeafletMapCanvas = dynamic(() => import('./LeafletMapCanvas'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[340px] bg-slate-100 flex items-center justify-center text-xs text-slate-500">
      Loading interactive UK road map...
    </div>
  ),
});

export function FleetLiveMap({
  compact = false,
  mode = 'demo',
}: {
  compact?: boolean;
  mode?: 'demo' | 'live';
}) {
  const [trucks, setTrucks] = useState<TruckTelemetry[]>([]);
  const [selected, setSelected] = useState<TruckTelemetry | null>(null);
  const [stats, setStats] = useState({ totalTrucks: 10, movingCount: 8, idleCount: 1, stoppedCount: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadTelemetry = async () => {
    try {
      const data = await apiFetch<{
        totalTrucks: number;
        movingCount: number;
        idleCount: number;
        stoppedCount: number;
        trucks: TruckTelemetry[];
      }>('/fleet/telemetry?mode=demo');
      setError('');
      setTrucks(data.trucks);
      setStats({
        totalTrucks: data.totalTrucks,
        movingCount: data.movingCount,
        idleCount: data.idleCount,
        stoppedCount: data.stoppedCount,
      });
      setSelected((prev) => {
        if (!prev) return data.trucks[0] || null;
        return data.trucks.find((t) => t.id === prev.id) || data.trucks[0] || null;
      });
    } catch {
      setError('Demonstration telemetry is temporarily unavailable.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTelemetry();
    const timer = setInterval(loadTelemetry, 5000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                mode === 'live'
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'bg-blue-100 text-blue-700'
              }`}
            >
              <Radio className="w-3 h-3 animate-pulse" />
              INTERACTIVE FLEET DEMONSTRATION
            </span>
            <h3 className="font-bold text-slate-900 text-sm sm:text-base">
              10-Truck Haulage &amp; Fleet Location
            </h3>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Simulated demonstration dataset • Live fleet vehicles require staff authentication
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span className="px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200">
            Moving: {stats.movingCount}
          </span>
          <span className="px-2.5 py-1 rounded-md bg-amber-50 text-amber-700 border border-amber-200">
            Idle: {stats.idleCount}
          </span>
          <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 border border-slate-200">
            Stopped: {stats.stoppedCount}
          </span>
          <button
            type="button"
            onClick={loadTelemetry}
            className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-600"
            title="Refresh Telemetry"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {error && (
        <div className="px-5 py-2.5 bg-amber-50 border-b border-amber-200 text-xs text-amber-800 flex items-center justify-between">
          <span>{error}</span>
          <button type="button" onClick={loadTelemetry} className="font-semibold underline">
            Retry
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 min-w-0">
        <div className="lg:col-span-7 flex flex-col border-b lg:border-b-0 lg:border-r border-slate-200 min-w-0">
          <LeafletMapCanvas
            trucks={trucks}
            selectedId={selected?.id || null}
            onSelect={(t) => setSelected(t)}
          />

          {selected && (
            <div className="bg-white border-t border-slate-200 p-3.5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Navigation className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-900">
                    {selected.unitCode} ({selected.reg}) — {selected.driver}
                  </div>
                  <div className="text-xs text-slate-500">
                    {selected.route} • {selected.locationName} ({selected.lat}, {selected.lng})
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-4 text-xs">
                <span className="inline-flex items-center gap-1 text-slate-700 font-medium">
                  <Fuel className="w-3.5 h-3.5 text-blue-600" /> {selected.fuelPct}%
                </span>
                <span className="text-slate-500 font-mono">IMEI: {selected.imei}</span>
                {selected.status === 'Idle' && (
                  <span className="inline-flex items-center gap-1 text-amber-600 font-semibold">
                    <ShieldAlert className="w-3.5 h-3.5" /> Idle Alert
                  </span>
                )}
                <span className="text-emerald-600 font-semibold">{selected.lastPing}</span>
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 max-h-[410px] overflow-y-auto divide-y divide-slate-100">
          {loading && trucks.length === 0 ? (
            <div className="p-6 text-sm text-slate-500">Loading 10-truck telemetry...</div>
          ) : (
            trucks.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setSelected(t)}
                className={`w-full text-left px-4 py-3 flex items-center justify-between hover:bg-slate-50 transition-colors ${
                  selected?.id === t.id ? 'bg-blue-50/70' : ''
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Truck className="w-4 h-4 text-blue-600 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 truncate">
                      {t.unitCode} • {t.reg}
                    </div>
                    <div className="text-xs text-slate-500 truncate">
                      {t.driver} • {t.locationName}
                    </div>
                  </div>
                </div>
                <div className="text-right shrink-0 ml-2">
                  <div className="text-xs font-bold text-slate-900">{t.speedMph} mph</div>
                  <div
                    className={`text-[11px] font-semibold ${
                      t.status === 'Moving'
                        ? 'text-emerald-600'
                        : t.status === 'Idle'
                        ? 'text-amber-600'
                        : 'text-slate-500'
                    }`}
                  >
                    {t.status}
                  </div>
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
