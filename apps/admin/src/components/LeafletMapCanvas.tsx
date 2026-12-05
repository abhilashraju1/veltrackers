'use client';

import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { TruckTelemetry } from '@/lib/api';

interface LeafletMapCanvasProps {
  trucks: TruckTelemetry[];
  selectedId: string | null;
  onSelect: (truck: TruckTelemetry) => void;
  fitTrigger?: number;
  focusTrigger?: number;
  heightClass?: string;
}

export default function LeafletMapCanvas({
  trucks,
  selectedId,
  onSelect,
  fitTrigger = 0,
  focusTrigger = 0,
  heightClass = 'h-[360px] lg:h-[440px]',
}: LeafletMapCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<Record<string, L.CircleMarker>>({});
  const polylineRef = useRef<L.Polyline | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [53.68, -1.5],
      zoom: 7,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 18,
    }).addTo(map);

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      markersRef.current = {};
      polylineRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const validIds = new Set<string>();
    trucks.forEach((t) => {
      if (!Number.isFinite(t.lat) || !Number.isFinite(t.lng)) return;
      validIds.add(t.id);
      const color = t.status === 'Moving' ? '#047857' : t.status === 'Idle' ? '#92400E' : '#475569';
      const isSelected = t.id === selectedId;
      const existing = markersRef.current[t.id];

      if (existing) {
        existing.setLatLng([t.lat, t.lng]);
        existing.setStyle({
          color: isSelected ? '#2563EB' : '#FFFFFF',
          fillColor: color,
          radius: isSelected ? 10 : 7,
          weight: isSelected ? 3 : 2,
        });
      } else {
        const marker = L.circleMarker([t.lat, t.lng], {
          radius: isSelected ? 10 : 7,
          color: isSelected ? '#2563EB' : '#FFFFFF',
          weight: isSelected ? 3 : 2,
          fillColor: color,
          fillOpacity: 0.95,
        }).addTo(map);

        marker.bindTooltip(`${t.unitCode} (${t.speedMph} mph)`, { direction: 'top' });
        marker.on('click', () => onSelect(t));
        markersRef.current[t.id] = marker;
      }
    });

    Object.keys(markersRef.current).forEach((id) => {
      if (!validIds.has(id)) {
        markersRef.current[id].remove();
        delete markersRef.current[id];
      }
    });

    if (polylineRef.current) {
      polylineRef.current.remove();
      polylineRef.current = null;
    }
    const selectedTruck = trucks.find((t) => t.id === selectedId);
    if (selectedTruck?.trail && selectedTruck.trail.length > 1) {
      polylineRef.current = L.polyline(selectedTruck.trail, {
        color: '#2563EB',
        weight: 3,
        opacity: 0.75,
        dashArray: '6, 6',
      }).addTo(map);
    }
  }, [trucks, selectedId, onSelect]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || fitTrigger === 0) return;
    const coords = trucks
      .filter((t) => Number.isFinite(t.lat) && Number.isFinite(t.lng))
      .map((t) => [t.lat, t.lng] as [number, number]);
    if (coords.length > 0) {
      map.fitBounds(L.latLngBounds(coords), { padding: [32, 32], maxZoom: 12 });
    }
  }, [fitTrigger, trucks]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || focusTrigger === 0 || !selectedId) return;
    const target = trucks.find((t) => t.id === selectedId);
    if (target && Number.isFinite(target.lat) && Number.isFinite(target.lng)) {
      map.setView([target.lat, target.lng], Math.max(map.getZoom(), 11));
    }
  }, [focusTrigger, selectedId, trucks]);

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label="Authenticated Fleet Location Map"
      className={`w-full ${heightClass} z-0 bg-slate-100`}
    />
  );
}
