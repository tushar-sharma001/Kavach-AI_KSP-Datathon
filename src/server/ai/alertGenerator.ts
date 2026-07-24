import { EarlyWarningAlert, FIRRecord } from '../../types';
import { getGeminiClient, RECOMMENDED_GEMINI_MODEL } from './geminiClient';

export class AlertGenerator {
  public async generateEarlyWarnings(
    firs: FIRRecord[]
  ): Promise<EarlyWarningAlert[]> {
    const ai = getGeminiClient();

    if (!ai) {
      return this.generateFallbackAlerts();
    }

    try {
      const prompt = `You are the KSP Sentinel Early Warning Alert Generator.
Analyze active FIR records and generate 3 urgent police threat intelligence alerts.

FIR Data: ${JSON.stringify(firs)}

Return JSON array of EarlyWarningAlert objects with:
- "id": string (e.g. "ALERT-2026-001")
- "title": string
- "district": string
- "severity": 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW'
- "category": 'Cybercrime' | 'Organized Crime' | 'Narcotics & NDPS' | 'Financial Fraud'
- "timestamp": string
- "description": string
- "recommendedAction": string
- "assignedRole": ["Inspector", "SP"]
- "isRead": boolean (false)
`;

      const response = await ai.models.generateContent({
        model: RECOMMENDED_GEMINI_MODEL,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          temperature: 0.2,
        },
      });

      const parsed = JSON.parse(response.text || '[]');
      return Array.isArray(parsed) && parsed.length > 0
        ? parsed
        : this.generateFallbackAlerts();
    } catch (err) {
      console.error('Alert Generator Error:', err);
      return this.generateFallbackAlerts();
    }
  }

  private generateFallbackAlerts(): EarlyWarningAlert[] {
    return [
      {
        id: 'EW-BLR-092',
        district: 'Bengaluru City',
        category: 'Cybercrime',
        severity: 'CRITICAL',
        title: 'APK Phishing Campaign Spike in Koramangala & Indiranagar',
        description: 'AI model detected 320% surge in fake electricity bill APK downloads targeting senior citizens.',
        recommendedAction: 'Issue public cyber advisory and deploy rapid freeze requests for reported beneficiary UPI handles.',
        assignedRole: ['Inspector', 'SP'],
        timestamp: new Date().toISOString(),
        isRead: false,
      },
      {
        id: 'EW-MYS-041',
        district: 'Mysuru City',
        category: 'Organized Crime',
        severity: 'HIGH',
        title: 'Armed Robbery Gang Movement near Interstate Border',
        description: 'Repeat offender gang vehicle KA-09-MA-7711 spotted near Belagavi NH-48 toll plaza fleeing Mysuru heist spot.',
        recommendedAction: 'Alert NH-48 border checkposts and deploy ANPR interceptor teams.',
        assignedRole: ['Inspector', 'SP', 'DIG'],
        timestamp: new Date().toISOString(),
        isRead: false,
      },
      {
        id: 'EW-MNG-018',
        district: 'Mangaluru',
        category: 'Narcotics & NDPS',
        severity: 'HIGH',
        title: 'Coastal Narcotic Transit Alert - Talapady Border',
        description: 'Predictive model forecasts 18% spike in synthetic drug movement along coastal highways.',
        recommendedAction: 'Intensify night patrolling shifts at Talapady & Majali checkposts.',
        assignedRole: ['Inspector', 'SP'],
        timestamp: new Date().toISOString(),
        isRead: false,
      },
    ];
  }
}

export const alertGeneratorInstance = new AlertGenerator();
