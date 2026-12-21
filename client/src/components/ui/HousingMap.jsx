import { useEffect, useRef } from 'react';
import L from 'leaflet';

export function HousingMap({ accommodations = [], maxDistanceKm = 3.0 }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const layerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [48.5, 10.0],
      zoom: 3,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map);

    layerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();

    if (accommodations.length === 0) return;

    const bounds = [];

    accommodations.forEach((a) => {
      if (typeof a.lat !== 'number' || typeof a.lng !== 'number') return;

      bounds.push([a.lat, a.lng]);

      L.circle([a.lat, a.lng], {
        radius: Math.max(400, maxDistanceKm * 450),
        color: '#0f2342',
        weight: 1.5,
        fillColor: '#0f2342',
        fillOpacity: 0.08,
      }).addTo(layer);

      const pin = L.divIcon({
        className: 'ae-map-pin-wrap',
        html: `<div style="width:14px;height:14px;border-radius:999px;background:#0f2342;border:2.5px solid #ffffff;box-shadow:0 2px 6px rgba(15,35,66,0.45);"></div>`,
        iconSize: [14, 14],
        iconAnchor: [7, 7],
      });

      L.marker([a.lat, a.lng], { icon: pin })
        .bindPopup(
          `<div style="font-family:inherit;min-width:160px;">
            <div style="font-weight:800;font-size:13px;color:#0f2342;margin-bottom:2px;">${a.title}</div>
            <div style="font-size:11px;color:#475569;">${a.nearUniversity}</div>
            <div style="font-size:12px;font-weight:700;color:#0f2342;margin-top:4px;">${a.monthlyCostLabel} · ${a.distanceKm} km</div>
          </div>`
        )
        .addTo(layer);
    });

    if (bounds.length === 1) {
      map.setView(bounds[0], 13, { animate: true });
    } else if (bounds.length > 1) {
      map.fitBounds(bounds, { padding: [36, 36], maxZoom: 12, animate: true });
    }
  }, [accommodations, maxDistanceKm]);

  return (
    <div
      ref={containerRef}
      className="h-72 w-full rounded-xl overflow-hidden border z-0"
      style={{ borderColor: 'var(--line)' }}
    />
  );
}
