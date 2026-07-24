import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { translations } from '../data/translations';
import { KnowledgeGraphData } from '../types';
import {
  Network,
  Search,
  Filter,
  Users,
  Phone,
  Car,
  CreditCard,
  MapPin,
  FileText,
  ShieldAlert,
} from 'lucide-react';

interface KnowledgeGraphProps {
  data: KnowledgeGraphData;
  onSelectFir?: (firNumber: string) => void;
}

export const KnowledgeGraphView: React.FC<KnowledgeGraphProps> = ({ data, onSelectFir }) => {
  const { language } = useAuth();
  const t = translations[language].graph;

  const [selectedNodeId, setSelectedNodeId] = useState<string>('SUS-4012');
  const [filterType, setFilterType] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const selectedNode = data.nodes.find(n => n.id === selectedNodeId) || data.nodes[0];

  // Connected links & neighbor nodes
  const connectedLinks = data.links.filter(
    l => l.source === selectedNode.id || l.target === selectedNode.id
  );

  const getNodeIcon = (type: string) => {
    switch (type) {
      case 'SUSPECT': return Users;
      case 'GANG': return ShieldAlert;
      case 'PHONE': return Phone;
      case 'VEHICLE': return Car;
      case 'BANK_ACCOUNT': return CreditCard;
      case 'LOCATION': return MapPin;
      case 'FIR': return FileText;
      default: return Network;
    }
  };

  const getNodeColor = (type: string) => {
    switch (type) {
      case 'SUSPECT': return '#dc2626';
      case 'GANG': return '#b91c1c';
      case 'PHONE': return '#2563eb';
      case 'VEHICLE': return '#16a34a';
      case 'BANK_ACCOUNT': return '#9333ea';
      case 'LOCATION': return '#d97706';
      case 'FIR': return '#0284c7';
      default: return '#64748b';
    }
  };

  return (
    <div id="knowledge-graph-view" className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6 bg-slate-50 text-slate-900">
      
      {/* Title Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-700">
            <Network className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900 tracking-tight">{t.title}</h1>
            <p className="text-xs text-slate-500 hidden sm:block">{t.subtitle}</p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <span className="text-xs font-mono bg-slate-100 border border-slate-200 text-slate-700 font-bold px-3 py-1.5 rounded-lg">
            Nodes: {data.nodes.length} | Links: {data.links.length}
          </span>
        </div>
      </div>

      {/* Main Graph Grid: Interactive Network Area + Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Network Visual Graph Canvas */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4 flex flex-col min-h-[550px] relative overflow-hidden">
          
          {/* Controls Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-50 p-3 rounded-lg border border-slate-200">
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder={t.searchEntity}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
              />
            </div>

            <div className="flex items-center space-x-2 w-full sm:w-auto">
              <Filter className="w-4 h-4 text-slate-400" />
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="bg-white border border-slate-200 text-xs text-slate-900 font-medium rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="ALL">All Types</option>
                <option value="SUSPECT">Suspects</option>
                <option value="GANG">Gangs</option>
                <option value="PHONE">Phones</option>
                <option value="VEHICLE">Vehicles</option>
                <option value="BANK_ACCOUNT">Bank Accounts</option>
                <option value="FIR">FIR Cases</option>
              </select>
            </div>
          </div>

          {/* Interactive SVG Network Map */}
          <div className="flex-1 bg-slate-50/50 rounded-xl border border-slate-200 p-6 relative flex items-center justify-center min-h-[420px]">
            
            <svg className="w-full h-full absolute inset-0 pointer-events-none">
              {data.links.map(link => {
                const srcIdx = data.nodes.findIndex(n => n.id === link.source);
                const tgtIdx = data.nodes.findIndex(n => n.id === link.target);
                if (srcIdx === -1 || tgtIdx === -1) return null;

                // Position nodes in radial grid
                const srcAngle = (srcIdx / data.nodes.length) * 2 * Math.PI;
                const tgtAngle = (tgtIdx / data.nodes.length) * 2 * Math.PI;
                const radius = 170;
                const cx = 300, cy = 200;

                const x1 = cx + radius * Math.cos(srcAngle);
                const y1 = cy + radius * Math.sin(srcAngle);
                const x2 = cx + radius * Math.cos(tgtAngle);
                const y2 = cy + radius * Math.sin(tgtAngle);

                const isConnectedToSelected = link.source === selectedNode.id || link.target === selectedNode.id;

                return (
                  <line
                    key={link.id}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={isConnectedToSelected ? '#2563eb' : '#cbd5e1'}
                    strokeWidth={isConnectedToSelected ? 2.5 : 1}
                    strokeDasharray={isConnectedToSelected ? '4 2' : undefined}
                    opacity={isConnectedToSelected ? 1 : 0.4}
                  />
                );
              })}
            </svg>

            {/* Render Circular Node Elements */}
            <div className="w-full h-full relative min-h-[400px]">
              {data.nodes.map((node, idx) => {
                const angle = (idx / data.nodes.length) * 2 * Math.PI;
                const radius = 160;
                // Center offset
                const left = `calc(50% + ${radius * Math.cos(angle)}px - 24px)`;
                const top = `calc(50% + ${radius * Math.sin(angle)}px - 24px)`;

                const Icon = getNodeIcon(node.type);
                const isSelected = node.id === selectedNode.id;

                return (
                  <button
                    key={node.id}
                    onClick={() => setSelectedNodeId(node.id)}
                    style={{ left, top }}
                    className={`absolute w-12 h-12 rounded-full border-2 flex items-center justify-center transition-all shadow-md z-10 ${
                      isSelected
                        ? 'ring-4 ring-blue-500 scale-125 border-blue-600 bg-white z-20'
                        : 'bg-white border-slate-300 hover:scale-110'
                    }`}
                  >
                    <Icon className="w-5 h-5" style={{ color: getNodeColor(node.type) }} />
                    <span className="absolute -bottom-5 text-[9px] font-mono font-bold text-slate-800 bg-white/90 px-1.5 py-0.5 rounded border border-slate-200 truncate max-w-[100px] shadow-2xs">
                      {node.label}
                    </span>
                  </button>
                );
              })}
            </div>

          </div>

          {/* Graph Legend */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2 text-[10px] text-slate-600 font-mono font-medium">
            <span className="flex items-center space-x-1">
              <span className="w-2.5 h-2.5 rounded-full bg-red-600"></span>
              <span>Suspect / Gang</span>
            </span>
            <span className="flex items-center space-x-1">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600"></span>
              <span>Phone CDR</span>
            </span>
            <span className="flex items-center space-x-1">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600"></span>
              <span>Vehicle</span>
            </span>
            <span className="flex items-center space-x-1">
              <span className="w-2.5 h-2.5 rounded-full bg-purple-600"></span>
              <span>Bank Mule</span>
            </span>
          </div>

        </div>

        {/* Right Col: Entity Inspector Card */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <span className="text-[10px] font-mono font-bold text-blue-700 uppercase">
              {t.nodeDetails}
            </span>
            <h2 className="text-base font-bold text-slate-900 flex items-center space-x-2 mt-1">
              {React.createElement(getNodeIcon(selectedNode.type), {
                className: 'w-5 h-5',
                style: { color: getNodeColor(selectedNode.type) },
              })}
              <span className="truncate">{selectedNode.label}</span>
            </h2>
            <p className="text-xs text-slate-500 font-mono mt-0.5">ID: {selectedNode.id}</p>
          </div>

          {/* Risk Score */}
          {selectedNode.riskScore && (
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-slate-600 font-medium">{t.riskScore}:</span>
                <span className="font-bold text-red-600 font-mono">{selectedNode.riskScore}/100</span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-red-600 h-2 rounded-full"
                  style={{ width: `${selectedNode.riskScore}%` }}
                ></div>
              </div>
            </div>
          )}

          {/* Details object */}
          <div className="space-y-2">
            <p className="text-xs font-bold text-slate-800">Attributes & Intelligence:</p>
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs space-y-1.5 font-mono text-slate-800">
              {Object.entries(selectedNode.details || {}).map(([key, val]) => (
                <div key={key} className="flex justify-between border-b border-slate-200 pb-1">
                  <span className="text-slate-500 uppercase text-[10px]">{key}:</span>
                  <span className="font-bold text-slate-900">{String(val)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Linked Relationships */}
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <p className="text-xs font-bold text-slate-800">Direct Network Connections ({connectedLinks.length}):</p>
            <div className="space-y-2 max-h-52 overflow-y-auto">
              {connectedLinks.map(link => {
                const targetId = link.source === selectedNode.id ? link.target : link.source;
                const targetNode = data.nodes.find(n => n.id === targetId);

                return (
                  <div
                    key={link.id}
                    onClick={() => setSelectedNodeId(targetId)}
                    className="p-2.5 bg-slate-50 border border-slate-200 hover:border-blue-500 rounded-lg text-xs cursor-pointer transition-colors space-y-1"
                  >
                    <div className="flex items-center justify-between font-bold text-blue-700">
                      <span>{link.relationship}</span>
                      <span className="text-[10px] text-slate-500 font-mono">{link.confidence}% match</span>
                    </div>
                    <p className="text-slate-900 font-medium truncate">{targetNode?.label || targetId}</p>
                    {link.notes && <p className="text-[10px] text-slate-500 italic">{link.notes}</p>}
                  </div>
                );
              })}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
