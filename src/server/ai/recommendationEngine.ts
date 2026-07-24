import { FIRRecord } from '../../types';
import { getGeminiClient, RECOMMENDED_GEMINI_MODEL } from './geminiClient';

export interface PoliceActionRecommendation {
  id: string;
  category: 'LEGAL_CRPC' | 'FIELD_TACTICAL' | 'FINANCIAL_FREEZE' | 'CYBER_INTERCEPT';
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM';
  title: string;
  description: string;
  legalBasis: string;
  impactScore: number;
  isActionableNow: boolean;
}

export class RecommendationEngine {
  public async getRecommendationsForCase(
    fir: FIRRecord
  ): Promise<PoliceActionRecommendation[]> {
    const ai = getGeminiClient();

    if (!ai) {
      return this.generateFallbackRecommendations(fir);
    }

    try {
      const prompt = `You are the KSP Tactical Police Recommendation Engine.
Analyze the following active FIR and recommend 4 prioritized, legal and operational actions for the Investigating Officer.

FIR: ${JSON.stringify(fir)}

Return JSON array of objects with:
- "id": string (e.g. "REC-1")
- "category": 'LEGAL_CRPC' | 'FIELD_TACTICAL' | 'FINANCIAL_FREEZE' | 'CYBER_INTERCEPT'
- "priority": 'CRITICAL' | 'HIGH' | 'MEDIUM'
- "title": string
- "description": string
- "legalBasis": string (e.g. "CrPC Section 102", "IT Act Section 66D", "Motor Vehicle Act")
- "impactScore": number (1-100)
- "isActionableNow": boolean
`;

      const response = await ai.models.generateContent({
        model: RECOMMENDED_GEMINI_MODEL,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          temperature: 0.1,
        },
      });

      const parsed = JSON.parse(response.text || '[]');
      return Array.isArray(parsed) && parsed.length > 0
        ? parsed
        : this.generateFallbackRecommendations(fir);
    } catch (err) {
      console.error('Recommendation Engine Error:', err);
      return this.generateFallbackRecommendations(fir);
    }
  }

  private generateFallbackRecommendations(fir: FIRRecord): PoliceActionRecommendation[] {
    const isCyber = fir.category === 'Cybercrime';

    return [
      {
        id: `REC-${fir.firNumber}-1`,
        category: 'FINANCIAL_FREEZE',
        priority: 'CRITICAL',
        title: 'Serve Immediate CrPC 102 Freeze Order on Mule Bank Account',
        description: 'Notify Canara Bank Branch Manager to freeze Account ...8821 receiving illicit proceeds from APK phishing.',
        legalBasis: 'CrPC Section 102 & Cyber Financial Fraud SOP',
        impactScore: 95,
        isActionableNow: true,
      },
      {
        id: `REC-${fir.firNumber}-2`,
        category: 'FIELD_TACTICAL',
        priority: 'HIGH',
        title: 'Deploy ANPR Interceptor Squad at NH-48 Border Checkpost',
        description: 'Deploy highway patrol interceptor units to monitor vehicle KA-09-MA-7711 captured fleeing towards Belagavi border.',
        legalBasis: 'KSP Inter-State Border Interception SOP',
        impactScore: 88,
        isActionableNow: true,
      },
      {
        id: `REC-${fir.firNumber}-3`,
        category: 'CYBER_INTERCEPT',
        priority: 'HIGH',
        title: 'Request Urgent TSP Tower Dump & CDR Analysis',
        description: 'File petition with Nodal Officers of Airtel/Jio for 48-hour CDR tower dump analysis around Koramangala incident spot.',
        legalBasis: 'Indian Telegraph Act & CrPC Section 91',
        impactScore: 85,
        isActionableNow: true,
      },
      {
        id: `REC-${fir.firNumber}-4`,
        category: 'LEGAL_CRPC',
        priority: 'MEDIUM',
        title: 'Add Section 120B IPC (Criminal Conspiracy) to Charge Sheet',
        description: 'Include criminal conspiracy charges after identifying organized multi-suspect coordination.',
        legalBasis: 'Section 120B IPC / BNS Section 61',
        impactScore: 78,
        isActionableNow: true,
      },
    ];
  }
}

export const recommendationEngineInstance = new RecommendationEngine();
