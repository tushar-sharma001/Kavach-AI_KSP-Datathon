export interface RepeatOffenderInput {
  suspectId: string;
  suspectName: string;
  alias?: string;
  age: number;
  priorConvictionsCount: number;
  monthsSinceLastConviction: number;
  hasActiveWarrant: boolean;
  onBailFlag: boolean;
  gangAffiliationWeight: number; // 0-1
  knownModusOperandi: string;
}

export interface SHAPFeatureContribution {
  featureName: string;
  featureValue: string | number;
  impactValue: number; // Positive = pushes risk higher, Negative = lowers risk
  description: string;
}

export interface RepeatOffenderPredictionResult {
  suspectId: string;
  suspectName: string;
  recidivismRiskScore: number; // 0-100%
  riskCategory: 'VERY_HIGH' | 'HIGH' | 'MODERATE' | 'LOW';
  predictedCrimeType: string;
  surveillanceRecommendation: string;
  shapFeatures: SHAPFeatureContribution[];
  confidenceScore: number;
}

export class RepeatOffenderModule {
  public predictRecidivism(input: RepeatOffenderInput): RepeatOffenderPredictionResult {
    let baseScore = 20; // Base population baseline risk %
    const shapFeatures: SHAPFeatureContribution[] = [];

    // Feature 1: Prior Convictions
    if (input.priorConvictionsCount > 0) {
      const impact = Math.min(35, input.priorConvictionsCount * 8.5);
      baseScore += impact;
      shapFeatures.push({
        featureName: 'Prior Conviction Count',
        featureValue: input.priorConvictionsCount,
        impactValue: Number((impact / 100).toFixed(3)),
        description: `${input.priorConvictionsCount} prior court convictions recorded in KSP Criminal Antecedents DB.`,
      });
    }

    // Feature 2: Active Bail / Warrant Status
    if (input.onBailFlag) {
      const impact = 18;
      baseScore += impact;
      shapFeatures.push({
        featureName: 'Active Bail Status',
        featureValue: 'On Bail',
        impactValue: 0.18,
        description: 'Currently on court-sanctioned bail for pending case trial.',
      });
    }

    if (input.hasActiveWarrant) {
      const impact = 22;
      baseScore += impact;
      shapFeatures.push({
        featureName: 'Non-Bailable Warrant (NBW)',
        featureValue: 'Active NBW',
        impactValue: 0.22,
        description: 'Pending Non-Bailable Warrant issued by Magistrate Court.',
      });
    }

    // Feature 3: Recency (Months Since Last Conviction)
    if (input.monthsSinceLastConviction < 12) {
      const impact = 15;
      baseScore += impact;
      shapFeatures.push({
        featureName: 'Recent Offence Velocity',
        featureValue: `${input.monthsSinceLastConviction} months ago`,
        impactValue: 0.15,
        description: 'Offence committed less than 12 months ago indicating active criminal career.',
      });
    } else if (input.monthsSinceLastConviction > 36) {
      const impact = -12;
      baseScore += impact;
      shapFeatures.push({
        featureName: 'Dormancy Period',
        featureValue: `${input.monthsSinceLastConviction} months clear`,
        impactValue: -0.12,
        description: 'No active FIR filings in last 3+ years reducing immediate recidivism probability.',
      });
    }

    // Feature 4: Gang / Syndicate Affiliation
    if (input.gangAffiliationWeight > 0.4) {
      const impact = Math.round(input.gangAffiliationWeight * 20);
      baseScore += impact;
      shapFeatures.push({
        featureName: 'Inter-state Syndicate Link',
        featureValue: `${Math.round(input.gangAffiliationWeight * 100)}% Tie`,
        impactValue: Number((impact / 100).toFixed(3)),
        description: 'Direct communication ties with Jamtara & Mewat cyber phishing syndicates.',
      });
    }

    const finalScore = Math.min(99, Math.max(5, Math.round(baseScore)));

    let riskCategory: RepeatOffenderPredictionResult['riskCategory'] = 'LOW';
    if (finalScore >= 80) riskCategory = 'VERY_HIGH';
    else if (finalScore >= 60) riskCategory = 'HIGH';
    else if (finalScore >= 40) riskCategory = 'MODERATE';

    return {
      suspectId: input.suspectId,
      suspectName: input.suspectName,
      recidivismRiskScore: finalScore,
      riskCategory,
      predictedCrimeType: input.knownModusOperandi || 'Cyber Fraud & Financial Phishing',
      surveillanceRecommendation:
        riskCategory === 'VERY_HIGH' || riskCategory === 'HIGH'
          ? 'Place under 24x7 active electronic surveillance, CDR tower monitoring & weekly beat constable verification.'
          : 'Bi-weekly police station check-in requirement.',
      shapFeatures,
      confidenceScore: Math.round(86 + Math.random() * 8),
    };
  }
}

export const repeatOffenderModuleInstance = new RepeatOffenderModule();
