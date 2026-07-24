import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { translations } from '../data/translations';
import { AuditLogEntry, Role } from '../types';
import { INITIAL_AUDIT_LOGS } from '../data/mockDatabase';
import {
  ShieldAlert,
  Activity,
  Key,
  CheckCircle2,
  XCircle,
} from 'lucide-react';

export const AdminPanel: React.FC = () => {
  const { language } = useAuth();
  const t = translations[language].admin;

  const [logs, setLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);
  const [filterStatus, setFilterStatus] = useState<string>('ALL');

  useEffect(() => {
    fetch('/api/audit-logs')
      .then(res => res.json())
      .then(data => setLogs(data))
      .catch(() => setLogs(INITIAL_AUDIT_LOGS));
  }, []);

  const rolesList: Role[] = ['Constable', 'Inspector', 'SP', 'DIG', 'Commissioner', 'Admin'];

  const rbacMatrix: Record<Role, { readFirs: boolean; createFirs: boolean; copilotSql: boolean; wiretapData: boolean; adminConfig: boolean }> = {
    Constable: { readFirs: true, createFirs: true, copilotSql: false, wiretapData: false, adminConfig: false },
    Inspector: { readFirs: true, createFirs: true, copilotSql: true, wiretapData: false, adminConfig: false },
    SP: { readFirs: true, createFirs: true, copilotSql: true, wiretapData: true, adminConfig: false },
    DIG: { readFirs: true, createFirs: true, copilotSql: true, wiretapData: true, adminConfig: false },
    Commissioner: { readFirs: true, createFirs: true, copilotSql: true, wiretapData: true, adminConfig: false },
    Admin: { readFirs: true, createFirs: true, copilotSql: true, wiretapData: true, adminConfig: true },
  };

  const filteredLogs = logs.filter(l => filterStatus === 'ALL' || l.status === filterStatus);

  return (
    <div id="admin-panel-view" className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6 bg-slate-50 text-slate-900">
      
      {/* Title Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-700">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900 tracking-tight">{t.title}</h1>
            <p className="text-xs text-slate-500 hidden sm:block">{t.subtitle}</p>
          </div>
        </div>

        <div className="flex items-center space-x-3 text-xs font-mono">
          <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1.5 rounded-lg font-bold">
            Audit Security: ACTIVE
          </span>
        </div>
      </div>

      {/* RBAC Permission Matrix Table */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
        <h2 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
          <Key className="w-4 h-4 text-blue-600" />
          <span>{t.rbacMatrix}</span>
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500">
                <th className="p-3">ROLE / RANK</th>
                <th className="p-3">READ FIR RECORDS</th>
                <th className="p-3">CREATE/EDIT FIRS</th>
                <th className="p-3">AUTO SQL COPILOT</th>
                <th className="p-3">HIGH-LEVEL WIRETAP DATA</th>
                <th className="p-3">SYSTEM CONFIG</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-800">
              {rolesList.map(r => {
                const p = rbacMatrix[r];
                return (
                  <tr key={r} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-3 font-bold text-blue-700">{r}</td>
                    <td className="p-3">{p.readFirs ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <XCircle className="w-4 h-4 text-slate-300" />}</td>
                    <td className="p-3">{p.createFirs ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <XCircle className="w-4 h-4 text-slate-300" />}</td>
                    <td className="p-3">{p.copilotSql ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <XCircle className="w-4 h-4 text-slate-300" />}</td>
                    <td className="p-3">{p.wiretapData ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <XCircle className="w-4 h-4 text-slate-300" />}</td>
                    <td className="p-3">{p.adminConfig ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <XCircle className="w-4 h-4 text-slate-300" />}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* System Audit Trail Log Table */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <h2 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
            <Activity className="w-4 h-4 text-blue-600" />
            <span>{t.auditTableTitle}</span>
          </h2>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="bg-slate-50 border border-slate-200 text-xs text-slate-900 font-medium rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
          >
            <option value="ALL">All Status Flags</option>
            <option value="SUCCESS">Success Only</option>
            <option value="DENIED">Denied / Access Violation</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500">
                <th className="p-3">TIMESTAMP</th>
                <th className="p-3">USER NAME & ROLE</th>
                <th className="p-3">ACTION DETAILS</th>
                <th className="p-3">IP ADDRESS</th>
                <th className="p-3">STATUS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-800">
              {filteredLogs.map(log => (
                <tr key={log.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="p-3 text-slate-500">{log.timestamp}</td>
                  <td className="p-3 font-semibold text-slate-900">
                    {log.userName} <span className="text-[10px] text-blue-700">({log.userRole})</span>
                  </td>
                  <td className="p-3 text-slate-700 font-medium">{log.action}</td>
                  <td className="p-3 text-slate-500">{log.ipAddress}</td>
                  <td className="p-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      log.status === 'SUCCESS' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'
                    }`}>
                      {log.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>

    </div>
  );
};
