'use client';

import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

interface Battle {
  _id: string;
  name?: string;
  title?: string;
  slug?: string;
  year?: string | number;
  location?: string;
  theater?: string;
  coordinates?: { lat: number; lng: number };
}

interface MapProps {
  battles: Battle[];
  selectedBattle: Battle | null;
  onSelectBattle: (battle: Battle) => void;
}

const customIcon = L.divIcon({
  className: 'custom-tactical-pin',
  html: `<div style="
    width: 14px; 
    height: 14px; 
    background-color: #f59e0b; 
    border: 2px solid #000; 
    border-radius: 50%; 
    box-shadow: 0 0 10px #f59e0b;
  "></div>`,
  iconSize: [14, 14],
  iconAnchor: [7, 7],
});

export default function BattleMap({
  battles,
  selectedBattle,
  onSelectBattle,
}: MapProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const onSelectRef = useRef(onSelectBattle);

  useEffect(() => {
    onSelectRef.current = onSelectBattle;
  }, [onSelectBattle]);

  // Initialize Leaflet Map once on mount
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container || mapInstanceRef.current) return;

    const initialLat =
      typeof selectedBattle?.coordinates?.lat === 'number'
        ? selectedBattle.coordinates.lat
        : 20;
    const initialLng =
      typeof selectedBattle?.coordinates?.lng === 'number'
        ? selectedBattle.coordinates.lng
        : 0;

    const map = L.map(container, {
      center: [initialLat, initialLng],
      zoom: 3,
      scrollWheelZoom: true,
    });

    const stadiaApiKey =
      process.env.NEXT_PUBLIC_STADIA_API_KEY ||
      '01390327-548e-4572-8703-506fe9a67925';

    L.tileLayer(
      `https://tiles.stadiamaps.com/tiles/alidade_smooth_dark/{z}/{x}/{y}{r}.png?api_key=${stadiaApiKey}`,
      {
        attribution:
          '&copy; <a href="https://stadiamaps.com/">Stadia Maps</a> &copy; <a href="https://openmaptiles.org/">OpenMapTiles</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }
    ).addTo(map);

    const markersLayer = L.layerGroup().addTo(map);

    mapInstanceRef.current = map;
    markersLayerRef.current = markersLayer;

    return () => {
      markersLayer.clearLayers();
      map.remove();
      mapInstanceRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  // Update markers when battles list changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    const markersLayer = markersLayerRef.current;
    if (!map || !markersLayer) return;

    markersLayer.clearLayers();

    battles.forEach((b) => {
      if (
        typeof b.coordinates?.lat !== 'number' ||
        typeof b.coordinates?.lng !== 'number'
      ) {
        return;
      }

      const title = b.title || b.name || 'Battle Engagement';
      const detailHref = `/battles/${b.slug || b._id}`;

      const popupHtml = `
        <div style="padding: 4px; min-width: 150px;">
          <h4 style="font-weight: 700; font-size: 12px; text-transform: uppercase; color: #000; margin: 0 0 4px 0;">${title}</h4>
          <p style="font-size: 10px; color: #374151; font-family: monospace; margin: 0 0 6px 0;">
            ${b.location || ''} (${b.year || 'N/A'})
          </p>
          <a href="${detailHref}" style="display: inline-block; font-size: 10px; font-weight: 700; color: #d97706; text-decoration: underline; text-transform: uppercase;">
            View Full Briefing →
          </a>
        </div>
      `;

      const marker = L.marker([b.coordinates.lat, b.coordinates.lng], {
        icon: customIcon,
      })
        .bindPopup(popupHtml)
        .on('click', () => {
          onSelectRef.current(b);
        });

      marker.addTo(markersLayer);
    });
  }, [battles]);

  // Fly to selected battle
  useEffect(() => {
    const map = mapInstanceRef.current;
    const lat = selectedBattle?.coordinates?.lat;
    const lng = selectedBattle?.coordinates?.lng;
    if (!map || typeof lat !== 'number' || typeof lng !== 'number') return;

    map.flyTo([lat, lng], 5, { duration: 1.5 });
  }, [selectedBattle]);

  return (
    <div className="w-full h-[380px] rounded-lg overflow-hidden border border-gray-800 relative z-0 bg-[#0b0f19]">
      <div
        ref={mapContainerRef}
        style={{ height: '100%', width: '100%', backgroundColor: '#0b0f19' }}
      />
    </div>
  );
}