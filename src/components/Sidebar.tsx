import React from 'react';
import { useAuth } from '../context/AuthContext';
import { translations } from '../data/translations';
import {
  LayoutDashboard,
  Bot,
  FolderSearch,
  Network,
  MapPin,
  TrendingUp,
  FileText,
  Database,
  ShieldAlert,
  CheckCircle2,
} from 'lucide-react';

export type ActiveTab =
  | 'dashboard'
  | 'copilot'
  | 'investigation'
  | 'knowledgeGraph'
  | 'geospatialMap'
  | 'predictive'
  | 'dailyBriefing'
  | 'dbSchema'
  | 'adminPanel';

interface SidebarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const { language } = useAuth();
  const t = translations[language].nav;

  const navItems: { id: ActiveTab; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'dashboard', label: t.dashboard, icon: LayoutDashboard },
    { id: 'copilot', label: t.copilot, icon: Bot },
    { id: 'investigation', label: t.investigation, icon: FolderSearch },
    { id: 'knowledgeGraph', label: t.knowledgeGraph, icon: Network },
    { id: 'geospatialMap', label: t.geospatialMap, icon: MapPin },
    { id: 'predictive', label: t.predictive, icon: TrendingUp },
    { id: 'dailyBriefing', label: t.dailyBriefing, icon: FileText },
    { id: 'dbSchema', label: t.dbSchema, icon: Database },
    { id: 'adminPanel', label: t.adminPanel, icon: ShieldAlert },
  ];

  return (
    <aside id="sidebar-nav" className="w-60 bg-white border-r border-slate-200 shrink-0 hidden md:flex flex-col justify-between p-3 min-h-[calc(100vh-3.5rem)] font-sans">
      <div className="space-y-1">
        <div className="px-2 py-1.5 text-[10px] uppercase tracking-wider font-semibold text-slate-400">
          Operations
        </div>

        <nav className="space-y-1">
          {navItems.map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`nav-${item.id}`}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center space-x-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-blue-50 text-blue-700 font-semibold border-l-4 border-blue-600 shadow-2xs'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
                <span className="truncate text-left">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer System Status */}
      <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs text-slate-600 space-y-1">
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-slate-500">Security:</span>
          <span className="text-emerald-700 font-medium flex items-center space-x-1">
            <CheckCircle2 className="w-3 h-3 text-emerald-600 inline" />
            <span>Encrypted</span>
          </span>
        </div>
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-slate-500">KSP Node:</span>
          <span className="text-slate-800 font-medium">BLR-HQ-C1</span>
        </div>
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-slate-500">AI Model:</span>
          <span className="text-blue-700 font-medium">Gemini 2.5</span>
        </div>
      </div>
    </aside>
  );
};
