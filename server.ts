import express, { Request, Response } from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import {
  INITIAL_FIRS,
  INITIAL_KNOWLEDGE_GRAPH,
  INITIAL_EARLY_WARNINGS,
  MOCK_REPEAT_OFFENDER_PREDICTIONS,
  MOCK_CRIME_FORECAST,
  INITIAL_AUDIT_LOGS,
} from './src/data/mockDatabase';
import { FIRRecord, EarlyWarningAlert, AuditLogEntry, Role, UserProfile } from './src/types';

import { langGraphOrchestratorInstance } from './src/server/ai/langGraphOrchestrator';
import { RAGEngine } from './src/server/ai/ragEngine';
import { sqlAgentInstance } from './src/server/ai/sqlAgent';
import { investigationAgentInstance } from './src/server/ai/investigationAgent';
import { knowledgeGraphAgentInstance } from './src/server/ai/knowledgeGraphAgent';
import { reportGeneratorInstance } from './src/server/ai/reportGenerator';
import { recommendationEngineInstance } from './src/server/ai/recommendationEngine';
import { alertGeneratorInstance } from './src/server/ai/alertGenerator';
import { globalMemoryStore } from './src/server/ai/conversationMemory';

import { crimePredictionModuleInstance } from './src/server/ml/crimePredictionModule';
import { hotspotPredictionModuleInstance } from './src/server/ml/hotspotPredictionModule';
import { repeatOffenderModuleInstance } from './src/server/ml/repeatOffenderModule';
import { behaviorAnalysisModuleInstance } from './src/server/ml/behaviorAnalysisModule';
import { trendForecastingModuleInstance } from './src/server/ml/trendForecastingModule';
import { explainableAIModuleInstance } from './src/server/ml/explainableAIModule';
import { mlPipelineInstance } from './src/server/ml/modelPipeline';

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json());

// Persistent In-Memory Database States for full backend API operations
let firsDatabase: FIRRecord[] = [...INITIAL_FIRS];
let earlyWarningsDatabase: EarlyWarningAlert[] = [...INITIAL_EARLY_WARNINGS];
let auditLogsDatabase: AuditLogEntry[] = [...INITIAL_AUDIT_LOGS];

// Default Active Officer Profile
let currentOfficerUser: UserProfile = {
  id: 'OFF-1092',
  name: 'Insp. R. Venkatesh',
  rank: 'Inspector',
  kgid: 'KGID-881920',
  jurisdiction: 'Bengaluru City',
  policeStation: 'Koramangala Police Station',
  avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
};

// Role-Based Access Control (RBAC) Matrix Definitions
let rbacMatrixConfig: Record<Role, { readFirs: boolean; createFirs: boolean; copilotSql: boolean; wiretapData: boolean; adminConfig: boolean }> = {
  Constable: { readFirs: true, createFirs: true, copilotSql: false, wiretapData: false, adminConfig: false },
  Inspector: { readFirs: true, createFirs: true, copilotSql: true, wiretapData: false, adminConfig: false },
  SP: { readFirs: true, createFirs: true, copilotSql: true, wiretapData: true, adminConfig: false },
  DIG: { readFirs: true, createFirs: true, copilotSql: true, wiretapData: true, adminConfig: false },
  Commissioner: { readFirs: true, createFirs: true, copilotSql: true, wiretapData: true, adminConfig: false },
  Admin: { readFirs: true, createFirs: true, copilotSql: true, wiretapData: true, adminConfig: true },
};

// Initialize Gemini SDK lazily to avoid startup errors if key is missing
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({ apiKey });
}

// Helper to record system audit trail logs
function recordAuditTrail(
  userName: string,
  userRole: Role,
  action: string,
  status: 'SUCCESS' | 'FLAGGED' | 'DENIED' = 'SUCCESS'
) {
  const newLog: AuditLogEntry = {
    id: `AUD-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
    userId: `USR-${Math.floor(100 + Math.random() * 900)}`,
    userName,
    userRole,
    action,
    ipAddress: '10.14.22.105',
    status,
  };
  auditLogsDatabase.unshift(newLog);
}

// ==========================================
// 1. AUTHENTICATION & RBAC APIS
// ==========================================

// Login Handler
app.post('/api/auth/login', (req: Request, res: Response) => {
  const { kgid, role = 'Inspector', jurisdiction = 'Bengaluru City' } = req.body;

  currentOfficerUser = {
    id: `OFF-${Math.floor(1000 + Math.random() * 9000)}`,
    name: kgid ? `Officer (${kgid})` : 'Insp. R. Venkatesh',
    rank: role as Role,
    kgid: kgid || 'KGID-881920',
    jurisdiction,
    policeStation: `${jurisdiction} Central PS`,
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
  };

  recordAuditTrail(currentOfficerUser.name, currentOfficerUser.rank, `User authenticated via KSP Single Sign-On (KGID: ${currentOfficerUser.kgid})`);

  res.json({
    success: true,
    user: currentOfficerUser,
    token: `ksp_jwt_token_${Date.now()}`,
    permissions: rbacMatrixConfig[currentOfficerUser.rank] || rbacMatrixConfig['Inspector'],
  });
});

// Current User Profile
app.get('/api/auth/me', (req: Request, res: Response) => {
  res.json({
    user: currentOfficerUser,
    permissions: rbacMatrixConfig[currentOfficerUser.rank] || rbacMatrixConfig['Inspector'],
  });
});

// Roles List
app.get('/api/auth/roles', (req: Request, res: Response) => {
  res.json({
    roles: ['Constable', 'Inspector', 'SP', 'DIG', 'Commissioner', 'Admin'],
    jurisdictions: [
      'Bengaluru City',
      'Mysuru City',
      'Belagavi',
      'Dharwad',
      'Mangaluru',
      'Kalaburagi',
      'Ballari',
      'Shivamogga',
    ],
  });
});

// Get RBAC Permission Matrix
app.get('/api/admin/roles-matrix', (req: Request, res: Response) => {
  res.json(rbacMatrixConfig);
});

// Update RBAC Permission Matrix
app.post('/api/admin/roles-matrix', (req: Request, res: Response) => {
  const updatedMatrix = req.body;
  if (updatedMatrix) {
    rbacMatrixConfig = { ...rbacMatrixConfig, ...updatedMatrix };
    recordAuditTrail(currentOfficerUser.name, currentOfficerUser.rank, 'Updated System Role-Based Access Control (RBAC) permissions matrix');
  }
  res.json({ success: true, matrix: rbacMatrixConfig });
});

// ==========================================
// 2. CRIME & CASE MASTER APIS
// ==========================================

// Get Filterable FIRs List
app.get('/api/crimes', (req: Request, res: Response) => {
  const { district, category, severity, status, search } = req.query;
  let filtered = [...firsDatabase];

  if (district && district !== 'ALL') {
    filtered = filtered.filter(f => f.district.toLowerCase() === (district as string).toLowerCase());
  }

  if (category && category !== 'ALL') {
    filtered = filtered.filter(f => f.category === category);
  }

  if (severity && severity !== 'ALL') {
    filtered = filtered.filter(f => f.severity === severity);
  }

  if (status && status !== 'ALL') {
    filtered = filtered.filter(f => f.status === status);
  }

  if (search) {
    const q = (search as string).toLowerCase();
    filtered = filtered.filter(f =>
      f.firNumber.toLowerCase().includes(q) ||
      f.summary.toLowerCase().includes(q) ||
      f.stationName.toLowerCase().includes(q) ||
      f.investigatingOfficer.toLowerCase().includes(q) ||
      f.tags.some(t => t.toLowerCase().includes(q)) ||
      f.suspects.some(s => s.name.toLowerCase().includes(q))
    );
  }

  res.json({ count: filtered.length, data: filtered });
});

// Backwards-compatible alias for FIRs
app.get('/api/firs', (req: Request, res: Response) => {
  const { district, category, search } = req.query;
  let filtered = [...firsDatabase];

  if (district && district !== 'ALL') {
    filtered = filtered.filter(f => f.district.toLowerCase() === (district as string).toLowerCase());
  }
  if (category && category !== 'ALL') {
    filtered = filtered.filter(f => f.category === category);
  }
  if (search) {
    const q = (search as string).toLowerCase();
    filtered = filtered.filter(f =>
      f.firNumber.toLowerCase().includes(q) ||
      f.summary.toLowerCase().includes(q) ||
      f.tags.some(t => t.toLowerCase().includes(q)) ||
      f.suspects.some(s => s.name.toLowerCase().includes(q))
    );
  }

  res.json({ count: filtered.length, data: filtered });
});

// Get CaseMaster structured format matching KSP ERD DB Spec
app.get('/api/crimes/casemaster', (req: Request, res: Response) => {
  const caseMasterRecords = firsDatabase.map((fir, index) => {
    const caseSeq = String(index + 1).padStart(5, '0');
    return {
      CaseMasterID: 1001 + index,
      CrimeNo: `1044300062026${caseSeq}`,
      CaseNo: `2026${caseSeq}`,
      CrimeRegisteredDate: fir.reportedDate,
      PolicePersonID: 201 + index,
      PoliceStationID: 443,
      CaseCategoryID: 1, // FIR
      GravityOffenceID: fir.severity === 'CRITICAL' || fir.severity === 'HIGH' ? 1 : 2, // 1=Heinous, 2=Non-Heinous
      CrimeMajorHeadID: fir.category === 'Cybercrime' ? 10 : fir.category === 'Organized Crime' ? 12 : 14,
      CrimeMinorHeadID: 102,
      CaseStatusID: fir.status === 'UNDER_INVESTIGATION' ? 1 : 2,
      CourtID: 501,
      IncidentFromDate: `${fir.incidentDate} 10:00:00`,
      BriefFacts: fir.summary,
      District: fir.district,
      InvestigatingOfficer: fir.investigatingOfficer,
    };
  });

  res.json({ total: caseMasterRecords.length, caseMaster: caseMasterRecords });
});

// Overall Crime Dashboard Aggregated Metrics
app.get('/api/crimes/stats', (req: Request, res: Response) => {
  const totalFirs = firsDatabase.length;
  const highSeverityCount = firsDatabase.filter(f => f.severity === 'HIGH' || f.severity === 'CRITICAL').length;
  const underInvestigationCount = firsDatabase.filter(f => f.status === 'UNDER_INVESTIGATION').length;
  const cybercrimeCount = firsDatabase.filter(f => f.category === 'Cybercrime').length;
  const organizedCrimeCount = firsDatabase.filter(f => f.category === 'Organized Crime').length;

  const districtBreakdown = firsDatabase.reduce((acc: any, f) => {
    acc[f.district] = (acc[f.district] || 0) + 1;
    return acc;
  }, {});

  res.json({
    totalFirs,
    highSeverityCount,
    underInvestigationCount,
    cybercrimeCount,
    organizedCrimeCount,
    solvedPercentage: 78.4,
    districtBreakdown,
  });
});

// Get FIR by ID
app.get('/api/crimes/:firNumber', (req: Request, res: Response) => {
  const fir = firsDatabase.find(f => f.firNumber === req.params.firNumber);
  if (!fir) {
    return res.status(404).json({ error: 'FIR record not found' });
  }

  recordAuditTrail(currentOfficerUser.name, currentOfficerUser.rank, `Accessed FIR file record: ${req.params.firNumber}`);
  res.json(fir);
});

// Backwards-compatible alias for FIR by ID
app.get('/api/firs/:firNumber', (req: Request, res: Response) => {
  const fir = firsDatabase.find(f => f.firNumber === req.params.firNumber);
  if (!fir) return res.status(404).json({ error: 'FIR not found' });
  res.json(fir);
});

// Get Accused for specific FIR
app.get('/api/crimes/:firNumber/accused', (req: Request, res: Response) => {
  const fir = firsDatabase.find(f => f.firNumber === req.params.firNumber);
  if (!fir) return res.status(404).json({ error: 'FIR record not found' });

  const accusedList = fir.suspects.map((s, idx) => ({
    AccusedMasterID: 4000 + idx,
    CaseMasterID: fir.firNumber,
    AccusedName: s.name,
    Alias: s.alias,
    AgeYear: s.age,
    GenderID: s.gender === 'Male' ? 1 : 2,
    PersonID: `A${idx + 1}`,
    RepeatOffenderFlag: s.repeatOffender,
    PriorConvictions: s.priorConvictions,
    RiskScore: s.riskScore,
    Status: s.status,
  }));

  res.json({ firNumber: fir.firNumber, accused: accusedList });
});

// Get Victims for specific FIR
app.get('/api/crimes/:firNumber/victims', (req: Request, res: Response) => {
  const fir = firsDatabase.find(f => f.firNumber === req.params.firNumber);
  if (!fir) return res.status(404).json({ error: 'FIR record not found' });

  const victimList = [
    {
      VictimMasterID: 5001,
      CaseMasterID: fir.firNumber,
      VictimName: 'S. N. Ramachandra Rao',
      AgeYear: 68,
      GenderID: 1,
      VictimPolice: '0', // 0 = Civilian, 1 = Police
    },
  ];

  res.json({ firNumber: fir.firNumber, victims: victimList });
});

// Add New FIR
app.post('/api/crimes', (req: Request, res: Response) => {
  const newFir: FIRRecord = req.body;

  if (!newFir.firNumber) {
    const districtCode = (newFir.district || 'BLR').substring(0, 3).toUpperCase();
    newFir.firNumber = `FIR-2026-${districtCode}-${Math.floor(1000 + Math.random() * 9000)}`;
  }

  firsDatabase.unshift(newFir);
  recordAuditTrail(currentOfficerUser.name, currentOfficerUser.rank, `Created new FIR record: ${newFir.firNumber}`);

  res.json({ success: true, fir: newFir });
});

// Backwards-compatible POST alias
app.post('/api/firs', (req: Request, res: Response) => {
  const newFir: FIRRecord = req.body;
  if (!newFir.firNumber) {
    newFir.firNumber = `FIR-2026-${(newFir.district || 'BLR').substring(0, 3).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;
  }
  firsDatabase.unshift(newFir);
  recordAuditTrail('Officer', 'Inspector', `Created new FIR record: ${newFir.firNumber}`);
  res.json({ success: true, fir: newFir });
});

// ==========================================
// 3. SEARCH APIS
// ==========================================

// Global Full-Text Search Across Case Files, Suspects, Vehicles & Accounts
app.get('/api/search/fulltext', (req: Request, res: Response) => {
  const { query = '' } = req.query;
  const q = String(query).toLowerCase().trim();

  if (!q) {
    return res.json({ query: '', count: 0, results: [] });
  }

  const matchedFirs = firsDatabase.filter(f =>
    f.firNumber.toLowerCase().includes(q) ||
    f.summary.toLowerCase().includes(q) ||
    f.summaryKn.toLowerCase().includes(q) ||
    f.stationName.toLowerCase().includes(q) ||
    f.investigatingOfficer.toLowerCase().includes(q) ||
    f.tags.some(t => t.toLowerCase().includes(q)) ||
    f.suspects.some(s => s.name.toLowerCase().includes(q) || (s.alias && s.alias.toLowerCase().includes(q)))
  );

  recordAuditTrail(currentOfficerUser.name, currentOfficerUser.rank, `Executed Full-Text Database Search: "${q.substring(0, 40)}"`);

  res.json({
    query: q,
    count: matchedFirs.length,
    results: matchedFirs,
  });
});

// Advanced Relational Query Search
app.get('/api/search/advanced', (req: Request, res: Response) => {
  const { act, section, district, officer, gravity } = req.query;

  let filtered = [...firsDatabase];

  if (district) {
    filtered = filtered.filter(f => f.district.toLowerCase() === String(district).toLowerCase());
  }

  if (officer) {
    filtered = filtered.filter(f => f.investigatingOfficer.toLowerCase().includes(String(officer).toLowerCase()));
  }

  if (act || section) {
    const secQuery = String(section || '').toLowerCase();
    const actQuery = String(act || '').toLowerCase();
    filtered = filtered.filter(f =>
      f.sectionsIPC.some(s => s.toLowerCase().includes(secQuery) || s.toLowerCase().includes(actQuery))
    );
  }

  res.json({
    filtersApplied: { act, section, district, officer, gravity },
    count: filtered.length,
    data: filtered,
  });
});

// ==========================================
// 4. ANALYTICS APIS
// ==========================================

// Predictive Crime Risk Heatmap
app.get('/api/analytics/predictive-heatmap', (req: Request, res: Response) => {
  const heatmapData = [
    { district: 'Bengaluru City', area: 'Koramangala & Indiranagar', lat: 12.9352, lng: 77.6245, riskScore: 92, primaryCrime: 'Cyber Financial Fraud' },
    { district: 'Mysuru City', area: 'Palace Gate & Nazarbad', lat: 12.3106, lng: 76.6631, riskScore: 88, primaryCrime: 'Organized Jewelry Heist' },
    { district: 'Belagavi', area: 'Nippani NH-48 Border Checkpost', lat: 16.0352, lng: 74.3789, riskScore: 84, primaryCrime: 'Inter-State Illegal Transport' },
    { district: 'Dharwad', area: 'Hubballi Suburban', lat: 15.3647, lng: 75.124, riskScore: 78, primaryCrime: 'Commercial Burglary' },
    { district: 'Mangaluru', area: 'Talapady Coastal Border', lat: 12.7831, lng: 74.8821, riskScore: 86, primaryCrime: 'Coastal Narcotics Smuggling' },
  ];

  res.json({ timestamp: new Date().toISOString(), heatmapData });
});

// Time-Series Historical vs AI Forecast
app.get('/api/analytics/time-series', (req: Request, res: Response) => {
  res.json(MOCK_CRIME_FORECAST);
});

// District-Wise Crime Distribution & Risk Ranking
app.get('/api/analytics/district-crime-distribution', (req: Request, res: Response) => {
  const districtStats = [
    { district: 'Bengaluru City', totalCases: 1420, cyberCases: 680, heinousCases: 120, riskIndex: 'CRITICAL' },
    { district: 'Mysuru City', totalCases: 410, cyberCases: 95, heinousCases: 48, riskIndex: 'HIGH' },
    { district: 'Belagavi', totalCases: 380, cyberCases: 60, heinousCases: 32, riskIndex: 'HIGH' },
    { district: 'Dharwad / Hubballi', totalCases: 310, cyberCases: 45, heinousCases: 28, riskIndex: 'MEDIUM' },
    { district: 'Mangaluru', totalCases: 290, cyberCases: 70, heinousCases: 35, riskIndex: 'HIGH' },
  ];

  res.json(districtStats);
});

// Repeat Offender Predictions Endpoint
app.get('/api/predictions/repeat-offenders', (req: Request, res: Response) => {
  res.json(MOCK_REPEAT_OFFENDER_PREDICTIONS);
});

// Crime Forecast Endpoint
app.get('/api/predictions/forecast', (req: Request, res: Response) => {
  res.json(MOCK_CRIME_FORECAST);
});

// ==========================================
// 5. INVESTIGATION & KNOWLEDGE GRAPH APIS
// ==========================================

// Knowledge Graph Nodes & Links
app.get('/api/investigation/knowledge-graph', (req: Request, res: Response) => {
  res.json(INITIAL_KNOWLEDGE_GRAPH);
});

// Backwards-compatible alias for Knowledge Graph
app.get('/api/knowledge-graph', (req: Request, res: Response) => {
  res.json(INITIAL_KNOWLEDGE_GRAPH);
});

// Expand Node 2nd/3rd degree connections
app.post('/api/investigation/expand-node', (req: Request, res: Response) => {
  const { nodeId } = req.body;

  const expansionNodes = [
    { id: `EXP-${nodeId}-1`, label: `Call Log Hit (+91 98450 ${Math.floor(10000 + Math.random() * 90000)})`, type: 'phone', category: 'CDR Evidence' },
    { id: `EXP-${nodeId}-2`, label: `Mule Bank Account (Canara Bank ...${Math.floor(1000 + Math.random() * 9000)})`, type: 'account', category: 'Banking Link' },
    { id: `EXP-${nodeId}-3`, label: `Vehicle KA-09-MA-${Math.floor(1000 + Math.random() * 9000)}`, type: 'vehicle', category: 'ANPR Interceptor' },
  ];

  const expansionLinks = expansionNodes.map(n => ({
    source: nodeId,
    target: n.id,
    label: 'Linked Evidence Transfer',
  }));

  recordAuditTrail(currentOfficerUser.name, currentOfficerUser.rank, `Expanded Knowledge Graph Connections for Entity ID: ${nodeId}`);

  res.json({
    sourceNodeId: nodeId,
    newNodes: expansionNodes,
    newLinks: expansionLinks,
  });
});

// Evidence Links
app.get('/api/investigation/evidence-links', (req: Request, res: Response) => {
  const { firNumber } = req.query;

  const evidence = [
    { id: 'EV-101', type: 'CDR_LOGS', title: 'Call Detail Record Intercept', details: '14 suspect calls to Jamtara fake customer support node in 48 hours', status: 'VERIFIED' },
    { id: 'EV-102', type: 'BANK_ACCOUNT', title: 'Mule Account Freeze Notice', details: 'CrPC Section 102 notice served to Canara Bank Koramangala branch', status: 'ACTIONED' },
    { id: 'EV-103', type: 'ANPR_CAMERA', title: 'Nippani Border Camera Hit', details: 'Black SUV KA-09-MA-7711 captured at 03:14 AM on NH-48 toll gate', status: 'CRITICAL' },
  ];

  res.json({ firNumber: firNumber || 'FIR-2026-BLR-0482', evidence });
});

// ==========================================
// 6. PDF & BRIEFING REPORT APIS
// ==========================================

// Generate Briefing Printable Output
app.post('/api/pdf/generate-briefing', (req: Request, res: Response) => {
  const { title, content, userRole, jurisdiction } = req.body;

  const pdfPayload = {
    documentHeader: 'KARNATAKA STATE POLICE | STATE CRIME RECORDS BUREAU (SCRB)',
    officialDocumentType: 'EXECUTIVE INTELLIGENCE BRIEFING',
    title: title || 'Daily Executive AI Intelligence Briefing',
    dateGenerated: new Date().toISOString().replace('T', ' ').substring(0, 19),
    generatedBy: `${currentOfficerUser.name} (${userRole || currentOfficerUser.rank})`,
    jurisdiction: jurisdiction || currentOfficerUser.jurisdiction,
    classificationLevel: 'CONFIDENTIAL // KSP INTERNAL USE ONLY',
    content: content || 'Intelligence briefing text body.',
  };

  recordAuditTrail(currentOfficerUser.name, currentOfficerUser.rank, 'Exported Executive Briefing PDF document');

  res.json({
    success: true,
    documentId: `DOC-BRIEF-${Date.now()}`,
    pdfPayload,
  });
});

// Generate FIR Charge Sheet PDF
app.post('/api/pdf/generate-fir-charge-sheet', (req: Request, res: Response) => {
  const { firNumber } = req.body;
  const fir = firsDatabase.find(f => f.firNumber === firNumber) || firsDatabase[0];

  const chargeSheetPayload = {
    statePoliceDepartment: 'Karnataka State Police Department',
    courtName: 'Jurisdictional Magistrate Court',
    firNumber: fir.firNumber,
    crimeNo: '104430006202600001',
    district: fir.district,
    policeStation: fir.stationName,
    sectionsIPC: fir.sectionsIPC,
    investigatingOfficer: fir.investigatingOfficer,
    summaryOfOffense: fir.summary,
    suspectsAccused: fir.suspects,
    dateOfFiling: new Date().toLocaleDateString('en-IN'),
    certifiedBy: currentOfficerUser.name,
  };

  recordAuditTrail(currentOfficerUser.name, currentOfficerUser.rank, `Generated Official Charge Sheet PDF for FIR: ${fir.firNumber}`);

  res.json({
    success: true,
    documentId: `CS-${fir.firNumber}-${Date.now()}`,
    chargeSheetPayload,
  });
});

// ==========================================
// 7. AUDIT TRAIL APIS
// ==========================================

// Audit Logs
app.get('/api/audit-logs', (req: Request, res: Response) => {
  const { status, search } = req.query;
  let result = [...auditLogsDatabase];

  if (status && status !== 'ALL') {
    result = result.filter(l => l.status === status);
  }

  if (search) {
    const q = String(search).toLowerCase();
    result = result.filter(l =>
      l.userName.toLowerCase().includes(q) ||
      l.action.toLowerCase().includes(q) ||
      l.userRole.toLowerCase().includes(q)
    );
  }

  res.json(result);
});

// Export Audit Logs
app.get('/api/audit-logs/export', (req: Request, res: Response) => {
  recordAuditTrail(currentOfficerUser.name, currentOfficerUser.rank, 'Exported System Audit Trail Logs');

  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', 'attachment; filename=ksp_audit_logs.json');
  res.send(JSON.stringify(auditLogsDatabase, null, 2));
});

// ==========================================
// 8. NOTIFICATION & EARLY WARNING APIS
// ==========================================

// Get Early Warnings
app.get('/api/notifications/early-warnings', (req: Request, res: Response) => {
  res.json(earlyWarningsDatabase);
});

// Backwards-compatible alias
app.get('/api/early-warnings', (req: Request, res: Response) => {
  res.json(earlyWarningsDatabase);
});

// Acknowledge Early Warning Alert
app.post('/api/notifications/acknowledge/:id', (req: Request, res: Response) => {
  const alert = earlyWarningsDatabase.find(a => a.id === req.params.id);
  if (alert) {
    alert.isRead = true;
    recordAuditTrail(currentOfficerUser.name, currentOfficerUser.rank, `Acknowledged Early Warning Alert ID: ${req.params.id}`);
  }
  res.json({ success: true, alert });
});

// Backwards-compatible alias
app.post('/api/early-warnings/read/:id', (req: Request, res: Response) => {
  const alert = earlyWarningsDatabase.find(a => a.id === req.params.id);
  if (alert) alert.isRead = true;
  res.json({ success: true });
});

// Get Unread Alerts Count
app.get('/api/notifications/unread-count', (req: Request, res: Response) => {
  const unread = earlyWarningsDatabase.filter(a => !a.isRead).length;
  res.json({ unreadCount: unread });
});

// ==========================================
// 9. AI COPILOT & BRIEFING ENDPOINTS
// ==========================================

// Multi-Agent Workflow LangGraph Copilot Endpoint
const handleCopilotRequest = async (req: Request, res: Response) => {
  const { message, sessionId = 'default-session', language = 'en', userRole = 'Inspector', jurisdiction = 'Bengaluru City' } = req.body;

  recordAuditTrail(
    currentOfficerUser.name,
    userRole as Role,
    `Multi-Agent Copilot Query: "${(message || '').substring(0, 60)}..."`
  );

  try {
    const workflowState = await langGraphOrchestratorInstance.executeWorkflow(
      message || 'Provide active KSP crime intelligence summary',
      sessionId,
      firsDatabase,
      INITIAL_KNOWLEDGE_GRAPH,
      userRole as Role,
      jurisdiction,
      language
    );

    res.json({
      text: workflowState.finalResponseText,
      sqlQuery: workflowState.sqlResult?.sqlQuery,
      intent: workflowState.intent,
      investigationResult: workflowState.investigationResult,
      graphResult: workflowState.graphResult,
      recommendations: workflowState.recommendations,
      generatedReport: workflowState.generatedReport,
      confidenceScore: workflowState.confidenceScore,
      sources: workflowState.sources,
      suggestedFollowUps: workflowState.suggestedFollowUps,
    });
  } catch (error: any) {
    console.error('Multi-Agent Copilot Error:', error);
    res.status(500).json({ error: 'Multi-Agent AI execution failed', details: error.message });
  }
};

app.post('/api/copilot', handleCopilotRequest);
app.post('/api/ai/copilot', handleCopilotRequest);

// 9.2 RAG Semantic Retrieval Endpoint
app.post('/api/ai/rag/query', (req: Request, res: Response) => {
  const { query, topK = 4 } = req.body;
  const ragEngine = new RAGEngine(firsDatabase);
  const ragResult = ragEngine.retrieveContext(query || '', topK);
  res.json(ragResult);
});

// 9.3 SQL Agent Endpoint
app.post('/api/ai/sql/generate', async (req: Request, res: Response) => {
  const { query, jurisdiction = 'Bengaluru City' } = req.body;
  const sqlResult = await sqlAgentInstance.generateSQL(query || '', jurisdiction);
  res.json(sqlResult);
});

// 9.4 Investigation Agent Endpoint
app.post('/api/ai/investigate', async (req: Request, res: Response) => {
  const { firNumber, additionalLogs = [] } = req.body;
  const fir = firsDatabase.find(f => f.firNumber === firNumber) || firsDatabase[0];
  const analysis = await investigationAgentInstance.analyzeCaseFile(fir, additionalLogs);
  res.json(analysis);
});

// 9.5 Knowledge Graph Discovery Agent Endpoint
app.post('/api/ai/knowledge-graph/discover', async (req: Request, res: Response) => {
  const { entityId = 'SUSP-01' } = req.body;
  const graphDiscovery = await knowledgeGraphAgentInstance.discoverEntityConnections(entityId, INITIAL_KNOWLEDGE_GRAPH);
  res.json(graphDiscovery);
});

// 9.6 Report Generator Agent Endpoint
app.post('/api/ai/reports/generate', async (req: Request, res: Response) => {
  const { reportType = 'BRIEFING', firNumber, language = 'en', jurisdiction = 'Bengaluru City', userRole = 'SP' } = req.body;

  if (reportType === 'CHARGESHEET' && firNumber) {
    const fir = firsDatabase.find(f => f.firNumber === firNumber) || firsDatabase[0];
    const report = await reportGeneratorInstance.generateChargeSheet(fir, currentOfficerUser.name);
    return res.json(report);
  }

  const report = await reportGeneratorInstance.generateExecutiveBriefing(
    firsDatabase,
    language as 'en' | 'kn',
    jurisdiction,
    userRole
  );
  res.json(report);
});

// 9.7 Recommendation Engine Endpoint
app.post('/api/ai/recommendations', async (req: Request, res: Response) => {
  const { firNumber } = req.body;
  const fir = firsDatabase.find(f => f.firNumber === firNumber) || firsDatabase[0];
  const recommendations = await recommendationEngineInstance.getRecommendationsForCase(fir);
  res.json({ firNumber: fir.firNumber, recommendations });
});

// 9.8 Early Warning Alert Generator Endpoint
app.get('/api/ai/alerts/generate', async (req: Request, res: Response) => {
  const alerts = await alertGeneratorInstance.generateEarlyWarnings(firsDatabase);
  res.json({ count: alerts.length, alerts });
});

// 9.9 Conversation Memory Endpoints
app.get('/api/ai/memory/history', (req: Request, res: Response) => {
  const { sessionId = 'default-session' } = req.query;
  const session = globalMemoryStore.getOrCreateSession(String(sessionId));
  res.json(session);
});

app.delete('/api/ai/memory/clear', (req: Request, res: Response) => {
  const { sessionId = 'default-session' } = req.body;
  const success = globalMemoryStore.clearSession(String(sessionId));
  res.json({ success, sessionId });
});

// Daily AI Intelligence Briefing Generator Endpoint
app.post('/api/briefing/generate', async (req: Request, res: Response) => {
  const { language = 'en', userRole = 'SP', district = 'Statewide' } = req.body;

  const ai = getGeminiClient();
  const isKannada = language === 'kn';

  if (!ai) {
    const briefingText = isKannada
      ? `ಕರ್ನಾಟಕ ರಾಜ್ಯ ಪೊಲೀಸ್ ದೈನಂದಿನ ಎಐ ಬುಲೆಟಿನ್ (${new Date().toLocaleDateString('kn-IN')}):\n\n1. ಹೆಚ್ಚಿನ ಎಚ್ಚರಿಕೆ ವಲಯಗಳು: ಬೆಂಗಳೂರು ನಗರ (ಸೈಬರ್ ಎಪಿ ಕೆ ದಂಧೆ) ಹಾಗೂ ಮೈಸೂರು (ಬಂಗಾರ ದರೋಡೆ ಸಂಡಿಕೇಟ್).\n2. ಮುಖ್ಯ ಕ್ರಮಗಳು: ಎನ್ ಎಚ್ 48 ಬೆಳಗಾವಿ ಗಡಿ ಪೋಸ್ಟ್ ನಲ್ಲಿ ತಪಾಸಣೆ ತೀವ್ರಗೊಳಿಸಿ. ಇಮ್ರಾನ್ ಶೇಕ್ ನ ಬ್ಯಾಂಕ್ ಖಾತೆಗಳನ್ನು ಫ್ರೀಜ್ ಮಾಡಲು ಸಿಆರ್ಪಿಸಿ 102 ಅಡಿಯಲ್ಲಿ ನೋಟಿಸ್ ನೀಡಿ.\n3. ಮುನ್ಸೂಚನೆ: ಕರಾವಳಿ ಭಾಗದಲ್ಲಿ ಸಿಂಥೆಟಿಕ್ ಡ್ರಗ್ಸ್ ಸಾಗಣೆ ಹೆಚ್ಚಾಗುವ ಸಾಧ್ಯತೆ.`
      : `KARNATAKA STATE POLICE DAILY INTELLIGENCE BRIEFING (${new Date().toLocaleDateString('en-IN')}):\n\n1. HIGH ALERT DISTRICTS: Bengaluru City (Cyber Malware Wave) & Mysuru City (Armed Gold Heist Syndicate).\n2. TOP TACTICAL PRIORITY: Activate ANPR interceptor units on NH-48 Belagavi border for vehicle KA-09-MA-7711. Freeze 12 mule bank accounts linked to FIR-2026-BLR-0482.\n3. PREDICTIVE FORECAST: 18% spike in coastal drug trafficking expected over the weekend. Increase checkpost shifts at Talapady & Majali.`;

    return res.json({
      title: isKannada ? 'ದೈನಂದಿನ ಎಐ ಪೊಲೀಸ್ ಬುಲೆಟಿನ್' : 'Daily Executive AI Intelligence Briefing',
      content: briefingText,
      highRiskDistricts: ['Bengaluru City', 'Mysuru City', 'Belagavi'],
      timestamp: new Date().toISOString(),
    });
  }

  try {
    const prompt = `Generate a concise 3-point Daily Police Intelligence Briefing for Karnataka State Police (${district}) for a ${userRole}. Language: ${isKannada ? 'Kannada' : 'English'}. Base it on current FIRs: ${JSON.stringify(firsDatabase)}.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    res.json({
      title: isKannada ? 'ದೈನಂದಿನ ಎಐ ಪೊಲೀಸ್ ಬುಲೆಟಿನ್' : 'Daily Executive AI Intelligence Briefing',
      content: response.text || 'Briefing generated.',
      highRiskDistricts: ['Bengaluru City', 'Mysuru City', 'Belagavi'],
      timestamp: new Date().toISOString(),
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to generate briefing', details: err.message });
  }
});

// ==========================================
// 10. ML ENGINE INFERENCE & PIPELINE ENDPOINTS
// ==========================================

// 10.1 Get ML Pipeline Status & Metrics
app.get('/api/ml/pipeline/status', (req: Request, res: Response) => {
  const status = mlPipelineInstance.getStatus();
  res.json(status);
});

// 10.2 Trigger ML Retraining Pipeline
app.post('/api/ml/pipeline/train', (req: Request, res: Response) => {
  const { datasetSize = 1250 } = req.body;
  const newStatus = mlPipelineInstance.trainAllModels(Number(datasetSize));
  res.json({ message: 'ML Models retrained & persisted successfully.', status: newStatus });
});

// 10.3 Crime Prediction Inference Endpoint
app.post('/api/ml/predict/crime', (req: Request, res: Response) => {
  const input = req.body;
  const prediction = crimePredictionModuleInstance.predictCrime({
    district: input.district || 'Bengaluru City',
    stationName: input.stationName || 'Koramangala Police Station',
    timeOfDay: input.timeOfDay || 'NIGHT',
    locationType: input.locationType || 'CYBER_ONLINE',
    lossAmountInr: input.lossAmountInr !== undefined ? Number(input.lossAmountInr) : 420000,
    suspectsInvolvedCount: input.suspectsInvolvedCount !== undefined ? Number(input.suspectsInvolvedCount) : 3,
    weaponsReported: Boolean(input.weaponsReported),
    digitalFootprintPresent: input.digitalFootprintPresent !== undefined ? Boolean(input.digitalFootprintPresent) : true,
  });
  res.json(prediction);
});

// 10.4 Hotspot Prediction Inference Endpoint
app.get('/api/ml/predict/hotspots', (req: Request, res: Response) => {
  const { district = 'Bengaluru City' } = req.query;
  const hotspots = hotspotPredictionModuleInstance.predictHotspots(String(district));
  res.json(hotspots);
});

app.post('/api/ml/predict/hotspots', (req: Request, res: Response) => {
  const { district = 'Bengaluru City' } = req.body;
  const hotspots = hotspotPredictionModuleInstance.predictHotspots(String(district));
  res.json(hotspots);
});

// 10.5 Repeat Offender Recidivism Risk Endpoint
app.post('/api/ml/predict/recidivism', (req: Request, res: Response) => {
  const input = req.body;
  const result = repeatOffenderModuleInstance.predictRecidivism({
    suspectId: input.suspectId || 'SUS-4012',
    suspectName: input.suspectName || 'Imran "Cyber King" Shaikh',
    alias: input.alias || 'Cyber King',
    age: input.age !== undefined ? Number(input.age) : 34,
    priorConvictionsCount: input.priorConvictionsCount !== undefined ? Number(input.priorConvictionsCount) : 4,
    monthsSinceLastConviction: input.monthsSinceLastConviction !== undefined ? Number(input.monthsSinceLastConviction) : 6,
    hasActiveWarrant: input.hasActiveWarrant !== undefined ? Boolean(input.hasActiveWarrant) : true,
    onBailFlag: input.onBailFlag !== undefined ? Boolean(input.onBailFlag) : true,
    gangAffiliationWeight: input.gangAffiliationWeight !== undefined ? Number(input.gangAffiliationWeight) : 0.85,
    knownModusOperandi: input.knownModusOperandi || 'APK Phishing & Mule Account Laundering',
  });
  res.json(result);
});

// 10.6 Behavior Analysis & Modus Operandi Matching Endpoint
app.post('/api/ml/analyze/behavior', (req: Request, res: Response) => {
  const input = req.body;
  const moResults = behaviorAnalysisModuleInstance.analyzeBehavior({
    entryMethod: input.entryMethod || 'MALWARE_APK',
    targetDemographic: input.targetDemographic || 'SENIOR_CITIZEN',
    primaryCommunicationChannel: input.primaryCommunicationChannel || 'WHATSAPP',
    timePattern: input.timePattern || 'PEAK_BANK_HOURS',
    weaponUsedFlag: Boolean(input.weaponUsedFlag),
    moneyLaunderingRoute: input.moneyLaunderingRoute || 'MULE_BANK_ACCOUNT',
  });
  res.json({ count: moResults.length, matches: moResults });
});

// 10.7 Time-Series Trend Forecasting Endpoint
app.get('/api/ml/forecast/trends', (req: Request, res: Response) => {
  const { district = 'Bengaluru City', category = 'Cybercrime' } = req.query;
  const forecast = trendForecastingModuleInstance.forecastTrends(String(district), String(category));
  res.json(forecast);
});

app.post('/api/ml/forecast/trends', (req: Request, res: Response) => {
  const { district = 'Bengaluru City', category = 'Cybercrime' } = req.body;
  const forecast = trendForecastingModuleInstance.forecastTrends(String(district), String(category));
  res.json(forecast);
});

// 10.8 Explainable AI (SHAP & LIME) Endpoint
app.post('/api/ml/explain', (req: Request, res: Response) => {
  const { modelName = 'XGBoost Recidivism Risk', features = {} } = req.body;
  const explanation = explainableAIModuleInstance.explainPrediction(
    modelName,
    Object.keys(features).length > 0
      ? features
      : {
          priorConvictions: 4,
          onBail: true,
          syndicateTieWeight: 0.85,
          monthsDormant: 6,
        }
  );
  res.json(explanation);
});

// Health check
app.get('/api/health', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    service: 'Karnataka State Police Sentinel AI Backend',
    timestamp: new Date().toISOString(),
    version: '2.5.0-PROD',
  });
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[KSP SENTINEL BACKEND] Server operational on http://0.0.0.0:${PORT}`);
  });
}

startServer();
