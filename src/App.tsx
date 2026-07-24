import React, { useState, useEffect } from 'react';
import { AuthProvider } from './context/AuthContext';
import { Header } from './components/Header';
import { Sidebar, ActiveTab } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { Copilot } from './components/Copilot';
import { InvestigationWorkspace } from './components/InvestigationWorkspace';
import { KnowledgeGraphView } from './components/KnowledgeGraphView';
import { GeospatialMap } from './components/GeospatialMap';
import { PredictiveAnalytics } from './components/PredictiveAnalytics';
import { DailyBriefing } from './components/DailyBriefing';
import { DbSchemaView } from './components/DbSchemaView';
import { AdminPanel } from './components/AdminPanel';

import { FIRRecord, EarlyWarningAlert, KnowledgeGraphData } from './types';
import { INITIAL_FIRS, INITIAL_KNOWLEDGE_GRAPH, INITIAL_EARLY_WARNINGS } from './data/mockDatabase';
import { ShieldAlert, X, Check } from 'lucide-react';

function AppContent() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  
  // Data state
  const [firs, setFirs] = useState<FIRRecord[]>(INITIAL_FIRS);
  const [earlyWarnings, setEarlyWarnings] = useState<EarlyWarningAlert[]>(INITIAL_EARLY_WARNINGS);
  const [graphData, setGraphData] = useState<KnowledgeGraphData>(INITIAL_KNOWLEDGE_GRAPH);

  // Active state selections
  const [selectedFirNumber, setSelectedFirNumber] = useState<string>('FIR-2026-BLR-0482');
  const [copilotInitialQuery, setCopilotInitialQuery] = useState<string>('');
  const [showAlertDrawer, setShowAlertDrawer] = useState<boolean>(false);

  // Fetch FIRs from server
  useEffect(() => {
    fetch('/api/firs')
      .then((res) => res.json())
      .then((data) => {
        if (data.data && Array.isArray(data.data)) {
          setFirs(data.data);
        }
      })
      .catch(() => console.log('Loaded local FIR database fallback'));
  }, []);

  const unreadAlertsCount = earlyWarnings.filter((w) => !w.isRead).length;

  const handleSelectFir = (firNum: string) => {
    setSelectedFirNumber(firNum);
    setActiveTab('investigation');
  };

  const handleQuickCopilot = (query: string) => {
    setCopilotInitialQuery(query);
    setActiveTab('copilot');
  };

  const handleAcknowledgeAlert = (alertId: string) => {
    setEarlyWarnings((prev) =>
      prev.map((a) => (a.id === alertId ? { ...a, isRead: true } : a))
    );
    fetch(`/api/early-warnings/read/${alertId}`, { method: 'POST' }).catch(() => {});
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      
      {/* Header Bar */}
      <Header
        unreadAlertCount={unreadAlertsCount}
        onOpenAlerts={() => setShowAlertDrawer(true)}
        onQuickCopilot={handleQuickCopilot}
      />

      {/* Main Body Layout */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Navigation Sidebar */}
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

        {/* View Router Render Canvas */}
        <main className="flex-1 overflow-y-auto bg-slate-50">
          
          {activeTab === 'dashboard' && (
            <Dashboard
              firs={firs}
              earlyWarnings={earlyWarnings}
              onSelectFir={handleSelectFir}
              onNavigateTab={setActiveTab}
              onQuickCopilot={handleQuickCopilot}
            />
          )}

          {activeTab === 'copilot' && (
            <Copilot
              initialQuery={copilotInitialQuery}
              onOpenCaseFile={handleSelectFir}
            />
          )}

          {activeTab === 'investigation' && (
            <InvestigationWorkspace
              firs={firs}
              selectedFirNumber={selectedFirNumber}
              onSelectFir={setSelectedFirNumber}
            />
          )}

          {activeTab === 'knowledgeGraph' && (
            <KnowledgeGraphView
              data={graphData}
              onSelectFir={handleSelectFir}
            />
          )}

          {activeTab === 'geospatialMap' && (
            <GeospatialMap
              firs={firs}
              onSelectFir={handleSelectFir}
            />
          )}

          {activeTab === 'predictive' && (
            <PredictiveAnalytics />
          )}

          {activeTab === 'dailyBriefing' && (
            <DailyBriefing />
          )}

          {activeTab === 'dbSchema' && (
            <DbSchemaView />
          )}

          {activeTab === 'adminPanel' && (
            <AdminPanel />
          )}

        </main>

      </div>

      {/* Early Warnings Alert Drawer Side Panel */}
      {showAlertDrawer && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/30 backdrop-blur-xs font-sans">
          <div className="w-full max-w-md bg-white border-l border-slate-200 h-full p-5 shadow-2xl overflow-y-auto space-y-4">
            
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center space-x-2">
                <ShieldAlert className="w-5 h-5 text-red-600" />
                <h2 className="text-sm font-bold text-slate-900">KSP Early Warning Alerts</h2>
              </div>
              <button
                onClick={() => setShowAlertDrawer(false)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              {earlyWarnings.map((alert) => (
                <div
                  key={alert.id}
                  className={`p-3.5 rounded-xl border space-y-2 text-xs ${
                    alert.severity === 'CRITICAL'
                      ? 'bg-red-50 border-red-200 text-red-950'
                      : 'bg-amber-50 border-amber-200 text-amber-950'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-blue-700">{alert.district}</span>
                    <span className="text-[10px] text-slate-500">{alert.timestamp}</span>
                  </div>

                  <p className="font-bold text-slate-900">{alert.title}</p>
                  <p className="text-slate-700 leading-relaxed text-[11px]">{alert.description}</p>

                  <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
                    <span className="text-[10px] text-slate-500">
                      Category: {alert.category}
                    </span>

                    {!alert.isRead ? (
                      <button
                        onClick={() => handleAcknowledgeAlert(alert.id)}
                        className="flex items-center space-x-1 text-emerald-700 hover:underline font-bold"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Acknowledge</span>
                      </button>
                    ) : (
                      <span className="text-[10px] text-slate-400 font-bold">ACKNOWLEDGED</span>
                    )}
                  </div>
                </div>
              ))}
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
