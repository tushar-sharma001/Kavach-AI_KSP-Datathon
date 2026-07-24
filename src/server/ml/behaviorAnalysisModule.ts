export interface ModusOperandiVector {
  entryMethod: 'MALWARE_APK' | 'SPOOFED_CALL' | 'PHYSICAL_BREAK_IN' | 'HIGHWAY_AMBUSH' | 'UPI_QR_SCAM';
  targetDemographic: 'SENIOR_CITIZEN' | 'JEWELRY_STORE' | 'COMMUTER' | 'FINANCIAL_INSTITUTION' | 'GENERAL_PUBLIC';
  primaryCommunicationChannel: 'WHATSAPP' | 'TELEGRAM' | 'CELLULAR' | 'PHYSICAL_ENCOUNTER' | 'DARKNET';
  timePattern: 'PEAK_BANK_HOURS' | 'MIDNIGHT_AMBUSH' | 'WEEKEND_FESTIVAL' | 'RANDOM_DAYTIME';
  weaponUsedFlag: boolean;
  moneyLaunderingRoute: 'MULE_BANK_ACCOUNT' | 'CRYPTO_WALLET' | 'GOLD_CONVERSION' | 'HAWALA_CASH';
}

export interface MOMatchResult {
  suspectId: string;
  suspectName: string;
  moMatchSimilarityPercent: number; // 0-100%
  matchingBehaviorsCount: number;
  totalBehaviorsCompared: number;
  signatureMatchDetails: string[];
  behavioralAnomalyScore: number; // 0-100%
  verdict: 'HIGH_MO_MATCH' | 'MODERATE_MATCH' | 'LOW_MATCH';
}

export class BehaviorAnalysisModule {
  private knownSuspectMOs: { suspectId: string; name: string; vector: ModusOperandiVector }[] = [
    {
      suspectId: 'SUS-4012',
      name: 'Imran "Cyber King" Shaikh',
      vector: {
        entryMethod: 'MALWARE_APK',
        targetDemographic: 'SENIOR_CITIZEN',
        primaryCommunicationChannel: 'WHATSAPP',
        timePattern: 'PEAK_BANK_HOURS',
        weaponUsedFlag: false,
        moneyLaunderingRoute: 'MULE_BANK_ACCOUNT',
      },
    },
    {
      suspectId: 'SUS-3089',
      name: 'Venkatesh "Blade" Gowda',
      vector: {
        entryMethod: 'HIGHWAY_AMBUSH',
        targetDemographic: 'JEWELRY_STORE',
        primaryCommunicationChannel: 'CELLULAR',
        timePattern: 'MIDNIGHT_AMBUSH',
        weaponUsedFlag: true,
        moneyLaunderingRoute: 'GOLD_CONVERSION',
      },
    },
    {
      suspectId: 'SUS-2104',
      name: 'Rajesh "Mule King" Kumar',
      vector: {
        entryMethod: 'UPI_QR_SCAM',
        targetDemographic: 'GENERAL_PUBLIC',
        primaryCommunicationChannel: 'TELEGRAM',
        timePattern: 'PEAK_BANK_HOURS',
        weaponUsedFlag: false,
        moneyLaunderingRoute: 'CRYPTO_WALLET',
      },
    },
  ];

  public analyzeBehavior(incidentMO: ModusOperandiVector): MOMatchResult[] {
    return this.knownSuspectMOs.map(suspect => {
      let matches = 0;
      const matchDetails: string[] = [];

      if (suspect.vector.entryMethod === incidentMO.entryMethod) {
        matches += 2;
        matchDetails.push(`Identical Entry Method: ${incidentMO.entryMethod}`);
      }

      if (suspect.vector.targetDemographic === incidentMO.targetDemographic) {
        matches += 1.5;
        matchDetails.push(`Matching Target: ${incidentMO.targetDemographic}`);
      }

      if (suspect.vector.primaryCommunicationChannel === incidentMO.primaryCommunicationChannel) {
        matches += 1.5;
        matchDetails.push(`Communication Vector: ${incidentMO.primaryCommunicationChannel}`);
      }

      if (suspect.vector.timePattern === incidentMO.timePattern) {
        matches += 1;
        matchDetails.push(`Time Window Pattern: ${incidentMO.timePattern}`);
      }

      if (suspect.vector.weaponUsedFlag === incidentMO.weaponUsedFlag) {
        matches += 1;
        matchDetails.push(`Weapon Signature Match`);
      }

      if (suspect.vector.moneyLaunderingRoute === incidentMO.moneyLaunderingRoute) {
        matches += 2;
        matchDetails.push(`Financial Laundering Pattern: ${incidentMO.moneyLaunderingRoute}`);
      }

      const similarityPercent = Math.min(98, Math.round((matches / 9) * 100));
      const anomalyScore = Math.max(5, 100 - similarityPercent);

      let verdict: MOMatchResult['verdict'] = 'LOW_MATCH';
      if (similarityPercent >= 75) verdict = 'HIGH_MO_MATCH';
      else if (similarityPercent >= 45) verdict = 'MODERATE_MATCH';

      return {
        suspectId: suspect.suspectId,
        suspectName: suspect.name,
        moMatchSimilarityPercent: similarityPercent,
        matchingBehaviorsCount: Math.round(matches),
        totalBehaviorsCompared: 6,
        signatureMatchDetails: matchDetails,
        behavioralAnomalyScore: anomalyScore,
        verdict,
      };
    }).sort((a, b) => b.moMatchSimilarityPercent - a.moMatchSimilarityPercent);
  }
}

export const behaviorAnalysisModuleInstance = new BehaviorAnalysisModule();
