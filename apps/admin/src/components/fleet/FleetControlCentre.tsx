'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import {
  Crosshair,
  List,
  Map as MapIcon,
  Maximize2,
  Minimize2,
  RefreshCw,
} from 'lucide-react';
import { apiFetch, TruckTelemetry } from '@/lib/api';
import {
  EmptyState,
  ErrorBanner,
  MetricCard,
  PageHeader,
  SearchFilterBar,
  StatusBadge,
} from '@/components/ui/AdminUI';
import { classifyTelemetryFreshness } from '@/components/fleet/TelemetryFreshness';
import { VehicleInspectionPanel } from '@/components/fleet/VehicleInspectionPanel';

const LeafletMapCanvas = dynamic(() => import('@/components/LeafletMapCanvas'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[360px] lg:h-[440px] bg-slate-100 flex items-center justify-center text-xs text-slate-500">
      Loading interactive fleet map...
    </div>
  ),
});

export function FleetControlCentre() {
  const [trucks, setTrucks] = useState<TruckTelemetry[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'Moving' | 'Idle' | 'Stopped'>('ALL');
  const [freshnessFilter, setFreshnessFilter] = useState<'ALL' | 'RECENT' | 'STALE' | 'NO_TELEMETRY'>('ALL');
  const [mobileView, setMobileView] = useState<'MAP' | 'LIST'>('MAP');
  const [mapExpanded, setMapExpanded] = useState(false);
  const [fitTrigger, setFitTrigger] = useState(0);
  const [focusTrigger, setFocusTrigger] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [authBlocked, setAuthBlocked] = useState(false);
  const [lastRefreshed, setLastRefreshed] = useState<string | null>(null);
  const inFlightRef = useRef(false);

  const loadTelemetry = useCallback(async () => {
    if (inFlightRef.current || authBlocked) return;
    inFlightRef.current = true;
    try {
      const data = await apiFetch<{
        totalTrucks: number;
        movingCount: number;
        idleCount: number;
        stoppedCount: number;
        trucks: TruckTelemetry[];
      }>('/fleet/telemetry?mode=live');

      setError('');
      setAuthBlocked(false);
      setTrucks(data.trucks || []);
      setLastRefreshed(
        new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      );
      setSelectedId((prev) => {
        if (!prev) return data.trucks?.[0]?.id || null;
        return data.trucks.some((t) => t.id === prev) ? prev : data.trucks?.[0]?.id || null;
      });
    } catch (err: any) {
      if (err?.status === 401 || err?.status === 403) {
        setAuthBlocked(true);
        setTrucks([]);
        setSelectedId(null);
        setError(
          err.status === 401
            ? 'Staff authentication expired. Please sign in again.'
            : 'Access denied: Your role lacks live fleet monitoring permission.',
        );
      } else {
        setError('Telemetry refresh failed. Showing last known authorized fleet state.');
      }
    } finally {
      inFlightRef.current = false;
      setLoading(false);
    }
  }, [authBlocked]);

  useEffect(() => {
    loadTelemetry();
    if (authBlocked) return;
    const timer = setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      loadTelemetry();
    }, 5000);
    return () => {
      clearInterval(timer);
    };
  }, [loadTelemetry, authBlocked]);

  const metrics = useMemo(() => {
    let moving = 0;
    let idle = 0;
    let stopped = 0;
    let stale = 0;
    let noLocation = 0;
    for (const t of trucks) {
      const f = classifyTelemetryFreshness(t.lastPing);
      if (f.state === 'STALE' || f.state === 'LAST_KNOWN') stale += 1;
      if (!Number.isFinite(t.lat) || !Number.isFinite(t.lng)) noLocation += 1;
      if (t.status === 'Moving') moving += 1;
      else if (t.status === 'Idle') idle += 1;
      else stopped += 1;
    }
    return { total: trucks.length, moving, idle, stopped, stale, noLocation };
  }, [trucks]);

  const filteredTrucks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return trucks.filter((t) => {
      if (statusFilter !== 'ALL' && t.status !== statusFilter) return false;
      if (freshnessFilter !== 'ALL') {
        const f = classifyTelemetryFreshness(t.lastPing);
        if (freshnessFilter === 'STALE' && f.state !== 'STALE' && f.state !== 'LAST_KNOWN') return false;
        if (freshnessFilter !== 'STALE' && f.state !== freshnessFilter) return false;
      }
      if (!q) return true;
      return (
        t.unitCode.toLowerCase().includes(q) ||
        t.reg.toLowerCase().includes(q) ||
        (t.driver || '').toLowerCase().includes(q) ||
        (t.locationName || '').toLowerCase().includes(q)
      );
    });
  }, [trucks, search, statusFilter, freshnessFilter]);

  const selectedVehicle = useMemo(
    () => trucks.find((t) => t.id === selectedId) || null,
    [trucks, selectedId],
  );

  return (
    <div className="space-y-5">
      <PageHeader
        title="Authenticated Fleet Control Centre"
        subtitle="Authorized live vehicle monitoring, freshness indicators, and sampled journey history."
        breadcrumbs={['Operations', 'Fleet']}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {lastRefreshed && (
              <span className="text-xs font-mono text-slate-500">Refreshed {lastRefreshed}</span>
            )}
            <button
              type="button"
              onClick={loadTelemetry}
              disabled={authBlocked}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Refresh
            </button>
          </div>
        }
      />

      {error && (
        <ErrorBanner
          message={error}
          onRetry={authBlocked ? undefined : loadTelemetry}
          onDismiss={() => setError('')}
        />
      )}

      {/* Compact Fleet Overview */}
      <section aria-label="Fleet telemetry summary" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <MetricCard label="Total Vehicles" value={metrics.total} tone="primary" onClick={() => setStatusFilter('ALL')} />
        <MetricCard label="Moving" value={metrics.moving} tone="success" onClick={() => setStatusFilter('Moving')} />
        <MetricCard label="Idle" value={metrics.idle} tone="warning" onClick={() => setStatusFilter('Idle')} />
        <MetricCard label="Stopped" value={metrics.stopped} tone="neutral" onClick={() => setStatusFilter('Stopped')} />
        <MetricCard
          label="Stale / Last Known"
          value={metrics.stale}
          subtext={`${metrics.noLocation} without coords`}
          tone={metrics.stale > 0 ? 'warning' : 'neutral'}
          onClick={() => setFreshnessFilter('STALE')}
        />
      </section>

      {/* Search & Filters + Mobile Map/List Toggle */}
      <SearchFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search unit code, registration, driver, or location..."
        filters={
          <div className="flex flex-wrap gap-2">
            <select
              aria-label="Filter by movement status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
              className="px-2.5 py-1.5 border border-slate-200 rounded-md bg-white text-xs"
            >
              <option value="ALL">All Movements</option>
              <option value="Moving">Moving</option>
              <option value="Idle">Idle</option>
              <option value="Stopped">Stopped</option>
            </select>
            <select
              aria-label="Filter by telemetry freshness"
              value={freshnessFilter}
              onChange={(e) => setFreshnessFilter(e.target.value as typeof freshnessFilter)}
              className="px-2.5 py-1.5 border border-slate-200 rounded-md bg-white text-xs"
            >
              <option value="ALL">All Signals</option>
              <option value="RECENT">Recent Ping</option>
              <option value="STALE">Stale / Last Known</option>
              <option value="NO_TELEMETRY">No Telemetry</option>
            </select>
          </div>
        }
        rightSlot={
          <div className="flex lg:hidden rounded-md border border-slate-200 bg-slate-50 p-0.5">
            <button
              type="button"
              onClick={() => setMobileView('MAP')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium ${
                mobileView === 'MAP' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600'
              }`}
            >
              <MapIcon className="w-3.5 h-3.5" /> Map
            </button>
            <button
              type="button"
              onClick={() => setMobileView('LIST')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium ${
                mobileView === 'LIST' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600'
              }`}
            >
              <List className="w-3.5 h-3.5" /> List
            </button>
          </div>
        }
      />

      {!loading && trucks.length === 0 && !authBlocked ? (
        <EmptyState
          title="No fleet vehicles available"
          description="No authorized fleet vehicles were returned by the telemetry endpoint."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left: Vehicle Directory */}
          <div
            className={`${
              mobileView === 'LIST' ? 'block' : 'hidden'
            } lg:block lg:col-span-4 bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col max-h-[520px]`}
          >
            <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                Vehicle Directory ({filteredTrucks.length})
              </h2>
            </div>
            {filteredTrucks.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500">
                No vehicles match your search or filter.
              </div>
            ) : (
              <ul className="divide-y divide-slate-100 overflow-y-auto flex-1">
                {filteredTrucks.map((t) => {
                  const isSelected = t.id === selectedId;
                  const freshness = classifyTelemetryFreshness(t.lastPing);
                  return (
                    <li key={t.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedId(t.id);
                          setFocusTrigger((c) => c + 1);
                          setMobileView('MAP');
                        }}
                        className={`w-full text-left px-4 py-3 transition-colors hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-600 ${
                          isSelected ? 'bg-blue-50/70 border-l-4 border-l-blue-600' : ''
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-sm text-[#0B1220]">{t.unitCode}</span>
                          <StatusBadge
                            status={t.status === 'Moving' ? 'ACTIVE' : t.status === 'Idle' ? 'ISSUED' : 'DRAFT'}
                            label={freshness.state === 'STALE' ? `Last Known` : t.status}
                          />
                        </div>
                        <div className="text-xs font-mono text-slate-600 mt-0.5">
                          {t.reg} • {t.speedMph} mph • {t.fuelPct}% fuel
                        </div>
                        <div className="text-xs text-slate-500 truncate mt-0.5">
                          {t.locationName || 'Location unavailable'}
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Right: Interactive Map + Inspection */}
          <div className={`${mobileView === 'MAP' ? 'block' : 'hidden'} lg:block lg:col-span-8 space-y-4`}>
            <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
              <div className="px-4 py-2.5 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-700">
                  Live Authenticated Fleet Map
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setFitTrigger((c) => c + 1)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Fit Fleet
                  </button>
                  <button
                    type="button"
                    disabled={!selectedVehicle}
                    onClick={() => setFocusTrigger((c) => c + 1)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                  >
                    <Crosshair className="w-3.5 h-3.5" /> Focus
                  </button>
                  <button
                    type="button"
                    onClick={() => setMapExpanded((e) => !e)}
                    aria-label={mapExpanded ? 'Collapse map' : 'Expand map'}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    {mapExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
              <LeafletMapCanvas
                trucks={filteredTrucks}
                selectedId={selectedId}
                onSelect={(t) => setSelectedId(t.id)}
                fitTrigger={fitTrigger}
                focusTrigger={focusTrigger}
                heightClass={mapExpanded ? 'h-[520px]' : 'h-[340px] lg:h-[400px]'}
              />
            </div>

            <VehicleInspectionPanel vehicle={selectedVehicle} />
          </div>
        </div>
      )}
    </div>
  );
}
