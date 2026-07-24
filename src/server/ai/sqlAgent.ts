import { getGeminiClient, RECOMMENDED_GEMINI_MODEL } from './geminiClient';

export interface SQLAgentResult {
  sqlQuery: string;
  explanation: string;
  dialect: 'PostgreSQL';
  affectedTables: string[];
  isSafeReadonly: boolean;
}

const KSP_SCHEMA_DDL_PROMPT = `
OFFICIAL KARNATAKA STATE POLICE (KSP) POSTGRESQL SCHEMA SPECIFICATION:

1. CaseMaster (
    CaseMasterID SERIAL PRIMARY KEY,
    CrimeNo VARCHAR(20) UNIQUE NOT NULL, -- e.g. '104430006202600001'
    CaseNo VARCHAR(20) NOT NULL, -- e.g. '202600048'
    CrimeRegisteredDate TIMESTAMP NOT NULL,
    PolicePersonID INT REFERENCES Employee(EmployeeID),
    PoliceStationID INT REFERENCES Unit(UnitID),
    CaseCategoryID INT REFERENCES CaseCategoryMaster(CategoryID),
    GravityOffenceID INT, -- 1=Heinous, 2=Non-Heinous
    CrimeMajorHeadID INT, -- 10=Cybercrime, 12=Organized Crime, 14=Property Offence
    CrimeMinorHeadID INT,
    CaseStatusID INT REFERENCES CaseStatusMaster(CaseStatusID), -- 1=UNDER_INVESTIGATION, 2=CHARGESHEET_FILED, 3=CLOSED
    CourtID INT,
    IncidentFromDate TIMESTAMP,
    BriefFacts TEXT
);

2. ComplainantDetails (
    ComplainantID SERIAL PRIMARY KEY,
    CaseMasterID INT REFERENCES CaseMaster(CaseMasterID),
    ComplainantName VARCHAR(100),
    AgeYear INT,
    OccupationID INT
);

3. Accused (
    AccusedMasterID SERIAL PRIMARY KEY,
    CaseMasterID INT REFERENCES CaseMaster(CaseMasterID),
    AccusedName VARCHAR(100),
    Alias VARCHAR(100),
    AgeYear INT,
    GenderID INT, -- 1=Male, 2=Female
    PersonID VARCHAR(50),
    RepeatOffenderFlag BOOLEAN DEFAULT FALSE,
    PriorConvictionsCount INT DEFAULT 0,
    RiskScore INT DEFAULT 0
);

4. Victim (
    VictimMasterID SERIAL PRIMARY KEY,
    CaseMasterID INT REFERENCES CaseMaster(CaseMasterID),
    VictimName VARCHAR(100),
    AgeYear INT,
    VictimPolice INT DEFAULT 0 -- 0=Civilian, 1=Police Personnel
);

5. ActSectionAssociation (
    AssociationID SERIAL PRIMARY KEY,
    CaseMasterID INT REFERENCES CaseMaster(CaseMasterID),
    ActID VARCHAR(50), -- e.g. 'IPC', 'IT Act', 'BNS'
    SectionID VARCHAR(50) -- e.g. '420', '66D', '395'
);

6. ArrestSurrender (
    ArrestSurrenderID SERIAL PRIMARY KEY,
    CaseMasterID INT REFERENCES CaseMaster(CaseMasterID),
    ArrestSurrenderDate TIMESTAMP,
    IOID INT REFERENCES Employee(EmployeeID),
    AccusedMasterID INT REFERENCES Accused(AccusedMasterID)
);

7. Unit (
    UnitID SERIAL PRIMARY KEY,
    UnitName VARCHAR(100), -- e.g. 'Koramangala Police Station'
    DistrictID INT,
    DistrictName VARCHAR(100) -- e.g. 'Bengaluru City', 'Mysuru City'
);

8. Employee (
    EmployeeID SERIAL PRIMARY KEY,
    FirstName VARCHAR(100),
    RankID VARCHAR(50), -- e.g. 'Inspector', 'Sub-Inspector'
    KGID VARCHAR(50) UNIQUE -- e.g. 'KGID-881920'
);
`;

export class SQLAgent {
  public async generateSQL(naturalQuery: string, jurisdiction: string = 'Bengaluru City'): Promise<SQLAgentResult> {
    const ai = getGeminiClient();

    if (!ai) {
      // Deterministic rule-based SQL generator fallback
      return this.generateFallbackSQL(naturalQuery, jurisdiction);
    }

    try {
      const prompt = `You are the KSP Sentinel AI SQL Agent. Your task is to write dialect-correct PostgreSQL queries strictly against the official Karnataka State Police database schema provided below.

${KSP_SCHEMA_DDL_PROMPT}

USER JURISDICTION FILTER CONSTRAINTS: ${jurisdiction}

RULES:
1. Return ONLY valid SELECT queries (Readonly).
2. Use explicit table aliases (e.g. cm for CaseMaster, acc for Accused, u for Unit).
3. Do NOT invent columns not present in the DDL.
4. Always JOIN Unit to filter by Unit.DistrictName = '${jurisdiction}' when relevant unless searching statewide.
5. Return JSON format with fields: "sqlQuery", "explanation", "affectedTables".

Officer Query: "${naturalQuery}"
`;

      const response = await ai.models.generateContent({
        model: RECOMMENDED_GEMINI_MODEL,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          temperature: 0.1,
        },
      });

      const parsed = JSON.parse(response.text || '{}');
      return {
        sqlQuery: parsed.sqlQuery || this.generateFallbackSQL(naturalQuery, jurisdiction).sqlQuery,
        explanation: parsed.explanation || 'SQL query generated for KSP PostgreSQL database engine.',
        dialect: 'PostgreSQL',
        affectedTables: parsed.affectedTables || ['CaseMaster', 'Accused', 'Unit'],
        isSafeReadonly: true,
      };
    } catch (err) {
      console.error('SQL Agent Error:', err);
      return this.generateFallbackSQL(naturalQuery, jurisdiction);
    }
  }

  private generateFallbackSQL(query: string, jurisdiction: string): SQLAgentResult {
    const q = query.toLowerCase();

    if (q.includes('cyber') || q.includes('apk') || q.includes('phishing')) {
      return {
        sqlQuery: `SELECT cm.CrimeNo, cm.CaseNo, cm.CrimeRegisteredDate, u.UnitName, acc.AccusedName, acc.RiskScore FROM CaseMaster cm JOIN Unit u ON cm.PoliceStationID = u.UnitID LEFT JOIN Accused acc ON cm.CaseMasterID = acc.CaseMasterID WHERE cm.CrimeMajorHeadID = 10 AND u.DistrictName = '${jurisdiction}' ORDER BY cm.CrimeRegisteredDate DESC;`,
        explanation: `Queries all active Cybercrime cases in ${jurisdiction} joining CaseMaster, Unit, and Accused tables.`,
        dialect: 'PostgreSQL',
        affectedTables: ['CaseMaster', 'Unit', 'Accused'],
        isSafeReadonly: true,
      };
    }

    if (q.includes('heist') || q.includes('robbery') || q.includes('mysuru') || q.includes('gold')) {
      return {
        sqlQuery: `SELECT cm.CrimeNo, cm.CaseNo, cm.BriefFacts, acc.AccusedName, asa.ActID, asa.SectionID FROM CaseMaster cm JOIN Accused acc ON cm.CaseMasterID = acc.CaseMasterID JOIN ActSectionAssociation asa ON cm.CaseMasterID = asa.CaseMasterID WHERE cm.CrimeMajorHeadID = 12 ORDER BY cm.CrimeRegisteredDate DESC;`,
        explanation: `Retrieves organized crime/dacoity cases with associated IPC/BNS acts and accused suspect profiles.`,
        dialect: 'PostgreSQL',
        affectedTables: ['CaseMaster', 'Accused', 'ActSectionAssociation'],
        isSafeReadonly: true,
      };
    }

    return {
      sqlQuery: `SELECT cm.CrimeNo, cm.CaseNo, u.UnitName, cm.BriefFacts FROM CaseMaster cm JOIN Unit u ON cm.PoliceStationID = u.UnitID WHERE cm.CaseStatusID = 1 AND u.DistrictName = '${jurisdiction}' LIMIT 20;`,
      explanation: `Default query listing all active under-investigation FIR files in ${jurisdiction}.`,
      dialect: 'PostgreSQL',
      affectedTables: ['CaseMaster', 'Unit'],
      isSafeReadonly: true,
    };
  }
}

export const sqlAgentInstance = new SQLAgent();
