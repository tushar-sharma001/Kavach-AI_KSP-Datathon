/**
 * KSP Sentinel AI - TypeScript Types and Data Structures
 * Karnataka State Police Crime Intelligence & Investigation Copilot
 */

export type Role = 'Constable' | 'Inspector' | 'SP' | 'DIG' | 'Commissioner' | 'Admin';

export type Language = 'en' | 'kn'; // English | Kannada (ಕನ್ನಡ)

export interface User {
  id: string;
  name: string;
  badgeNumber: string;
  role: Role;
  jurisdiction: string; // e.g. "Bengaluru Central Division", "Mysuru City", "Karnataka State HQ"
  rank: string;
  avatarUrl?: string;
}

export interface UserProfile {
  id: string;
  name: string;
  rank: Role;
  kgid: string;
  jurisdiction: string;
  policeStation: string;
  avatar: string;
}

export type CrimeSeverity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';

export type CrimeCategory =
  | 'Organized Crime'
  | 'Cybercrime'
  | 'Narcotics & NDPS'
  | 'Financial Fraud'
  | 'Violent Crime'
  | 'Property Theft'
  | 'Human Trafficking'
  | 'Public Order';

export interface FIRRecord {
  firNumber: string;
  stationName: string;
  district: string;
  category: CrimeCategory;
  sectionsIPC: string[];
  incidentDate: string;
  reportedDate: string;
  location: {
    lat: number;
    lng: number;
    address: string;
  };
  severity: CrimeSeverity;
  status: 'UNDER_INVESTIGATION' | 'CHARGE_SHEET_FILED' | 'CLOSED' | 'UNSOLVED' | 'PENDING_APPROVAL';
  investigatingOfficer: string;
  summary: string;
  summaryKn?: string;
  suspects: SuspectRef[];
  evidenceCount: number;
  tags: string[];
}

export interface SuspectRef {
  id: string;
  name: string;
  alias?: string;
  age: number;
  gender: string;
  repeatOffender: boolean;
  priorConvictions: number;
  riskScore: number; // 0 - 100
  status: 'AT_LARGE' | 'IN_CUSTODY' | 'OUT_ON_BAIL' | 'PERSON_OF_INTEREST';
  photoUrl?: string;
}

export interface CriminalNode {
  id: string;
  label: string;
  type: 'SUSPECT' | 'GANG' | 'VEHICLE' | 'PHONE' | 'BANK_ACCOUNT' | 'LOCATION' | 'FIR';
  riskScore?: number;
  details: Record<string, any>;
}

export interface CriminalLink {
  id: string;
  source: string;
  target: string;
  relationship: 'ASSOCIATE_OF' | 'MEMBER_OF' | 'OWNED_BY' | 'CALLED' | 'TRANSACTED_WITH' | 'LINKED_TO_CRIME' | 'SPOTTED_AT';
  confidence: number; // 0 - 100
  notes?: string;
}

export interface KnowledgeGraphData {
  nodes: CriminalNode[];
  links: CriminalLink[];
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'copilot' | 'system';
  text: string;
  textKn?: string;
  timestamp: string;
  sqlQuery?: string;
  suggestedFollowUps?: string[];
  dataPoints?: any[];
  chartData?: any;
  confidenceScore?: number;
  sources?: string[];
  isVoiceInput?: boolean;
}

export interface EarlyWarningAlert {
  id: string;
  title: string;
  titleKn?: string;
  district: string;
  severity: CrimeSeverity;
  category: CrimeCategory;
  timestamp: string;
  description: string;
  descriptionKn?: string;
  recommendedAction: string;
  assignedRole: Role[];
  isRead: boolean;
}

export interface SHAPFeature {
  featureName: string;
  impactValue: number; // Positive increases risk, negative decreases
  description: string;
}

export interface RepeatOffenderPrediction {
  suspectId: string;
  suspectName: string;
  riskScore: number; // %
  riskCategory: 'VERY_HIGH' | 'HIGH' | 'MODERATE' | 'LOW';
  predictedCrimeType: CrimeCategory;
  shapFeatures: SHAPFeature[];
  behavioralSummary: string;
  recommendedIntervention: string;
}

export interface CrimeForecastPoint {
  date: string;
  historicalCount: number;
  predictedCount: number;
  lowerBound: number;
  upperBound: number;
  category: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  userRole: Role;
  action: string;
  queryDetails?: string;
  ipAddress: string;
  status: 'SUCCESS' | 'FLAGGED' | 'DENIED';
}
