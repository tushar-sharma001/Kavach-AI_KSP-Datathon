export interface CrimePredictionInput {
  district: string;
  stationName: string;
  timeOfDay: 'MORNING' | 'AFTERNOON' | 'EVENING' | 'NIGHT' | 'LATE_NIGHT';
  locationType: 'COMMERCIAL' | 'RESIDENTIAL' | 'HIGHWAY' | 'BANK' | 'CYBER_ONLINE' | 'ISOLATED_AREA';
  lossAmountInr: number;
  suspectsInvolvedCount: number;
  weaponsReported: boolean;
  digitalFootprintPresent: boolean;
}

export interface CrimePredictionOutput {
  predictedCategory: 'Cybercrime' | 'Organized Crime' | 'Property Offence' | 'Violent Crime' | 'Narcotics & NDPS';
  categoryProbabilities: Record<string, number>;
  predictedSeverityScore: number; // 1-100
  urgencyLevel: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  predictedTimeWindow: string;
  recommendedSectionsIPC: string[];
  confidenceScore: number;
  topRiskDrivers: { feature: string; weight: number; description: string }[];
}

export class CrimePredictionModule {
  private categoryWeights = {
    CYBER_ONLINE: { Cybercrime: 0.85, 'Property Offence': 0.10, 'Financial Fraud': 0.05 },
    BANK: { Cybercrime: 0.50, 'Organized Crime': 0.35, 'Property Offence': 0.15 },
    COMMERCIAL: { 'Property Offence': 0.45, 'Organized Crime': 0.30, Cybercrime: 0.25 },
    HIGHWAY: { 'Organized Crime': 0.60, 'Violent Crime': 0.25, 'Narcotics & NDPS': 0.15 },
    RESIDENTIAL: { 'Property Offence': 0.65, 'Violent Crime': 0.20, Cybercrime: 0.15 },
    ISOLATED_AREA: { 'Violent Crime': 0.40, 'Narcotics & NDPS': 0.35, 'Organized Crime': 0.25 },
  };

  public predictCrime(input: CrimePredictionInput): CrimePredictionOutput {
    let severity = 35;
    const riskDrivers: { feature: string; weight: number; description: string }[] = [];

    // Location impact
    const rawWeights = this.categoryWeights[input.locationType];
    const baseProbs: Record<string, number> = rawWeights
      ? { ...rawWeights }
      : {
          Cybercrime: 0.3,
          'Organized Crime': 0.2,
          'Property Offence': 0.3,
          'Violent Crime': 0.1,
          'Narcotics & NDPS': 0.1,
        };

    if (input.digitalFootprintPresent) {
      baseProbs.Cybercrime = (baseProbs.Cybercrime || 0.1) + 0.35;
      severity += 15;
      riskDrivers.push({
        feature: 'Digital Footprint',
        weight: 0.35,
        description: 'Presence of IP logs, phishing URLs, or WhatsApp spoofing.',
      });
    }

    if (input.weaponsReported) {
      baseProbs['Violent Crime'] = (baseProbs['Violent Crime'] || 0.1) + 0.30;
      baseProbs['Organized Crime'] = (baseProbs['Organized Crime'] || 0.1) + 0.25;
      severity += 30;
      riskDrivers.push({
        feature: 'Weapons Reported',
        weight: 0.40,
        description: 'Deadly weapons or firearms reported in incident statement.',
      });
    }

    if (input.lossAmountInr > 500000) {
      severity += 20;
      riskDrivers.push({
        feature: 'High Loss Value',
        weight: 0.25,
        description: `Financial damage exceeding ₹${(input.lossAmountInr / 100000).toFixed(1)} Lakhs.`,
      });
    }

    if (input.suspectsInvolvedCount >= 3) {
      baseProbs['Organized Crime'] = (baseProbs['Organized Crime'] || 0.1) + 0.20;
      severity += 15;
      riskDrivers.push({
        feature: 'Gang Coordination',
        weight: 0.20,
        description: `${input.suspectsInvolvedCount} active suspects acting in conspiracy.`,
      });
    }

    if (input.timeOfDay === 'LATE_NIGHT' || input.timeOfDay === 'NIGHT') {
      severity += 10;
      riskDrivers.push({
        feature: 'Nocturnal Crime Window',
        weight: 0.15,
        description: 'Crime executed under cover of darkness (22:00 - 04:00 hrs).',
      });
    }

    // Normalize probabilities
    const sum = Object.values(baseProbs).reduce((a, b) => a + b, 0);
    const normalizedProbs: Record<string, number> = {};
    let topCategory = 'Cybercrime';
    let maxProb = 0;

    for (const [cat, prob] of Object.entries(baseProbs)) {
      const norm = Number((prob / sum).toFixed(2));
      normalizedProbs[cat] = norm;
      if (norm > maxProb) {
        maxProb = norm;
        topCategory = cat;
      }
    }

    const cappedSeverity = Math.min(100, Math.max(10, severity));
    let urgency: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' = 'LOW';
    if (cappedSeverity >= 80) urgency = 'CRITICAL';
    else if (cappedSeverity >= 60) urgency = 'HIGH';
    else if (cappedSeverity >= 40) urgency = 'MEDIUM';

    const sectionsMap: Record<string, string[]> = {
      Cybercrime: ['IT Act Sec 66D', 'Section 420 IPC', 'BNS Sec 318'],
      'Organized Crime': ['Section 395 IPC', 'Section 120B IPC', 'BNS Sec 310'],
      'Property Offence': ['Section 379 IPC', 'Section 457 IPC', 'BNS Sec 303'],
      'Violent Crime': ['Section 307 IPC', 'Section 326 IPC', 'BNS Sec 109'],
      'Narcotics & NDPS': ['NDPS Act Sec 20(b)', 'NDPS Act Sec 22', 'CrPC Sec 102'],
    };

    return {
      predictedCategory: topCategory as any,
      categoryProbabilities: normalizedProbs,
      predictedSeverityScore: cappedSeverity,
      urgencyLevel: urgency,
      predictedTimeWindow: input.timeOfDay === 'LATE_NIGHT' ? '02:00 - 05:00 hrs' : '14:00 - 18:00 hrs',
      recommendedSectionsIPC: sectionsMap[topCategory] || ['Section 420 IPC', 'CrPC Sec 102'],
      confidenceScore: Math.round(78 + maxProb * 20),
      topRiskDrivers: riskDrivers.slice(0, 4),
    };
  }
}

export const crimePredictionModuleInstance = new CrimePredictionModule();
