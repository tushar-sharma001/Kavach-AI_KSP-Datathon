import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { translations } from '../data/translations';
import { FIRRecord, EarlyWarningAlert } from '../types';
import {
  Shield,
  Search,
  ChevronRight,
  Sparkles,
  MapPin,
  Layers,
  Activity,
  Building2,
  Car,
  Radio,
  FileCheck,
  AlertTriangle,
  ArrowUpRight,
  ShieldCheck,
  Zap,
  CheckCircle2,
  Clock,
  ArrowRight,
  FileText,
  UserCheck,
  Phone,
  AlertCircle,
  BarChart2,
  Send,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import L from 'leaflet';

interface DashboardProps {
  firs: FIRRecord[];
  earlyWarnings: EarlyWarningAlert[];
  onSelectFir: (firNumber: string) => void;
  onNavigateTab: (tab: any) => void;
  onQuickCopilot: (query: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  firs,
  earlyWarnings,
  onSelectFir,
  onNavigateTab,
  onQuickCopilot,
}) => {
  const { language, role, currentUser } = useAuth();
  const t = translations[language].dashboard;

  const [selectedDistrict, setSelectedDistrict] = useState<string>('ALL');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeTimeRange, setActiveTimeRange] = useState<'24h' | '7d' | '30d'>('30d');
  const [expandedFirId, setExpandedFirId] = useState<string | null>(null);

  // Map state
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const [showHeatmap, setShowHeatmap] = useState<boolean>(true);

  // Action queue state
  const [completedTasks, setCompletedTasks] = useState<string[]>([]);

  // Filtered FIR records
  const filteredFirs = firs.filter(f => {
    const matchDistrict = selectedDistrict === 'ALL' || f.district === selectedDistrict;
    const matchCategory = selectedCategory === 'ALL' || f.category === selectedCategory;
    const matchSearch =
      searchQuery === '' ||
      f.firNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.stationName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.accusedNames.some(a => a.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchDistrict && matchCategory && matchSearch;
  });

  // Monthly trend data
  const crimeTrendData = [
    { month: 'Jan', heinous: 42, cyber: 68, narcotics: 18 },
    { month: 'Feb', heinous: 38, cyber: 82, narcotics: 24 },
    { month: 'Mar', heinous: 45, cyber: 95, narcotics: 21 },
    { month: 'Apr', heinous: 31, cyber: 112, narcotics: 29 },
    { month: 'May', heinous: 28, cyber: 134, narcotics: 33 },
    { month: 'Jun', heinous: 36, cyber: 156, narcotics: 38 },
    { month: 'Jul', heinous: 24, cyber: 188, narcotics: 42 },
  ];

  // Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        zoomControl: true,
        attributionControl: false,
      }).setView([13.8, 75.8], 7);

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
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

    const createCustomIcon = (color: string) =>
      L.divIcon({
        className: 'custom-map-pin',
        html: `<div style="background-color:${color}; width:12px; height:12px; border-radius:50%; border:2px solid white; box-shadow:0 1px 4px rgba(0,0,0,0.3)"></div>`,
        iconSize: [12, 12],
      });

    // Add FIR Markers
    firs.forEach((fir) => {
      if (selectedDistrict !== 'ALL' && fir.district !== selectedDistrict) return;

      const markerColor = fir.severity === 'CRITICAL' ? '#dc2626' : fir.severity === 'HIGH' ? '#d97706' : '#2563eb';

      const marker = L.marker([fir.location.lat, fir.location.lng], {
        icon: createCustomIcon(markerColor),
      }).addTo(map);

      const popupHtml = `
        <div style="font-family:sans-serif; padding:2px; max-width:210px">
          <div style="font-weight:bold; color:#1d4ed8; font-size:12px">${fir.firNumber}</div>
          <div style="font-size:11px; font-weight:600; color:#1e293b">${fir.stationName} (${fir.district})</div>
          <div style="font-size:11px; color:#475569; margin-top:3px">${fir.summary.substring(0, 75)}...</div>
          <div style="margin-top:5px; font-size:10px; font-weight:bold; color:${markerColor}">
            Status: ${fir.status}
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
          color: fir.severity === 'CRITICAL' ? '#ef4444' : '#f59e0b',
          fillColor: fir.severity === 'CRITICAL' ? '#ef4444' : '#f59e0b',
          fillOpacity: 0.15,
          radius: fir.severity === 'CRITICAL' ? 12000 : 8000,
        }).addTo(map);
      });
    }

  }, [firs, selectedDistrict, showHeatmap]);

  const handleToggleTask = (taskId: string) => {
    if (completedTasks.includes(taskId)) {
      setCompletedTasks(completedTasks.filter(id => id !== taskId));
    } else {
      setCompletedTasks([...completedTasks, taskId]);
    }
  };

  return (
    <div id="operational-workspace-view" className="p-4 sm:p-6 space-y-6 max-w-[1600px] mx-auto bg-slate-50 text-slate-900 min-h-screen font-sans">
      
      {/* 1. TOP HEADER BANNER */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-xs space-y-4">
        
        {/* Workspace Title & Actions */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-700 shrink-0">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
                  Operational Intelligence Workspace
                </h1>
                <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold text-xs px-2.5 py-0.5 rounded-full flex items-center space-x-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse"></span>
                  <span>Grid Active</span>
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium">
                Karnataka State Police Intelligence | Officer Desk: <strong className="text-slate-800">{currentUser.name}</strong> ({role} - {currentUser.jurisdiction})
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            {/* District Selector */}
            <div className="flex items-center space-x-1.5 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg text-slate-700 font-medium">
              <Building2 className="w-3.5 h-3.5 text-slate-500" />
              <select
                value={selectedDistrict}
                onChange={(e) => setSelectedDistrict(e.target.value)}
                className="bg-transparent text-xs text-slate-900 font-semibold focus:outline-none cursor-pointer"
              >
                <option value="ALL">All Karnataka Districts</option>
                <option value="Bengaluru City">Bengaluru City PS</option>
                <option value="Mysuru City">Mysuru City PS</option>
                <option value="Hubballi-Dharwad">Hubballi-Dharwad PS</option>
                <option value="Mangaluru City">Mangaluru City PS</option>
                <option value="Belagavi">Belagavi Border PS</option>
              </select>
            </div>

            {/* Start Investigation Button */}
            <button
              onClick={() => onNavigateTab('copilot')}
              className="bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-1.5 rounded-lg font-semibold text-xs flex items-center space-x-1.5 transition-colors shadow-xs"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Start Investigation</span>
            </button>
          </div>
        </div>

        {/* Operational Notice & Quick Search Bar */}
        <div className="flex flex-col md:flex-row items-center gap-3">
          <div className="w-full md:w-2/3 bg-blue-50/80 border border-blue-200 rounded-lg px-3.5 py-2 text-xs text-blue-900 flex items-center space-x-2">
            <Radio className="w-4 h-4 text-blue-600 shrink-0" />
            <div className="truncate">
              <strong className="font-semibold">ANPR Alert:</strong> Vehicle KA-09-MA-7711 captured at Nippani NH-48 toll. Linked to Mysuru Gold Heist FIR-2026-MYS-0104.
            </div>
          </div>

          <div className="w-full md:w-1/3 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search FIR number, suspect name, or vehicle plate..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && searchQuery) onQuickCopilot(searchQuery);
              }}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 font-sans"
            />
          </div>
        </div>

      </div>

      {/* 2. TODAY'S INTELLIGENCE BRIEF */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-blue-600" />
            <h2 className="text-sm font-bold text-slate-900">
              Today's intelligence brief
            </h2>
          </div>
          <span className="text-xs text-slate-500">
            Synthesized by AI Engine • {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs leading-relaxed">
          <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200/80 space-y-1">
            <div className="font-semibold text-blue-900 flex items-center space-x-1.5">
              <span className="w-2 h-2 rounded-full bg-blue-600"></span>
              <span>Cyber Fraud Syndicate</span>
            </div>
            <p className="text-slate-600">
              Multi-district APK phishing network operating from Koramangala. 14 victims identified with total loss of ₹42.8 Lakhs. Primary suspect Imran Shaikh flagged.
            </p>
          </div>

          <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200/80 space-y-1">
            <div className="font-semibold text-amber-900 flex items-center space-x-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-600"></span>
              <span>Inter-State Checkpost Intercept</span>
            </div>
            <p className="text-slate-600">
              ANPR toll camera hit recorded at Nippani NH-48 Checkpost for vehicle KA-09-MA-7711 moving towards Maharashtra border. Patrol alert issued.
            </p>
          </div>

          <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200/80 space-y-1">
            <div className="font-semibold text-emerald-900 flex items-center space-x-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
              <span>Banking Directive Status</span>
            </div>
            <p className="text-slate-600">
              CrPC 102 account freeze served to Canara Bank Koramangala Branch. ₹18.4 Lakhs successfully retained prior to siphon transfer.
            </p>
          </div>
        </div>
      </div>

      {/* 3. CENTER ASYMMETRIC GRID: MAP (~40%) vs CASES REQUIRING IMMEDIATE ATTENTION (~60%) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Karnataka Geospatial Intelligence Map (~40% = 5 Cols) */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col justify-between space-y-3">
          
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <div className="flex items-center space-x-2">
              <MapPin className="w-4 h-4 text-blue-600" />
              <h2 className="text-sm font-bold text-slate-900">
                Karnataka geospatial intelligence map
              </h2>
            </div>

            <div className="flex items-center space-x-2 text-xs">
              <button
                onClick={() => setShowHeatmap(!showHeatmap)}
                className={`px-2.5 py-1 rounded-md border font-medium transition-colors ${
                  showHeatmap
                    ? 'bg-blue-50 border-blue-200 text-blue-700'
                    : 'bg-slate-50 border-slate-200 text-slate-600'
                }`}
              >
                Heatmap
              </button>
              <button
                onClick={() => onNavigateTab('geospatialMap')}
                className="text-blue-600 font-medium hover:underline flex items-center"
              >
                Full GIS
                <ArrowUpRight className="w-3.5 h-3.5 ml-0.5" />
              </button>
            </div>
          </div>

          {/* Map Display Canvas */}
          <div className="relative w-full h-[360px] rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
            <div ref={mapContainerRef} className="w-full h-full z-10" />

            <div className="absolute top-2 right-2 z-20 bg-white/95 border border-slate-200 rounded p-2 text-[11px] space-y-1 shadow-xs">
              <div className="text-slate-500 font-medium">Interceptors</div>
              <div className="text-emerald-700 font-semibold flex items-center space-x-1">
                <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
                <span>Nippani Checkpost: Active</span>
              </div>
              <div className="text-amber-700 font-semibold">Hebbal Toll: Monitoring</div>
            </div>
          </div>

          {/* Legend Bar */}
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <div className="flex items-center space-x-3">
              <span className="flex items-center space-x-1">
                <span className="w-2.5 h-2.5 rounded-full bg-red-600"></span>
                <span>Critical</span>
              </span>
              <span className="flex items-center space-x-1">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-600"></span>
                <span>High</span>
              </span>
              <span className="flex items-center space-x-1">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-600"></span>
                <span>Medium</span>
              </span>
            </div>

            <div className="flex items-center space-x-1 bg-slate-50 px-2 py-0.5 rounded border border-slate-200 text-[11px]">
              <span>Range:</span>
              <button
                onClick={() => setActiveTimeRange('24h')}
                className={`px-1.5 py-0.5 rounded ${activeTimeRange === '24h' ? 'bg-blue-600 text-white font-semibold' : 'text-slate-600'}`}
              >
                24h
              </button>
              <button
                onClick={() => setActiveTimeRange('7d')}
                className={`px-1.5 py-0.5 rounded ${activeTimeRange === '7d' ? 'bg-blue-600 text-white font-semibold' : 'text-slate-600'}`}
              >
                7d
              </button>
              <button
                onClick={() => setActiveTimeRange('30d')}
                className={`px-1.5 py-0.5 rounded ${activeTimeRange === '30d' ? 'bg-blue-600 text-white font-semibold' : 'text-slate-600'}`}
              >
                30d
              </button>
            </div>
          </div>

        </div>

        {/* Right Column: Cases Requiring Immediate Attention (~60% = 7 Cols) */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-4 shadow-xs space-y-3 flex flex-col justify-between">
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
            <div>
              <h2 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
                <Activity className="w-4 h-4 text-blue-600" />
                <span>Cases requiring immediate attention</span>
              </h2>
            </div>

            {/* Category Filter Tabs */}
            <div className="flex flex-wrap items-center gap-1 text-xs">
              {['ALL', 'Cybercrime', 'Organized Crime', 'Narcotics & NDPS'].map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-2.5 py-1 rounded border transition-colors ${
                    selectedCategory === cat
                      ? 'bg-blue-600 text-white border-blue-600 font-semibold'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {cat === 'ALL' ? 'All Offenses' : cat}
                </button>
              ))}
            </div>
          </div>

          {/* Cases Data Table */}
          <div className="overflow-x-auto flex-1 border border-slate-200 rounded-lg bg-white">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-600 border-b border-slate-200 font-medium">
                  <th className="p-2.5">FIR number</th>
                  <th className="p-2.5">Urgency</th>
                  <th className="p-2.5">Station & district</th>
                  <th className="p-2.5">Summary</th>
                  <th className="p-2.5">Status</th>
                  <th className="p-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-800">
                {filteredFirs.slice(0, 5).map((fir) => {
                  const isExpanded = expandedFirId === fir.firNumber;
                  return (
                    <React.Fragment key={fir.firNumber}>
                      <tr className="hover:bg-slate-50/80 transition-colors">
                        <td className="p-2.5 font-bold text-blue-700 font-mono">{fir.firNumber}</td>
                        <td className="p-2.5">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                              fir.severity === 'CRITICAL'
                                ? 'bg-red-100 text-red-800 border border-red-200'
                                : fir.severity === 'HIGH'
                                ? 'bg-amber-100 text-amber-800 border border-amber-200'
                                : 'bg-blue-100 text-blue-800 border border-blue-200'
                            }`}
                          >
                            {fir.severity}
                          </span>
                        </td>
                        <td className="p-2.5 text-slate-700">
                          {fir.stationName} <span className="text-slate-400">({fir.district})</span>
                        </td>
                        <td className="p-2.5 text-slate-600 max-w-xs truncate">
                          {language === 'kn' && fir.summaryKn ? fir.summaryKn : fir.summary}
                        </td>
                        <td className="p-2.5">
                          <span className="text-[11px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-medium">
                            {fir.status}
                          </span>
                        </td>
                        <td className="p-2.5 text-right space-x-1">
                          <button
                            onClick={() => onSelectFir(fir.firNumber)}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-2.5 py-1 rounded text-xs font-semibold"
                          >
                            Open case
                          </button>
                          <button
                            onClick={() => setExpandedFirId(isExpanded ? null : fir.firNumber)}
                            className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-2 py-1 rounded text-xs border border-slate-200"
                          >
                            {isExpanded ? 'Close' : 'Inspect'}
                          </button>
                        </td>
                      </tr>

                      {/* Expandable Details Row */}
                      {isExpanded && (
                        <tr className="bg-slate-50/90 text-xs">
                          <td colSpan={6} className="p-3 border-l-2 border-blue-600 space-y-2">
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                              <div>
                                <span className="text-slate-500 block">Complainant:</span>
                                <span className="text-slate-900 font-semibold">{fir.complainantName}</span>
                              </div>
                              <div>
                                <span className="text-slate-500 block">Suspects:</span>
                                <span className="text-red-700 font-semibold">{fir.accusedNames.join(', ')}</span>
                              </div>
                              <div>
                                <span className="text-slate-500 block">Legal sections:</span>
                                <span className="text-amber-800 font-semibold">{fir.sections.join(', ')}</span>
                              </div>
                              <div>
                                <span className="text-slate-500 block">Evidence items:</span>
                                <span className="text-emerald-700 font-semibold">{fir.evidenceIds.join(', ')}</span>
                              </div>
                            </div>
                            <div className="pt-2 flex justify-end space-x-2">
                              <button
                                onClick={() => onQuickCopilot(`Analyze CDR tower dumps for suspects in case ${fir.firNumber}`)}
                                className="bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 px-2.5 py-1 rounded text-xs font-semibold"
                              >
                                Analyze CDR tower dumps
                              </button>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* View Repository Button */}
          <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
            <span>Showing {filteredFirs.length} active case files</span>
            <button
              onClick={() => onNavigateTab('investigation')}
              className="text-blue-600 font-semibold hover:underline flex items-center"
            >
              <span>View full case repository</span>
              <ChevronRight className="w-4 h-4 ml-0.5" />
            </button>
          </div>

        </div>

      </div>

      {/* 4. TASK-ORIENTED SECTIONS: OFFICER ACTION QUEUE & RECOMMENDED PATROL DEPLOYMENT */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Officer Action Queue (6 Columns) */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-4 shadow-xs space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <div className="flex items-center space-x-2">
              <FileCheck className="w-4 h-4 text-blue-600" />
              <h2 className="text-sm font-bold text-slate-900">
                Officer action queue
              </h2>
            </div>
            <span className="text-xs bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-full font-semibold">
              4 pending directives
            </span>
          </div>

          <div className="space-y-2.5 text-xs">
            
            {/* Task 1 */}
            <div className="bg-slate-50 border border-slate-200 p-3 rounded-lg flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center space-x-2 font-semibold text-slate-900">
                  <span className="bg-amber-100 text-amber-800 text-[10px] px-2 py-0.5 rounded font-bold">Urgent</span>
                  <span>Issue CrPC 102 bank account freeze directive</span>
                </div>
                <p className="text-slate-600">
                  Target Canara Bank Koramangala mule account ...8821 tied to suspect Imran Shaikh.
                </p>
              </div>
              <button
                onClick={() => handleToggleTask('task-1')}
                className={`px-3 py-1.5 rounded text-xs font-semibold shrink-0 transition-colors ${
                  completedTasks.includes('task-1')
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                    : 'bg-blue-600 hover:bg-blue-700 text-white'
                }`}
              >
                {completedTasks.includes('task-1') ? 'Done ✓' : 'Execute order'}
              </button>
            </div>

            {/* Task 2 */}
            <div className="bg-slate-50 border border-slate-200 p-3 rounded-lg flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center space-x-2 font-semibold text-slate-900">
                  <span className="bg-blue-100 text-blue-800 text-[10px] px-2 py-0.5 rounded font-bold">Patrol</span>
                  <span>ANPR border intercept alert for vehicle KA-09-MA-7711</span>
                </div>
                <p className="text-slate-600">
                  Deploy interceptor patrol team at NH-48 Nippani Checkpost (Belagavi border).
                </p>
              </div>
              <button
                onClick={() => handleToggleTask('task-2')}
                className={`px-3 py-1.5 rounded text-xs font-semibold shrink-0 transition-colors ${
                  completedTasks.includes('task-2')
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                    : 'bg-blue-600 hover:bg-blue-700 text-white'
                }`}
              >
                {completedTasks.includes('task-2') ? 'Done ✓' : 'Alert patrol'}
              </button>
            </div>

            {/* Task 3 */}
            <div className="bg-slate-50 border border-slate-200 p-3 rounded-lg flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center space-x-2 font-semibold text-slate-900">
                  <span className="bg-slate-200 text-slate-800 text-[10px] px-2 py-0.5 rounded font-bold">Investigation</span>
                  <span>Run CDR tower dump correlation for FIR-2026-BLR-0482</span>
                </div>
                <p className="text-slate-600">
                  Correlate 14 mobile tower dumps near Koramangala 100ft road between 01:00 AM - 04:00 AM.
                </p>
              </div>
              <button
                onClick={() => onQuickCopilot('Correlate CDR tower dumps for FIR-2026-BLR-0482')}
                className="bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 px-3 py-1.5 rounded text-xs font-semibold shrink-0"
              >
                Run analysis
              </button>
            </div>

          </div>
        </div>

        {/* Recommended Patrol Deployment (6 Columns) */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-4 shadow-xs space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <div className="flex items-center space-x-2">
              <Car className="w-4 h-4 text-blue-600" />
              <h2 className="text-sm font-bold text-slate-900">
                Recommended patrol deployment
              </h2>
            </div>
            <span className="text-xs text-slate-500 font-medium">
              Based on crime pattern forecasting
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            
            <div className="bg-slate-50 border border-slate-200 p-3 rounded-lg space-y-1.5">
              <div className="flex items-center justify-between font-semibold text-slate-900">
                <span>1. NH-48 Nippani Checkpost</span>
                <span className="text-emerald-700 text-[10px] bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded font-bold">High Priority</span>
              </div>
              <p className="text-slate-600 text-[11px]">
                Inter-state border escape corridor flagged for getaway SUV. Maintain 24/7 ANPR camera coverage.
              </p>
              <div className="text-slate-500 text-[10px] font-medium pt-1 border-t border-slate-200">
                Units assigned: Belagavi Border Patrol #4
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 p-3 rounded-lg space-y-1.5">
              <div className="flex items-center justify-between font-semibold text-slate-900">
                <span>2. Koramangala Night Grid</span>
                <span className="text-blue-700 text-[10px] bg-blue-50 border border-blue-200 px-1.5 py-0.5 rounded font-bold">Medium Priority</span>
              </div>
              <p className="text-slate-600 text-[11px]">
                High concentration of cyber fraud ATM cash withdrawals recorded between 11 PM - 3 AM.
              </p>
              <div className="text-slate-500 text-[10px] font-medium pt-1 border-t border-slate-200">
                Units assigned: Bengaluru Hoysala Patrol #12
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 p-3 rounded-lg space-y-1.5 sm:col-span-2">
              <div className="flex items-center justify-between font-semibold text-slate-900">
                <span>3. Coastal NDPS Vigilance Zone (Mangaluru)</span>
                <span className="text-slate-700 text-[10px] bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded font-bold">Routine Patrol</span>
              </div>
              <p className="text-slate-600 text-[11px]">
                Vigilance check on port access roads for suspected contraband transport linked to FIR-2026-MNG-0088.
              </p>
            </div>

          </div>
        </div>

      </div>

      {/* 5. DISTRICT RISK OVERVIEW, RECENT INTELLIGENCE REPORTS & INVESTIGATION TIMELINE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* District Risk Overview (4 Columns) */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-4 shadow-xs space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <div className="flex items-center space-x-2">
              <BarChart2 className="w-4 h-4 text-blue-600" />
              <h2 className="text-sm font-bold text-slate-900">
                District risk overview
              </h2>
            </div>
            <button
              onClick={() => onNavigateTab('predictive')}
              className="text-xs text-blue-600 font-semibold hover:underline"
            >
              Analytics
            </button>
          </div>

          <div className="space-y-2 text-xs">
            
            <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-200">
              <div>
                <span className="font-semibold text-slate-900 block">Bengaluru City</span>
                <span className="text-slate-500 text-[11px]">12 Active FIRs • High cyber surge</span>
              </div>
              <span className="bg-red-100 text-red-800 font-semibold px-2 py-0.5 rounded text-[11px]">High Risk</span>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-200">
              <div>
                <span className="font-semibold text-slate-900 block">Belagavi Border</span>
                <span className="text-slate-500 text-[11px]">3 Interceptor alerts • NH-48</span>
              </div>
              <span className="bg-amber-100 text-amber-800 font-semibold px-2 py-0.5 rounded text-[11px]">Elevated</span>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-200">
              <div>
                <span className="font-semibold text-slate-900 block">Mysuru City</span>
                <span className="text-slate-500 text-[11px]">2 Armed heist cases • Solved: 50%</span>
              </div>
              <span className="bg-amber-100 text-amber-800 font-semibold px-2 py-0.5 rounded text-[11px]">Elevated</span>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-200">
              <div>
                <span className="font-semibold text-slate-900 block">Mangaluru City</span>
                <span className="text-slate-500 text-[11px]">1 NDPS case • Coastal watch</span>
              </div>
              <span className="bg-blue-100 text-blue-800 font-semibold px-2 py-0.5 rounded text-[11px]">Moderate</span>
            </div>

          </div>
        </div>

        {/* Recent Intelligence Reports (4 Columns) */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-4 shadow-xs space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <div className="flex items-center space-x-2">
              <FileText className="w-4 h-4 text-blue-600" />
              <h2 className="text-sm font-bold text-slate-900">
                Recent intelligence reports
              </h2>
            </div>
            <button
              onClick={() => onNavigateTab('dailyBriefing')}
              className="text-xs text-blue-600 font-semibold hover:underline"
            >
              All Briefs
            </button>
          </div>

          <div className="space-y-2 text-xs">
            
            <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
              <div className="flex items-center justify-between font-semibold text-slate-900">
                <span>Jamtara APK Syndicate Briefing</span>
                <span className="text-slate-400 text-[10px]">Today, 08:30 AM</span>
              </div>
              <p className="text-slate-600 text-[11px]">
                Detailed link analysis connecting 18 local bank accounts with Jamtara phishing network nodes.
              </p>
              <div className="pt-1 flex justify-end">
                <button
                  onClick={() => onNavigateTab('copilot')}
                  className="text-blue-600 font-semibold hover:underline text-[11px]"
                >
                  View full report →
                </button>
              </div>
            </div>

            <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
              <div className="flex items-center justify-between font-semibold text-slate-900">
                <span>Statewide Recidivism Risk Evaluation</span>
                <span className="text-slate-400 text-[10px]">Yesterday</span>
              </div>
              <p className="text-slate-600 text-[11px]">
                SHAP feature importance analysis for 142 repeat offenders across 5 urban police districts.
              </p>
              <div className="pt-1 flex justify-end">
                <button
                  onClick={() => onNavigateTab('predictive')}
                  className="text-blue-600 font-semibold hover:underline text-[11px]"
                >
                  View full report →
                </button>
              </div>
            </div>

          </div>
        </div>

        {/* Investigation Timeline (4 Columns) */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-4 shadow-xs space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <div className="flex items-center space-x-2">
              <Clock className="w-4 h-4 text-blue-600" />
              <h2 className="text-sm font-bold text-slate-900">
                Investigation timeline
              </h2>
            </div>
          </div>

          <div className="space-y-3 text-xs pl-2 border-l-2 border-slate-200">
            
            <div className="relative pl-3 space-y-0.5">
              <div className="absolute -left-[13px] top-1 w-2 h-2 rounded-full bg-blue-600"></div>
              <div className="font-semibold text-slate-900 text-[11px]">03:14 AM — ANPR Vehicle Camera Hit</div>
              <p className="text-slate-600 text-[11px]">
                KA-09-MA-7711 captured at Nippani NH-48 Checkpost toll plaza.
              </p>
            </div>

            <div className="relative pl-3 space-y-0.5">
              <div className="absolute -left-[13px] top-1 w-2 h-2 rounded-full bg-emerald-600"></div>
              <div className="font-semibold text-slate-900 text-[11px]">Yesterday, 04:30 PM — CrPC 102 Order Served</div>
              <p className="text-slate-600 text-[11px]">
                Canara Bank Koramangala Branch frozen account ...8821.
              </p>
            </div>

            <div className="relative pl-3 space-y-0.5">
              <div className="absolute -left-[13px] top-1 w-2 h-2 rounded-full bg-amber-600"></div>
              <div className="font-semibold text-slate-900 text-[11px]">22 Jul — FIR Registered</div>
              <p className="text-slate-600 text-[11px]">
                FIR-2026-BLR-0482 filed at Koramangala PS under BNS Section 318(4).
              </p>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
};
