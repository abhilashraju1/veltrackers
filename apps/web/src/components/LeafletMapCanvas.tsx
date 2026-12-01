'use client';

import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { TruckTelemetry } from '@/lib/api';

interface LeafletMapCanvasProps {
  trucks: TruckTelemetry[];
  selectedId: string | null;
  onSelect: (truck: TruckTelemetry) => void;
}

export default function LeafletMapCanvas({ trucks, selectedId, onSelect }: LeafletMapCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<Record<string, L.CircleMarker>>({});
  const polylineRef = useRef<L.Polyline | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [53.68, -1.5],
      zoom: 8,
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

    trucks.forEach((t) => {
      const color = t.status === 'Moving' ? '#059669' : t.status === 'Idle' ? '#d97706' : '#475569';
      const isSelected = t.id === selectedId;
      const existing = markersRef.current[t.id];

      if (existing) {
        existing.setLatLng([t.lat, t.lng]);
        existing.setStyle({
          color: isSelected ? '#2563eb' : '#ffffff',
          fillColor: color,
          radius: isSelected ? 10 : 7,
          weight: isSelected ? 3 : 2,
        });
      } else {
        const marker = L.circleMarker([t.lat, t.lng], {
          radius: isSelected ? 10 : 7,
          color: isSelected ? '#2563eb' : '#ffffff',
          weight: isSelected ? 3 : 2,
          fillColor: color,
          fillOpacity: 0.95,
        }).addTo(map);

        marker.bindTooltip(`${t.unitCode} (${t.speedMph} mph)`, { direction: 'top' });
        marker.on('click', () => onSelect(t));
        markersRef.current[t.id] = marker;
      }
    });

    // Draw route breadcrumb trail for the selected truck
    if (polylineRef.current) {
      polylineRef.current.remove();
      polylineRef.current = null;
    }
    const selectedTruck = trucks.find((t) => t.id === selectedId);
    if (selectedTruck?.trail && selectedTruck.trail.length > 1) {
      polylineRef.current = L.polyline(selectedTruck.trail, {
        color: '#2563eb',
        weight: 4,
        opacity: 0.75,
        dashArray: '6, 6',
      }).addTo(map);
    }
  }, [trucks, selectedId, onSelect]);

  return <div ref={containerRef} className="w-full h-[340px] z-0" />;
}
