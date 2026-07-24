import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { translations } from '../data/translations';
import { FIRRecord } from '../types';
import {
  FolderSearch,
  FileText,
  Shield,
  UserCheck,
  Printer,
  Download,
  Sparkles,
  Search,
} from 'lucide-react';

interface InvestigationWorkspaceProps {
  firs: FIRRecord[];
  selectedFirNumber?: string;
  onSelectFir: (firNumber: string) => void;
}

export const InvestigationWorkspace: React.FC<InvestigationWorkspaceProps> = ({
  firs,
  selectedFirNumber,
  onSelectFir,
}) => {
  const { language, role } = useAuth();
  const t = translations[language].investigation;

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'summary' | 'suspects' | 'timeline' | 'evidence'>('summary');

  // Currently active selected FIR
  const currentFir = firs.find(f => f.firNumber === selectedFirNumber) || firs[0];

  const handleExportCsv = () => {
    const headers = ['FIR_Number', 'Station', 'District', 'Category', 'Severity', 'Officer', 'Incident_Date', 'Status'];
    const rows = firs.map(f => [
      f.firNumber,
      f.stationName,
      f.district,
      f.category,
      f.severity,
      f.investigatingOfficer,
      f.incidentDate,
      f.status,
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `KSP_FIR_Database_Export_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrintPdf = () => {
    window.print();
  };

  return (
    <div id="investigation-workspace-view" className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6 bg-slate-50 text-slate-900">
      
      {/* Top Bar Controls */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs print:hidden">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 flex items-center space-x-2 tracking-tight">
            <FolderSearch className="w-5 h-5 text-blue-600" />
            <span>{t.title}</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Digital Case File System | Role: {role}
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleExportCsv}
            className="flex items-center space-x-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 px-3 py-2 rounded-lg text-xs font-bold transition-colors"
          >
            <Download className="w-4 h-4 text-blue-600" />
            <span>{t.exportCsv}</span>
          </button>
          <button
            onClick={handlePrintPdf}
            className="flex items-center space-x-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold px-4 py-2 rounded-lg text-xs shadow-2xs transition-colors"
          >
            <Printer className="w-4 h-4" />
            <span>{t.generatePdfReport}</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Sidebar Case Selector + Detailed Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left: FIR List Selector */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs space-y-3 print:hidden">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder={t.searchFir}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
            />
          </div>

          <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
            {firs
              .filter(f =>
                f.firNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
                f.summary.toLowerCase().includes(searchQuery.toLowerCase())
              )
              .map(f => {
                const isSelected = f.firNumber === currentFir.firNumber;
                return (
                  <div
                    key={f.firNumber}
                    onClick={() => onSelectFir(f.firNumber)}
                    className={`p-3 rounded-lg border text-xs cursor-pointer transition-all space-y-1.5 ${
                      isSelected
                        ? 'bg-blue-50 border-blue-200 text-blue-900 font-semibold shadow-2xs'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-blue-700 font-bold">{f.firNumber}</span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-bold ${
                        f.severity === 'CRITICAL' ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-amber-50 text-amber-800 border border-amber-200'
                      }`}>
                        {f.severity}
                      </span>
                    </div>

                    <p className="line-clamp-1 text-slate-600 font-medium">
                      {language === 'kn' && f.summaryKn ? f.summaryKn : f.summary}
                    </p>

                    <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1 font-mono">
                      <span>{f.district}</span>
                      <span>{f.reportedDate}</span>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>

        {/* Right: Detailed Case Board (Printable) */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-6 print:border-none print:bg-white print:text-black">
          
          {/* Official KSP Printable Header */}
          <div className="border-b border-slate-200 pb-5 space-y-3 print:border-black">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-mono font-bold text-blue-700 print:text-black uppercase">
                  Government of Karnataka | Police Department
                </span>
                <h2 className="text-xl font-bold text-slate-900 print:text-black tracking-tight mt-0.5">
                  KARNATAKA STATE POLICE OFFICIAL CASE FILE
                </h2>
              </div>
              <div className="text-right font-mono text-xs text-slate-500 print:text-black">
                <p>Status: <strong className="text-blue-700 print:text-black">{currentFir.status}</strong></p>
                <p>Date: {currentFir.reportedDate}</p>
              </div>
            </div>

            {/* Case Key Metadata Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs font-mono print:bg-slate-100 print:border-black">
              <div>
                <span className="text-slate-500 print:text-slate-700 block text-[10px]">FIR NUMBER</span>
                <span className="font-bold text-blue-700 print:text-black">{currentFir.firNumber}</span>
              </div>
              <div>
                <span className="text-slate-500 print:text-slate-700 block text-[10px]">POLICE STATION</span>
                <span className="font-bold text-slate-900 print:text-black">{currentFir.stationName}</span>
              </div>
              <div>
                <span className="text-slate-500 print:text-slate-700 block text-[10px]">DISTRICT</span>
                <span className="font-bold text-slate-900 print:text-black">{currentFir.district}</span>
              </div>
              <div>
                <span className="text-slate-500 print:text-slate-700 block text-[10px]">INVESTIGATING OFFICER</span>
                <span className="font-bold text-slate-900 print:text-black">{currentFir.investigatingOfficer}</span>
              </div>
            </div>
          </div>

          {/* IPC Sections & Severity */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 p-3 rounded-lg border border-slate-200 print:border-black text-xs">
            <div className="flex items-center space-x-2">
              <Shield className="w-4 h-4 text-blue-600" />
              <span className="font-bold text-slate-800">IPC Sections:</span>
              <div className="flex flex-wrap gap-1">
                {currentFir.sectionsIPC.map(sec => (
                  <span key={sec} className="bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded font-mono font-bold">
                    {sec}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <span className="text-slate-500 font-medium">Offense Category:</span>
              <span className="font-bold text-slate-900 bg-white border border-slate-200 px-2 py-0.5 rounded">{currentFir.category}</span>
            </div>
          </div>

          {/* Navigation Tabs inside case file */}
          <div className="flex border-b border-slate-200 text-xs font-medium space-x-4 print:hidden">
            <button
              onClick={() => setActiveTab('summary')}
              className={`pb-2 transition-colors ${
                activeTab === 'summary' ? 'border-b-2 border-blue-600 text-blue-700 font-bold' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              AI Case Summary
            </button>
            <button
              onClick={() => setActiveTab('suspects')}
              className={`pb-2 transition-colors ${
                activeTab === 'suspects' ? 'border-b-2 border-blue-600 text-blue-700 font-bold' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Correlated Suspects ({currentFir.suspects.length})
            </button>
            <button
              onClick={() => setActiveTab('evidence')}
              className={`pb-2 transition-colors ${
                activeTab === 'evidence' ? 'border-b-2 border-blue-600 text-blue-700 font-bold' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Evidence Logs ({currentFir.evidenceCount})
            </button>
          </div>

          {/* Tab 1: AI Case Summary */}
          {(activeTab === 'summary' || true) && (
            <div className="space-y-4">
              <div className="space-y-2">
                <h3 className="text-sm font-bold text-slate-900 print:text-black flex items-center space-x-2">
                  <FileText className="w-4 h-4 text-blue-600" />
                  <span>Incident Briefing & Narrative</span>
                </h3>
                <p className="text-xs text-slate-700 print:text-black leading-relaxed font-medium">
                  {language === 'kn' && currentFir.summaryKn ? currentFir.summaryKn : currentFir.summary}
                </p>
              </div>

              {/* AI Tactical Recommendations */}
              <div className="bg-blue-50/50 border border-blue-200 rounded-xl p-4 space-y-3 print:bg-slate-50 print:border-black">
                <div className="flex items-center space-x-2 text-xs font-bold text-blue-700 print:text-black font-mono">
                  <Sparkles className="w-4 h-4 text-blue-600" />
                  <span>GEMINI 2.5 COPILOT TACTICAL INVESTIGATION RECOMMENDATIONS</span>
                </div>

                <ul className="text-xs text-slate-800 print:text-black space-y-2 list-disc pl-5 font-medium">
                  <li>Issue immediate CDR tower dump requests for location: <strong>{currentFir.location.address}</strong>.</li>
                  <li>Cross-reference suspect digital fingerprints with NCRB National Automated Fingerprint Identification System (NAFIS).</li>
                  <li>Coordinate with Karnataka Anti-Cybercrime Command for bank account freeze order under CrPC Section 102.</li>
                </ul>
              </div>
            </div>
          )}

          {/* Correlated Suspects Grid */}
          <div className="space-y-3 pt-2">
            <h3 className="text-sm font-bold text-slate-900 print:text-black flex items-center space-x-2">
              <UserCheck className="w-4 h-4 text-blue-600" />
              <span>Correlated Suspects & Criminal Records</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {currentFir.suspects.map(s => (
                <div key={s.id} className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-2 print:border-black">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-bold text-xs text-slate-900 print:text-black">{s.name}</p>
                      <p className="text-[10px] text-slate-500">Alias: {s.alias || 'N/A'}</p>
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded font-mono ${
                      s.status === 'AT_LARGE' ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    }`}>
                      {s.status}
                    </span>
                  </div>

                  <div className="space-y-1 pt-1">
                    <div className="flex justify-between text-[10px] text-slate-600">
                      <span>Risk Score:</span>
                      <span className="font-bold text-blue-700 font-mono">{s.riskScore}%</span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                      <div className="bg-blue-600 h-1.5 rounded-full" style={{ width: `${s.riskScore}%` }}></div>
                    </div>
                  </div>

                  <div className="text-[10px] text-slate-500 flex items-center justify-between pt-1 font-mono">
                    <span>Prior Convictions: {s.priorConvictions}</span>
                    <span>Repeat Offender: {s.repeatOffender ? 'YES' : 'NO'}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Signature Footer for Printable Report */}
          <div className="hidden print:flex items-center justify-between pt-12 text-xs font-mono">
            <div>
              <p>___________________________</p>
              <p>Investigating Officer Signature</p>
              <p>{currentFir.investigatingOfficer}</p>
            </div>
            <div className="text-right">
              <p>___________________________</p>
              <p>Superintendent of Police Seal</p>
              <p>Karnataka State Police Command</p>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
