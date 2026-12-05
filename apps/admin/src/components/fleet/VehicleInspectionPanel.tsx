'use client';

import React, { useState } from 'react';
import { Bell, Clock, Fuel, Gauge, MapPin, Play, Radar, ShieldAlert } from 'lucide-react';
import { TruckTelemetry } from '@/lib/api';
import { StatusBadge } from '@/components/ui/AdminUI';
import { classifyTelemetryFreshness, maskImei } from '@/components/fleet/TelemetryFreshness';

export function VehicleInspectionPanel({ vehicle }: { vehicle: TruckTelemetry | null }) {
  const [replayStep, setReplayStep] = useState(0);

  if (!vehicle) {
    return (
      <div className="bg-white border border-slate-200 rounded-lg p-6 text-center text-sm text-slate-500">
        Select a vehicle from the directory or map to inspect telemetry and recorded journey history.
      </div>
    );
  }

  const freshness = classifyTelemetryFreshness(vehicle.lastPing);
  const hasCoords = Number.isFinite(vehicle.lat) && Number.isFinite(vehicle.lng);
  const points = vehicle.trailPoints || [];
  const movementLabel = freshness.state === 'STALE' ? `Last Known: ${vehicle.status}` : vehicle.status;

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-4 text-sm">
      <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-semibold text-[#0B1220]">{vehicle.unitCode}</h2>
            <span className="font-mono text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
              {vehicle.reg}
            </span>
          </div>
          <p className="text-xs text-slate-600 mt-0.5">
            Driver: {vehicle.driver || 'Unassigned'} • {vehicle.route || 'No route assigned'}
          </p>
        </div>
        <div className="flex flex-col items-end gap-1">
          <StatusBadge
            status={vehicle.status === 'Moving' ? 'ACTIVE' : vehicle.status === 'Idle' ? 'ISSUED' : 'DRAFT'}
            label={movementLabel}
          />
          <span
            className={`text-[11px] font-medium px-2 py-0.5 rounded border ${
              freshness.state === 'RECENT'
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : freshness.state === 'STALE'
                ? 'bg-amber-50 text-amber-900 border-amber-200'
                : 'bg-slate-100 text-slate-700 border-slate-200'
            }`}
          >
            {freshness.label}
          </span>
        </div>
      </div>

      <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs">
        <div>
          <dt className="text-slate-500 flex items-center gap-1">
            <Gauge className="w-3.5 h-3.5" /> Speed
          </dt>
          <dd className="font-semibold font-mono text-[#0B1220] mt-0.5">
            {Number.isFinite(vehicle.speedMph) ? `${vehicle.speedMph} mph` : 'Unavailable'}
          </dd>
        </div>
        <div>
          <dt className="text-slate-500 flex items-center gap-1">
            <Fuel className="w-3.5 h-3.5" /> Fuel
          </dt>
          <dd className="font-semibold font-mono text-[#0B1220] mt-0.5">
            {Number.isFinite(vehicle.fuelPct) ? `${vehicle.fuelPct}%` : 'Unavailable'}
          </dd>
        </div>
        <div>
          <dt className="text-slate-500 flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5" /> Location
          </dt>
          <dd className="text-slate-800 mt-0.5 truncate" title={vehicle.locationName}>
            {vehicle.locationName || 'Unavailable'}
          </dd>
        </div>
        <div>
          <dt className="text-slate-500 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> Last Ping
          </dt>
          <dd className="font-mono text-slate-700 mt-0.5 truncate" title={vehicle.lastPing}>
            {vehicle.lastPing || 'None'}
          </dd>
        </div>
        <div className="col-span-2">
          <dt className="text-slate-500">Coordinates (WGS84)</dt>
          <dd className="font-mono text-slate-800 mt-0.5">
            {hasCoords ? `${vehicle.lat.toFixed(4)}, ${vehicle.lng.toFixed(4)}` : 'Location unavailable'}
          </dd>
        </div>
        <div className="col-span-2">
          <dt className="text-slate-500">Device IMEI (Masked)</dt>
          <dd className="font-mono text-slate-800 mt-0.5">{maskImei(vehicle.imei)}</dd>
        </div>
      </dl>

      {/* Recorded Journey History */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Recorded Telemetry History ({points.length} samples)
          </h3>
          <span className="text-[11px] text-slate-500">Sampled points only</span>
        </div>
        {points.length === 0 ? (
          <p className="text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-md p-3">
            No historical telemetry samples recorded for this vehicle.
          </p>
        ) : (
          <div className="max-h-36 overflow-y-auto border border-slate-200 rounded-md divide-y divide-slate-100 text-xs">
            {points.map((pt, idx) => (
              <div key={`${pt.recordedAt}-${idx}`} className="px-3 py-1.5 flex items-center justify-between gap-2">
                <span className="font-mono text-slate-600 truncate">{pt.recordedAt}</span>
                <span className="font-mono text-slate-800">
                  {pt.lat.toFixed(4)}, {pt.lng.toFixed(4)}
                </span>
                <span className="font-mono font-medium text-[#0B1220]">{pt.speedMph} mph</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Disabled-by-default Optional Advanced Previews (VEL.13D) */}
      <div className="border-t border-slate-200 pt-3 space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Advanced Telematics (Preview Only)
          </h3>
          <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
            Pending Owner Approval
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          <div className="rounded-md border border-slate-200 bg-slate-50 p-3 text-xs space-y-1.5">
            <div className="flex items-center gap-1.5 font-medium text-slate-800">
              <Play className="w-3.5 h-3.5 text-slate-500" />
              <span>Route Replay Preview</span>
            </div>
            <p className="text-slate-500">
              Historical sample playback ({points.length} pts). Step: {Math.min(replayStep + 1, Math.max(1, points.length))}
            </p>
            <button
              type="button"
              disabled={points.length === 0}
              onClick={() => setReplayStep((s) => (s + 1) % Math.max(1, points.length))}
              className="px-2 py-1 rounded border border-slate-200 bg-white text-[11px] font-medium text-slate-700 disabled:opacity-40"
            >
              Step Historical Sample
            </button>
          </div>

          <div className="rounded-md border border-slate-200 bg-slate-50 p-3 text-xs space-y-1">
            <div className="flex items-center gap-1.5 font-medium text-slate-800">
              <Radar className="w-3.5 h-3.5 text-slate-500" />
              <span>Geofencing (Disabled)</span>
            </div>
            <p className="text-slate-500">
              Non-persistent preview only. Production geofence storage and alerts remain unapproved.
            </p>
          </div>

          <div className="rounded-md border border-slate-200 bg-slate-50 p-3 text-xs space-y-1">
            <div className="flex items-center gap-1.5 font-medium text-slate-800">
              <Bell className="w-3.5 h-3.5 text-slate-500" />
              <span>Fleet Alerts (Preview)</span>
            </div>
            <p className="text-slate-500">
              Remote immobilization and hardware commands are strictly prohibited (VEL.13D.5).
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-[11px] text-slate-500">
          <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
          <span>Remote engine immobilization, ignition control, and firmware commands are disabled.</span>
        </div>
      </div>
    </div>
  );
}
