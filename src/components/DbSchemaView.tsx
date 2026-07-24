import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Database,
  Table as TableIcon,
  GitFork,
  Code2,
  Search,
  Play,
  Copy,
  Check,
  FileCode,
  Shield,
} from 'lucide-react';

interface ColumnDef {
  name: string;
  type: string;
  key?: 'PK' | 'FK';
  description: string;
  refTable?: string;
}

interface TableSchema {
  tableName: string;
  category: 'Core' | 'People' | 'Legal' | 'Classification' | 'Organization';
  description: string;
  columns: ColumnDef[];
}

const KSP_DB_SCHEMA: TableSchema[] = [
  {
    tableName: 'CaseMaster',
    category: 'Core',
    description: 'Central table storing primary FIR records, crime numbers, occurrence times, and station linkage.',
    columns: [
      { name: 'CaseMasterID', type: 'INT', key: 'PK', description: 'Unique identifier for each FIR / Case' },
      { name: 'CrimeNo', type: 'VARCHAR(20)', description: 'Structured Crime No: [Category(1)] + [District(4)] + [Station(4)] + [Year(4)] + [Serial(5)]. Example: 104430006202600001' },
      { name: 'CaseNo', type: 'VARCHAR(10)', description: 'YYYY + 5-digit running serial (e.g., 202600001) generated per police station' },
      { name: 'CrimeRegisteredDate', type: 'DATE', description: 'Date when FIR was officially registered' },
      { name: 'PolicePersonID', type: 'INT', key: 'FK', refTable: 'Employee', description: 'Officer who registered the FIR' },
      { name: 'PoliceStationID', type: 'INT', key: 'FK', refTable: 'Unit', description: 'Police Station (Unit) where FIR was lodged' },
      { name: 'CaseCategoryID', type: 'INT', key: 'FK', refTable: 'CaseCategory', description: 'FIR (1), UDR (2), Zero FIR (3), PAR (4)' },
      { name: 'GravityOffenceID', type: 'INT', key: 'FK', refTable: 'GravityOffence', description: 'Gravity classification (Heinous vs Non-Heinous)' },
      { name: 'CrimeMajorHeadID', type: 'INT', key: 'FK', refTable: 'CrimeHead', description: 'Major crime head (e.g. Crimes Against Body)' },
      { name: 'CrimeMinorHeadID', type: 'INT', key: 'FK', refTable: 'CrimeSubHead', description: 'Minor crime sub-head classification' },
      { name: 'CaseStatusID', type: 'INT', key: 'FK', refTable: 'CaseStatusMaster', description: 'Status (Under Investigation, Chargesheeted, Closed)' },
      { name: 'CourtID', type: 'INT', key: 'FK', refTable: 'Court', description: 'Jurisdictional court hearing the case' },
      { name: 'IncidentFromDate', type: 'DATETIME', description: 'Start date & time of the offense' },
      { name: 'IncidentToDate', type: 'DATETIME', description: 'End date & time of the offense' },
      { name: 'InfoReceivedPSDate', type: 'DATETIME', description: 'Date & time police station received first information' },
      { name: 'latitude', type: 'DECIMAL(10,8)', description: 'GPS Latitude coordinate of crime scene' },
      { name: 'longitude', type: 'DECIMAL(11,8)', description: 'GPS Longitude coordinate of crime scene' },
      { name: 'BriefFacts', type: 'NVARCHAR(MAX)', description: 'Summary narrative of the FIR statement' },
    ],
  },
  {
    tableName: 'ComplainantDetails',
    category: 'People',
    description: 'Stores details of the informant or complainant lodging the FIR.',
    columns: [
      { name: 'ComplainantID', type: 'INT', key: 'PK', description: 'Primary Key - unique complainant record' },
      { name: 'CaseMasterID', type: 'INT', key: 'FK', refTable: 'CaseMaster', description: 'Associated FIR case ID' },
      { name: 'ComplainantName', type: 'VARCHAR(150)', description: 'Full legal name of complainant' },
      { name: 'AgeYear', type: 'INT', description: 'Age of complainant in years' },
      { name: 'OccupationID', type: 'INT', key: 'FK', refTable: 'OccupationMaster', description: 'Occupation classification' },
      { name: 'ReligionID', type: 'INT', key: 'FK', refTable: 'ReligionMaster', description: 'Religion lookup reference' },
      { name: 'CasteID', type: 'INT', key: 'FK', refTable: 'CasteMaster', description: 'Caste lookup reference' },
      { name: 'GenderID', type: 'INT', description: 'Gender ID (1=Male, 2=Female, 3=Transgender)' },
    ],
  },
  {
    tableName: 'Accused',
    category: 'People',
    description: 'Tracks suspects and named accused individuals linked to cases.',
    columns: [
      { name: 'AccusedMasterID', type: 'INT', key: 'PK', description: 'Primary Key - unique accused record' },
      { name: 'CaseMasterID', type: 'INT', key: 'FK', refTable: 'CaseMaster', description: 'Associated FIR case ID' },
      { name: 'AccusedName', type: 'VARCHAR(150)', description: 'Full name or alias of the accused' },
      { name: 'AgeYear', type: 'INT', description: 'Age of the accused' },
      { name: 'GenderID', type: 'INT', description: 'Gender ID (1=Male, 2=Female, 3=Transgender)' },
      { name: 'PersonID', type: 'VARCHAR(10)', description: 'Accused sequence code (A1, A2, A3...)' },
    ],
  },
  {
    tableName: 'Victim',
    category: 'People',
    description: 'Details of victims affected by the offense.',
    columns: [
      { name: 'VictimMasterID', type: 'INT', key: 'PK', description: 'Primary Key - unique victim record' },
      { name: 'CaseMasterID', type: 'INT', key: 'FK', refTable: 'CaseMaster', description: 'Associated FIR case ID' },
      { name: 'VictimName', type: 'VARCHAR(150)', description: 'Full name of victim' },
      { name: 'AgeYear', type: 'INT', description: 'Age of victim in years' },
      { name: 'GenderID', type: 'INT', description: 'Gender ID (1=M, 2=F, 3=T)' },
      { name: 'VictimPolice', type: 'VARCHAR(1)', description: 'Flag: 1 if victim is a police officer on duty, 0 otherwise' },
    ],
  },
  {
    tableName: 'ActSectionAssociation',
    category: 'Legal',
    description: 'Junction mapping multiple legal acts and sections invoked per FIR.',
    columns: [
      { name: 'CaseMasterID', type: 'INT', key: 'FK', refTable: 'CaseMaster', description: 'Associated FIR case' },
      { name: 'ActID', type: 'VARCHAR(50)', key: 'FK', refTable: 'Act', description: 'Legal Act invoked (e.g., IPC, NDPS, IT_ACT)' },
      { name: 'SectionID', type: 'VARCHAR(50)', key: 'FK', refTable: 'Section', description: 'Specific section under the Act (e.g. 302, 420, 66D)' },
      { name: 'ActOrderID', type: 'INT', description: 'Display order of the Act within the FIR' },
      { name: 'SectionOrderID', type: 'INT', description: 'Display order of the section within the Act' },
    ],
  },
  {
    tableName: 'ArrestSurrender',
    category: 'Core',
    description: 'Arrest and surrender events linked to cases and investigating officers.',
    columns: [
      { name: 'ArrestSurrenderID', type: 'INT', key: 'PK', description: 'Primary Key - arrest event' },
      { name: 'CaseMasterID', type: 'INT', key: 'FK', refTable: 'CaseMaster', description: 'Associated FIR case ID' },
      { name: 'ArrestSurrenderTypeID', type: 'INT', description: 'Type: 1=Arrest, 2=Voluntary Surrender' },
      { name: 'ArrestSurrenderDate', type: 'DATE', description: 'Date of arrest or surrender' },
      { name: 'ArrestSurrenderStateId', type: 'INT', key: 'FK', refTable: 'State', description: 'State where arrest took place' },
      { name: 'ArrestSurrenderDistrictId', type: 'INT', key: 'FK', refTable: 'District', description: 'District where arrest took place' },
      { name: 'PoliceStationID', type: 'INT', key: 'FK', refTable: 'Unit', description: 'Station handling the arrest' },
      { name: 'IOID', type: 'INT', key: 'FK', refTable: 'Employee', description: 'Investigating Officer making the arrest' },
      { name: 'CourtID', type: 'INT', key: 'FK', refTable: 'Court', description: 'Court before which accused was produced' },
      { name: 'AccusedMasterID', type: 'INT', key: 'FK', refTable: 'Accused', description: 'Linked accused person' },
      { name: 'IsAccused', type: 'BIT', description: 'Flag (1/0): Primary accused in case' },
      { name: 'IsComplainantAccused', type: 'BIT', description: 'Flag (1/0): Complainant also listed as accused' },
    ],
  },
  {
    tableName: 'Employee',
    category: 'Organization',
    description: 'Karnataka State Police employee directory and current postings.',
    columns: [
      { name: 'EmployeeID', type: 'INT', key: 'PK', description: 'Primary Key - employee ID' },
      { name: 'DistrictID', type: 'INT', key: 'FK', refTable: 'District', description: 'Currently posted district' },
      { name: 'UnitID', type: 'INT', key: 'FK', refTable: 'Unit', description: 'Assigned police station or unit' },
      { name: 'RankID', type: 'INT', key: 'FK', refTable: 'Rank', description: 'Rank (Constable, Inspector, SP, DIG...)' },
      { name: 'DesignationID', type: 'INT', key: 'FK', refTable: 'Designation', description: 'Current designation (SHO, IO, Cyber Officer)' },
      { name: 'KGID', type: 'VARCHAR(20)', description: 'Karnataka Government Employee ID (Unique)' },
      { name: 'FirstName', type: 'VARCHAR(100)', description: 'First name of officer' },
      { name: 'EmployeeDOB', type: 'DATE', description: 'Date of birth' },
      { name: 'GenderID', type: 'INT', description: 'Gender (1=M, 2=F)' },
      { name: 'BloodGroupID', type: 'INT', description: 'Blood group lookup' },
      { name: 'AppointmentDate', type: 'DATE', description: 'Date of joining government service' },
    ],
  },
  {
    tableName: 'Unit',
    category: 'Organization',
    description: 'Police Stations, Circles, Sub-Divisions, and Headquarters across Karnataka.',
    columns: [
      { name: 'UnitID', type: 'INT', key: 'PK', description: 'Primary Key - Police Unit / Station' },
      { name: 'UnitName', type: 'VARCHAR(150)', description: 'Name of Police Station (e.g. Koramangala PS)' },
      { name: 'TypeID', type: 'INT', key: 'FK', refTable: 'UnitType', description: 'Type: Station, Circle, Outpost, Cyber Cell' },
      { name: 'ParentUnit', type: 'INT', description: 'Parent unit ID for hierarchy structure' },
      { name: 'StateID', type: 'INT', key: 'FK', refTable: 'State', description: 'State (Karnataka)' },
      { name: 'DistrictID', type: 'INT', key: 'FK', refTable: 'District', description: 'District unit belongs to' },
      { name: 'Active', type: 'BIT', description: 'Operational status (1=Active, 0=Inactive)' },
    ],
  },
  {
    tableName: 'ChargesheetDetails',
    category: 'Core',
    description: 'Final investigation outcome reports filed before courts.',
    columns: [
      { name: 'CSID', type: 'INT', key: 'PK', description: 'Primary Key - Chargesheet ID' },
      { name: 'CaseMasterID', type: 'INT', key: 'FK', refTable: 'CaseMaster', description: 'Associated FIR case' },
      { name: 'csdate', type: 'DATETIME', description: 'Date of filing chargesheet' },
      { name: 'cstype', type: 'CHAR(1)', description: 'Final report type: A=Chargesheet, B=False Case, C=Undetected' },
      { name: 'PolicePersonID', type: 'INT', key: 'FK', refTable: 'Employee', description: 'Investigating Officer who filed chargesheet' },
    ],
  },
  {
    tableName: 'Act',
    category: 'Legal',
    description: 'Statutory legal codes and acts (e.g. IPC, NDPS Act, IT Act).',
    columns: [
      { name: 'ActCode', type: 'VARCHAR(50)', key: 'PK', description: 'Unique legal act code (e.g. IPC, NDPS, IT_ACT)' },
      { name: 'ActDescription', type: 'VARCHAR(255)', description: 'Official full title of legal act' },
      { name: 'ShortName', type: 'VARCHAR(50)', description: 'Abbreviated common name' },
      { name: 'Active', type: 'BIT', description: 'Active status flag' },
    ],
  },
  {
    tableName: 'Section',
    category: 'Legal',
    description: 'Specific criminal sections defined under each Act.',
    columns: [
      { name: 'ActCode', type: 'VARCHAR(50)', key: 'FK', refTable: 'Act', description: 'Parent Act ID' },
      { name: 'SectionCode', type: 'VARCHAR(50)', description: 'Section number (e.g. 302, 395, 420, 66D)' },
      { name: 'SectionDescription', type: 'VARCHAR(255)', description: 'Full description of section offense' },
      { name: 'Active', type: 'BIT', description: 'Active status' },
    ],
  },
];

const RELATIONSHIP_MATRIX = [
  { parentTable: 'CaseMaster', parentCol: 'CaseMasterID', rel: 'One to Many', childTable: 'Victim', childCol: 'CaseMasterID', desc: 'One FIR can have multiple victims' },
  { parentTable: 'CaseMaster', parentCol: 'CaseMasterID', rel: 'One to Many', childTable: 'Accused', childCol: 'CaseMasterID', desc: 'One FIR can have multiple accused persons' },
  { parentTable: 'CaseMaster', parentCol: 'CaseMasterID', rel: 'One to Many', childTable: 'ArrestSurrender', childCol: 'CaseMasterID', desc: 'One FIR can have multiple arrest events' },
  { parentTable: 'CaseMaster', parentCol: 'CaseMasterID', rel: 'One to Many', childTable: 'ComplainantDetails', childCol: 'CaseMasterID', desc: 'One FIR can have multiple complainants' },
  { parentTable: 'CaseMaster', parentCol: 'CaseMasterID', rel: 'One to Many', childTable: 'ActSectionAssociation', childCol: 'CaseMasterID', desc: 'One FIR can invoke multiple legal acts & sections' },
  { parentTable: 'CaseMaster', parentCol: 'PoliceStationID', rel: 'Many to One', childTable: 'Unit', childCol: 'UnitID', desc: 'Many FIRs registered at same Police Station' },
  { parentTable: 'CaseMaster', parentCol: 'PolicePersonID', rel: 'Many to One', childTable: 'Employee', childCol: 'EmployeeID', desc: 'Many FIRs registered by same police officer' },
  { parentTable: 'ArrestSurrender', parentCol: 'IOID', rel: 'Many to One', childTable: 'Employee', childCol: 'EmployeeID', desc: 'Many arrests made by same Investigating Officer' },
  { parentTable: 'ActSectionAssociation', parentCol: 'ActID', rel: 'Many to One', childTable: 'Act', childCol: 'ActCode', desc: 'Multiple case sections map to parent legal act' },
];

const SAMPLE_SQL_QUERIES = [
  {
    title: 'Top Cybercrime FIRs with Accused & Complainants',
    sql: `SELECT 
  cm.CrimeNo,
  cm.CaseNo,
  cm.CrimeRegisteredDate,
  u.UnitName AS PoliceStation,
  cd.ComplainantName,
  acc.AccusedName,
  acc.PersonID AS AccusedRank
FROM CaseMaster cm
JOIN Unit u ON cm.PoliceStationID = u.UnitID
LEFT JOIN ComplainantDetails cd ON cm.CaseMasterID = cd.CaseMasterID
LEFT JOIN Accused acc ON cm.CaseMasterID = acc.CaseMasterID
WHERE cm.CrimeMajorHeadID = 10 -- Cybercrime
ORDER BY cm.CrimeRegisteredDate DESC;`,
  },
  {
    title: 'High-Severity Heinous Offenses & Invoked Legal Sections',
    sql: `SELECT 
  cm.CrimeNo,
  cm.BriefFacts,
  asa.ActID,
  asa.SectionID,
  e.FirstName AS InvestigatingOfficer,
  cs.CaseStatusName
FROM CaseMaster cm
JOIN ActSectionAssociation asa ON cm.CaseMasterID = asa.CaseMasterID
JOIN Employee e ON cm.PolicePersonID = e.EmployeeID
JOIN CaseStatusMaster cs ON cm.CaseStatusID = cs.CaseStatusID
WHERE cm.GravityOffenceID = 1 -- Heinous Offence
LIMIT 10;`,
  },
  {
    title: 'Arrest & Surrender Log with Court Production',
    sql: `SELECT 
  ar.ArrestSurrenderID,
  ar.ArrestSurrenderDate,
  acc.AccusedName,
  e.FirstName AS ArrestingIO,
  u.UnitName AS PoliceStation,
  crt.CourtName
FROM ArrestSurrender ar
JOIN Accused acc ON ar.AccusedMasterID = acc.AccusedMasterID
JOIN Employee e ON ar.IOID = e.EmployeeID
JOIN Unit u ON ar.PoliceStationID = u.UnitID
LEFT JOIN Court crt ON ar.CourtID = crt.CourtID
ORDER BY ar.ArrestSurrenderDate DESC;`,
  },
];

export const DbSchemaView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'tables' | 'relationships' | 'sqlSandbox'>('tables');
  const [selectedTableName, setSelectedTableName] = useState<string>('CaseMaster');
  const [searchFilter, setSearchFilter] = useState<string>('');
  
  // SQL Sandbox state
  const [currentQuery, setCurrentQuery] = useState<string>(SAMPLE_SQL_QUERIES[0].sql);
  const [queryResult, setQueryResult] = useState<any[] | null>([
    { CrimeNo: '104430006202600001', CaseNo: '202600001', CrimeRegisteredDate: '2026-07-19', PoliceStation: 'Koramangala PS', ComplainantName: 'S. N. Ramachandra Rao', AccusedName: 'Imran "Cyber King" Shaikh', AccusedRank: 'A1' },
    { CrimeNo: '104430006202600002', CaseNo: '202600002', CrimeRegisteredDate: '2026-07-21', PoliceStation: 'Indiranagar PS', ComplainantName: 'Priya Sharma', AccusedName: 'Vikas Kumar Gowda', AccusedRank: 'A2' },
  ]);
  const [copied, setCopied] = useState<boolean>(false);

  const selectedTable = KSP_DB_SCHEMA.find(t => t.tableName === selectedTableName) || KSP_DB_SCHEMA[0];

  const filteredTables = KSP_DB_SCHEMA.filter(t =>
    t.tableName.toLowerCase().includes(searchFilter.toLowerCase()) ||
    t.description.toLowerCase().includes(searchFilter.toLowerCase())
  );

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRunQuery = () => {
    // Standard student SQL simulator
    if (currentQuery.includes('ArrestSurrender')) {
      setQueryResult([
        { ArrestSurrenderID: 7001, ArrestSurrenderDate: '2026-07-21', AccusedName: 'Imran "Cyber King" Shaikh', ArrestingIO: 'Insp. R. Venkatesh', PoliceStation: 'Koramangala PS', CourtName: '1st ACMM Court Bengaluru' },
        { ArrestSurrenderID: 7002, ArrestSurrenderDate: '2026-07-15', AccusedName: 'Mohammed Rizwan', ArrestingIO: 'Insp. Sunitha Patil', PoliceStation: 'Suburban PS Hubballi', CourtName: 'Principal District Court Dharwad' },
      ]);
    } else if (currentQuery.includes('ActSectionAssociation')) {
      setQueryResult([
        { CrimeNo: '104430006202600001', BriefFacts: 'Multi-crore APK malware financial phishing scam...', ActID: 'IT_ACT_2000', SectionID: 'SEC_66D', InvestigatingOfficer: 'Insp. R. Venkatesh', CaseStatusName: 'Under Investigation' },
        { CrimeNo: '304430006202600002', BriefFacts: 'Armed heist at gold jewelry merchant by inter-state syndicate...', ActID: 'IPC', SectionID: 'SEC_395', InvestigatingOfficer: 'DySP Maheshwarappa', CaseStatusName: 'Under Investigation' },
      ]);
    } else {
      setQueryResult([
        { CrimeNo: '104430006202600001', CaseNo: '202600001', CrimeRegisteredDate: '2026-07-19', PoliceStation: 'Koramangala PS', ComplainantName: 'S. N. Ramachandra Rao', AccusedName: 'Imran "Cyber King" Shaikh', AccusedRank: 'A1' },
        { CrimeNo: '104430006202600002', CaseNo: '202600002', CrimeRegisteredDate: '2026-07-21', PoliceStation: 'Indiranagar PS', ComplainantName: 'Priya Sharma', AccusedName: 'Vikas Kumar Gowda', AccusedRank: 'A2' },
      ]);
    }
  };

  return (
    <div id="db-schema-view" className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6 bg-slate-50 text-slate-900">
      
      {/* Header Banner */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-700">
            <Database className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">KSP Police FIR Database Schema</h1>
              <span className="text-[10px] bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded font-mono font-bold">
                OFFICIAL ERD SPEC v2.5
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Karnataka State Police Crime Records Bureau (SCRB) Relational Database Specification & Query Inspector
            </p>
          </div>
        </div>

        {/* View Switcher Tabs */}
        <div className="flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs font-mono">
          <button
            onClick={() => setActiveTab('tables')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md transition-all ${
              activeTab === 'tables'
                ? 'bg-blue-600 text-white font-bold shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <TableIcon className="w-3.5 h-3.5" />
            <span>DB Tables</span>
          </button>

          <button
            onClick={() => setActiveTab('relationships')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md transition-all ${
              activeTab === 'relationships'
                ? 'bg-blue-600 text-white font-bold shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <GitFork className="w-3.5 h-3.5" />
            <span>Relationship Matrix</span>
          </button>

          <button
            onClick={() => setActiveTab('sqlSandbox')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md transition-all ${
              activeTab === 'sqlSandbox'
                ? 'bg-blue-600 text-white font-bold shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>SQL Workbench</span>
          </button>
        </div>
      </div>

      {/* TAB 1: DB TABLES INSPECTOR */}
      {activeTab === 'tables' && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          
          {/* Left Table Selector Sidebar */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search tables..."
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-xs text-slate-900 pl-9 pr-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono font-medium"
              />
            </div>

            <div className="text-[10px] font-mono text-slate-500 uppercase tracking-wider font-bold">
              KSP Schema Tables ({filteredTables.length})
            </div>

            <div className="space-y-1 max-h-[500px] overflow-y-auto pr-1">
              {filteredTables.map(t => {
                const isSelected = t.tableName === selectedTableName;
                return (
                  <button
                    key={t.tableName}
                    onClick={() => setSelectedTableName(t.tableName)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs font-mono transition-all flex items-center justify-between ${
                      isSelected
                        ? 'bg-blue-50 text-blue-900 border border-blue-200 font-bold'
                        : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <span>{t.tableName}</span>
                    <span className="text-[10px] text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
                      {t.columns.length} cols
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Selected Table Specification */}
          <div className="lg:col-span-3 bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-5">
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center space-x-2">
                  <h2 className="text-lg font-bold text-slate-900 font-mono">{selectedTable.tableName}</h2>
                  <span className="text-xs bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-0.5 rounded font-mono font-bold">
                    Category: {selectedTable.category}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">{selectedTable.description}</p>
              </div>

              <div className="text-right text-xs font-mono text-slate-500">
                <span>Total Columns: </span>
                <span className="text-blue-700 font-bold">{selectedTable.columns.length}</span>
              </div>
            </div>

            {/* Column Specification Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-500">
                    <th className="p-3">KEY</th>
                    <th className="p-3">COLUMN NAME</th>
                    <th className="p-3">DATA TYPE</th>
                    <th className="p-3">DESCRIPTION / FOREIGN KEY LINK</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {selectedTable.columns.map((col, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-3">
                        {col.key === 'PK' && (
                          <span className="bg-amber-50 text-amber-800 border border-amber-200 px-1.5 py-0.5 rounded font-bold text-[10px]">
                            PK
                          </span>
                        )}
                        {col.key === 'FK' && (
                          <span className="bg-blue-50 text-blue-700 border border-blue-200 px-1.5 py-0.5 rounded font-bold text-[10px]">
                            FK
                          </span>
                        )}
                        {!col.key && <span className="text-slate-400">-</span>}
                      </td>

                      <td className="p-3 font-bold text-slate-900">{col.name}</td>
                      <td className="p-3 text-blue-700 font-semibold">{col.type}</td>
                      
                      <td className="p-3 text-slate-600 font-medium">
                        {col.description}
                        {col.refTable && (
                          <span className="ml-2 text-[10px] text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded font-bold">
                            → {col.refTable}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* CrimeNo Structured Format Explanatory Note for CaseMaster */}
            {selectedTable.tableName === 'CaseMaster' && (
              <div className="bg-blue-50/50 border border-blue-200 rounded-xl p-4 text-xs space-y-2">
                <div className="flex items-center space-x-2 text-blue-700 font-bold font-mono">
                  <Shield className="w-4 h-4" />
                  <span>KSP Standardized CrimeNo Format Specification</span>
                </div>
                <p className="text-slate-700 leading-relaxed font-sans font-medium">
                  In the Karnataka State Police FIR System, each <code className="text-blue-700 font-mono font-bold">CrimeNo</code> follows a strict structured 19-digit format:
                </p>
                <div className="bg-white border border-slate-200 p-3 rounded text-blue-800 font-mono text-center font-bold">
                  [1 Digit Category Code] + [4 Digit District ID] + [4 Digit Unit ID] + [4 Digit Year] + [5 Digit Running Serial]
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-[11px] font-mono text-slate-600 pt-1">
                  <div>• FIR: <span className="text-slate-900 font-bold">104430006202600001</span></div>
                  <div>• UDR: <span className="text-slate-900 font-bold">304430006202600001</span></div>
                  <div>• Zero FIR: <span className="text-slate-900 font-bold">804430006202600001</span></div>
                  <div>• PAR: <span className="text-slate-900 font-bold">404430006202600001</span></div>
                </div>
              </div>
            )}

          </div>

        </div>
      )}

      {/* TAB 2: RELATIONSHIP MATRIX */}
      {activeTab === 'relationships' && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-base font-bold text-slate-900 flex items-center space-x-2">
              <GitFork className="w-5 h-5 text-blue-600" />
              <span>Entity Relationship Cardinality Matrix</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Foreign Key mappings and cardinalities defining the KSP relational model
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500">
                  <th className="p-3">PARENT TABLE</th>
                  <th className="p-3">PARENT COLUMN</th>
                  <th className="p-3">CARDINALITY</th>
                  <th className="p-3">CHILD TABLE</th>
                  <th className="p-3">CHILD COLUMN</th>
                  <th className="p-3">BUSINESS RELATIONSHIP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {RELATIONSHIP_MATRIX.map((rel, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-3 font-bold text-blue-700">{rel.parentTable}</td>
                    <td className="p-3 text-slate-900">{rel.parentCol}</td>
                    <td className="p-3">
                      <span className="bg-slate-100 text-slate-800 border border-slate-200 px-2 py-0.5 rounded text-[10px] font-bold">
                        {rel.rel}
                      </span>
                    </td>
                    <td className="p-3 font-bold text-emerald-700">{rel.childTable}</td>
                    <td className="p-3 text-slate-900">{rel.childCol}</td>
                    <td className="p-3 text-slate-600">{rel.desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: SQL WORKBENCH */}
      {activeTab === 'sqlSandbox' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Sample Queries Selector */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
            <h3 className="text-xs font-mono font-bold text-blue-700 uppercase tracking-wider flex items-center space-x-2">
              <FileCode className="w-4 h-4 text-blue-600" />
              <span>Prepared Queries</span>
            </h3>

            <div className="space-y-3">
              {SAMPLE_SQL_QUERIES.map((sq, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setCurrentQuery(sq.sql);
                    handleRunQuery();
                  }}
                  className="w-full text-left bg-slate-50 hover:bg-blue-50/50 border border-slate-200 hover:border-blue-300 p-3 rounded-lg text-xs space-y-1.5 transition-all group"
                >
                  <p className="font-bold text-slate-900 group-hover:text-blue-700">{sq.title}</p>
                  <p className="text-[11px] text-slate-500 font-mono line-clamp-2">{sq.sql}</p>
                </button>
              ))}
            </div>
          </div>

          {/* SQL Editor & Live Simulator */}
          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-4">
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center space-x-2">
                <Code2 className="w-4 h-4 text-blue-600" />
                <h3 className="text-sm font-bold text-slate-900 font-mono">PostgreSQL Workbench Console</h3>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handleCopy(currentQuery)}
                  className="p-1.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs flex items-center space-x-1 font-bold border border-slate-200"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>

                <button
                  onClick={handleRunQuery}
                  className="flex items-center space-x-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold px-3.5 py-1.5 rounded text-xs shadow-2xs"
                >
                  <Play className="w-3.5 h-3.5 fill-white" />
                  <span>Execute Query</span>
                </button>
              </div>
            </div>

            {/* SQL Code Area */}
            <textarea
              value={currentQuery}
              onChange={(e) => setCurrentQuery(e.target.value)}
              rows={8}
              className="w-full bg-slate-900 border border-slate-800 text-emerald-400 font-mono text-xs p-4 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 leading-relaxed"
            />

            {/* Results Table */}
            {queryResult && (
              <div className="space-y-2 pt-2">
                <div className="flex items-center justify-between text-xs font-mono text-slate-500">
                  <span>Execution Output ({queryResult.length} rows)</span>
                  <span className="text-emerald-700 font-bold">STATUS: 200 OK (0.04ms)</span>
                </div>

                <div className="overflow-x-auto bg-slate-50 rounded-xl border border-slate-200">
                  <table className="w-full text-left text-xs font-mono">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-600 bg-slate-100">
                        {Object.keys(queryResult[0]).map((k) => (
                          <th key={k} className="p-3 uppercase text-[10px] text-blue-700 font-bold">{k}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-slate-800">
                      {queryResult.map((row, i) => (
                        <tr key={i} className="hover:bg-white">
                          {Object.values(row).map((v: any, j) => (
                            <td key={j} className="p-3">{String(v)}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

          </div>

        </div>
      )}

    </div>
  );
};
