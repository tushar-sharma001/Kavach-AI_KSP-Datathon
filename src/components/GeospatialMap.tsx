import React, { useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { translations } from '../data/translations';
import { FIRRecord } from '../types';
import {
  MapPin,
  Layers,
} from 'lucide-react';
import L from 'leaflet';

interface GeospatialMapProps {
  firs: FIRRecord[];
  onSelectFir: (firNumber: string) => void;
}

export const GeospatialMap: React.FC<GeospatialMapProps> = ({ firs, onSelectFir }) => {
  const { language } = useAuth();
  const t = translations[language].map;

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  const [selectedDistrict, setSelectedDistrict] = useState<string>('ALL');
  const [showHeatmap, setShowHeatmap] = useState<boolean>(true);

  // Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      // Karnataka center coordinates
      const map = L.map(mapContainerRef.current).setView([13.8, 75.8], 7);

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors | KSP GIS Engine',
        maxZoom: 18,
      }).addTo(map);

      mapInstanceRef.current = map;
    }

    const map = mapInstanceRef.current;

    // Clear existing markers
    map.eachLayer((layer) => {
      if (layer instanceof L.Marker || layer instanceof L.Circle) {
        map.removeLayer(layer);
      }
    });

    // Custom icons
    const createCustomIcon = (color: string) =>
      L.divIcon({
        className: 'custom-map-pin',
        html: `<div style="background-color:${color}; width:16px; height:16px; border-radius:50%; border:2px solid white; box-shadow:0 0 6px rgba(0,0,0,0.3)"></div>`,
        iconSize: [16, 16],
      });

    // Add FIR Markers
    firs.forEach((fir) => {
      if (selectedDistrict !== 'ALL' && fir.district !== selectedDistrict) return;

      const markerColor = fir.severity === 'CRITICAL' ? '#dc2626' : fir.severity === 'HIGH' ? '#d97706' : '#2563eb';

      const marker = L.marker([fir.location.lat, fir.location.lng], {
        icon: createCustomIcon(markerColor),
      }).addTo(map);

      const popupHtml = `
        <div style="font-family:sans-serif; padding:4px; max-width:220px">
          <div style="font-weight:bold; color:#1d4ed8; font-size:12px; margin-bottom:2px">${fir.firNumber}</div>
          <div style="font-size:11px; font-weight:700; color:#0f172a">${fir.stationName} (${fir.district})</div>
          <div style="font-size:11px; color:#334155; margin-top:4px">${fir.summary.substring(0, 90)}...</div>
          <div style="margin-top:8px; text-align:right">
            <span style="font-size:10px; background-color:#eff6ff; color:#1e40af; font-weight:bold; padding:2px 6px; border-radius:4px; border:1px solid #bfdbfe">${fir.severity}</span>
          </div>
        </div>
      `;

      marker.bindPopup(popupHtml);
    });

    // Add Heatmap Circle Overlays
    if (showHeatmap) {
      firs.forEach((fir) => {
        if (selectedDistrict !== 'ALL' && fir.district !== selectedDistrict) return;

        L.circle([fir.location.lat, fir.location.lng], {
          color: fir.severity === 'CRITICAL' ? '#dc2626' : '#d97706',
          fillColor: fir.severity === 'CRITICAL' ? '#dc2626' : '#d97706',
          fillOpacity: 0.2,
          radius: fir.severity === 'CRITICAL' ? 12000 : 8000,
        }).addTo(map);
      });
    }

  }, [firs, selectedDistrict, showHeatmap]);

  return (
    <div id="geospatial-map-view" className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6 bg-slate-50 text-slate-900">
      
      {/* Header Controls */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-700">
            <MapPin className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900 tracking-tight">{t.title}</h1>
            <p className="text-xs text-slate-500 hidden sm:block">{t.subtitle}</p>
          </div>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-wrap items-center gap-3">
          
          <select
            value={selectedDistrict}
            onChange={(e) => setSelectedDistrict(e.target.value)}
            className="bg-slate-50 border border-slate-200 text-xs text-slate-900 font-medium rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="ALL">{t.allDistricts}</option>
            <option value="Bengaluru City">Bengaluru City</option>
            <option value="Mysuru City">Mysuru City</option>
            <option value="Hubballi-Dharwad">Hubballi-Dharwad</option>
            <option value="Mangaluru City">Mangaluru City</option>
            <option value="Belagavi">Belagavi</option>
          </select>

          <button
            onClick={() => setShowHeatmap(!showHeatmap)}
            className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-xs font-bold border transition-colors ${
              showHeatmap
                ? 'bg-blue-50 text-blue-700 border-blue-200'
                : 'bg-white text-slate-700 border-slate-200'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>{t.layerHeatmap}</span>
          </button>

        </div>
      </div>

      {/* Main Map Canvas */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs space-y-4">
        
        <div
          ref={mapContainerRef}
          className="w-full h-[550px] rounded-lg overflow-hidden border border-slate-200 z-10"
        />

        {/* Legend Footer */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 text-xs text-slate-600 font-mono font-medium border-t border-slate-100">
          <div className="flex items-center space-x-4">
            <span className="flex items-center space-x-1.5">
              <span className="w-3 h-3 rounded-full bg-red-600 border border-white"></span>
              <span>Critical Severity FIR</span>
            </span>
            <span className="flex items-center space-x-1.5">
              <span className="w-3 h-3 rounded-full bg-amber-600 border border-white"></span>
              <span>High Severity FIR</span>
            </span>
            <span className="flex items-center space-x-1.5">
              <span className="w-3 h-3 rounded-full bg-blue-600 border border-white"></span>
              <span>Medium Severity FIR</span>
            </span>
          </div>

          <div>
            <span>KSP GIS Portal Engine | EPSG:3857</span>
          </div>
        </div>

      </div>

    </div>
  );
};
