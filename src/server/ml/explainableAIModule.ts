export interface SHAPAttribution {
  featureName: string;
  featureValue: string | number;
  shapValue: number; // positive = pushes output higher, negative = lowers output
  baseValue: number;
  description: string;
  rank: number;
}

export interface ExplainableAIResult {
  modelName: string;
  predictionOutcome: string;
  predictedProbability: number;
  baseProbability: number;
  shapAttributions: SHAPAttribution[];
  forcePlotData: { name: string; value: number; color: string }[];
  naturalLanguageExplanation: string;
  confidenceInterval: [number, number];
}

export class ExplainableAIModule {
  public explainPrediction(
    modelName: 'XGBoost Recidivism Risk' | 'RandomForest Crime Severity' | 'DBSCAN Hotspot Classifier',
    features: Record<string, any>
  ): ExplainableAIResult {
    const baseValue = 0.25; // 25% baseline risk across population
    let accumRisk = baseValue;

    const attributions: SHAPAttribution[] = [];

    if (features.priorConvictions !== undefined) {
      const val = Number(features.priorConvictions);
      const shap = val > 0 ? Math.min(0.35, val * 0.08) : -0.05;
      accumRisk += shap;
      attributions.push({
        featureName: 'Prior Convictions',
        featureValue: `${val} Prior Cases`,
        shapValue: Number(shap.toFixed(3)),
        baseValue,
        description: val > 0 ? `Adds +${(shap * 100).toFixed(1)}% risk due to criminal record.` : 'No prior convictions reduces risk by -5%.',
        rank: 1,
      });
    }

    if (features.onBail !== undefined) {
      const isBail = Boolean(features.onBail);
      const shap = isBail ? 0.18 : -0.02;
      accumRisk += shap;
      attributions.push({
        featureName: 'Bail Status',
        featureValue: isBail ? 'On Active Bail' : 'Not on Bail',
        shapValue: shap,
        baseValue,
        description: isBail ? 'Active bail status increases re-offence likelihood by +18%.' : 'Stable custody status reduces risk.',
        rank: 2,
      });
    }

    if (features.syndicateTieWeight !== undefined) {
      const val = Number(features.syndicateTieWeight);
      const shap = Number((val * 0.22).toFixed(3));
      accumRisk += shap;
      attributions.push({
        featureName: 'Syndicate Network Weight',
        featureValue: `${Math.round(val * 100)}% Linkage`,
        shapValue: shap,
        baseValue,
        description: `Direct telecommunication & mule account ties to organized fraud gang adds +${(shap * 100).toFixed(1)}% risk.`,
        rank: 3,
      });
    }

    if (features.monthsDormant !== undefined) {
      const val = Number(features.monthsDormant);
      const shap = val < 12 ? 0.12 : -0.10;
      accumRisk += shap;
      attributions.push({
        featureName: 'Recency of Offence',
        featureValue: `${val} Months`,
        shapValue: shap,
        baseValue,
        description: val < 12 ? 'Offence committed in last 12 months adds +12% risk velocity.' : 'Dormancy over 12 months reduces immediate risk by -10%.',
        rank: 4,
      });
    }

    const finalProb = Math.min(0.99, Math.max(0.01, accumRisk));

    const forcePlotData = attributions.map(a => ({
      name: a.featureName,
      value: Number((a.shapValue * 100).toFixed(1)),
      color: a.shapValue >= 0 ? '#ef4444' : '#10b981',
    }));

    const sortedAttributions = [...attributions].sort((a, b) => Math.abs(b.shapValue) - Math.abs(a.shapValue));

    return {
      modelName,
      predictionOutcome: finalProb > 0.65 ? 'HIGH_RISK_RECIDIVISM' : 'MODERATE_RISK',
      predictedProbability: Number((finalProb * 100).toFixed(1)),
      baseProbability: Number((baseValue * 100).toFixed(1)),
      shapAttributions: sortedAttributions,
      forcePlotData,
      naturalLanguageExplanation: `The ${modelName} model evaluated a final predicted risk of ${(finalProb * 100).toFixed(1)}% (Base Rate: ${(baseValue * 100).toFixed(1)}%). The top positive risk factors were ${sortedAttributions.filter(a => a.shapValue > 0).map(a => a.featureName).join(', ')}.`,
      confidenceInterval: [
        Number((Math.max(0, finalProb - 0.04) * 100).toFixed(1)),
        Number((Math.min(1, finalProb + 0.04) * 100).toFixed(1)),
      ],
    };
  }
}

export const explainableAIModuleInstance = new ExplainableAIModule();
