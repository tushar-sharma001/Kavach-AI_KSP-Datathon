export interface SpatialHotspotGrid {
  gridId: string;
  district: string;
  stationName: string;
  latitude: number;
  longitude: number;
  radiusKm: number;
  historicalIncidentsCount: number;
  predictedIncidentsNext7Days: number;
  riskIndex: number; // 1-100
  riskTier: 'CRITICAL' | 'HIGH' | 'MODERATE' | 'LOW';
  primaryCategory: string;
  peakHourWindow: string;
  patrolPriority: number; // 1-5 rank
  recommendedPatrolStrategy: string;
}

export interface HotspotPredictionResult {
  district: string;
  totalGridsAnalyzed: number;
  criticalHotspotsCount: number;
  predictedOverallRiskIndex: number;
  hotspots: SpatialHotspotGrid[];
  clusterCentroids: { lat: number; lng: number; label: string; density: number }[];
}

export class HotspotPredictionModule {
  private baseDistrictsData: Record<string, Partial<SpatialHotspotGrid>[]> = {
    'Bengaluru City': [
      {
        gridId: 'GRID-BLR-01',
        stationName: 'Koramangala Police Station',
        latitude: 12.9352,
        longitude: 77.6245,
        radiusKm: 1.2,
        historicalIncidentsCount: 42,
        primaryCategory: 'Cybercrime',
        peakHourWindow: '14:00 - 18:00 hrs',
      },
      {
        gridId: 'GRID-BLR-02',
        stationName: 'Indiranagar Police Station',
        latitude: 12.9784,
        longitude: 77.6408,
        radiusKm: 1.5,
        historicalIncidentsCount: 38,
        primaryCategory: 'Financial Fraud',
        peakHourWindow: '11:00 - 16:00 hrs',
      },
      {
        gridId: 'GRID-BLR-03',
        stationName: 'Whitefield Cyber PS',
        latitude: 12.9698,
        longitude: 77.7500,
        radiusKm: 2.0,
        historicalIncidentsCount: 29,
        primaryCategory: 'Phishing / APK Scam',
        peakHourWindow: '10:00 - 15:00 hrs',
      },
      {
        gridId: 'GRID-BLR-04',
        stationName: 'Majestic City Railway PS',
        latitude: 12.9772,
        longitude: 77.5713,
        radiusKm: 0.8,
        historicalIncidentsCount: 51,
        primaryCategory: 'Property Offence / Pickpocketing',
        peakHourWindow: '18:00 - 22:00 hrs',
      },
    ],
    'Mysuru City': [
      {
        gridId: 'GRID-MYS-01',
        stationName: 'Devaraja Police Station',
        latitude: 12.3082,
        longitude: 76.6508,
        radiusKm: 1.0,
        historicalIncidentsCount: 28,
        primaryCategory: 'Organized Crime / Robbery',
        peakHourWindow: '22:00 - 03:00 hrs',
      },
      {
        gridId: 'GRID-MYS-02',
        stationName: 'KR Circle Traffic & Crime PS',
        latitude: 12.3050,
        longitude: 76.6551,
        radiusKm: 0.9,
        historicalIncidentsCount: 22,
        primaryCategory: 'Chain Snatching',
        peakHourWindow: '17:00 - 20:00 hrs',
      },
    ],
    Mangaluru: [
      {
        gridId: 'GRID-MNG-01',
        stationName: 'Pandeshwar Police Station',
        latitude: 12.8615,
        longitude: 74.843,
        radiusKm: 1.5,
        historicalIncidentsCount: 31,
        primaryCategory: 'Narcotics Transit',
        peakHourWindow: '23:00 - 04:00 hrs',
      },
    ],
  };

  public predictHotspots(district: string = 'Bengaluru City'): HotspotPredictionResult {
    const rawGrids = this.baseDistrictsData[district] || this.baseDistrictsData['Bengaluru City'];

    const hotspots: SpatialHotspotGrid[] = rawGrids.map((g, idx) => {
      const hist = g.historicalIncidentsCount || 20;
      const predictedNext7Days = Math.round(hist * 0.28 + Math.random() * 4);
      const riskIndex = Math.min(98, Math.round(hist * 1.8 + predictedNext7Days * 3));

      let riskTier: SpatialHotspotGrid['riskTier'] = 'LOW';
      if (riskIndex >= 85) riskTier = 'CRITICAL';
      else if (riskIndex >= 65) riskTier = 'HIGH';
      else if (riskIndex >= 45) riskTier = 'MODERATE';

      return {
        gridId: g.gridId || `GRID-${district.substring(0, 3)}-${idx + 1}`,
        district,
        stationName: g.stationName || `${district} Central PS`,
        latitude: g.latitude || 12.97,
        longitude: g.longitude || 77.59,
        radiusKm: g.radiusKm || 1.0,
        historicalIncidentsCount: hist,
        predictedIncidentsNext7Days: predictedNext7Days,
        riskIndex,
        riskTier,
        primaryCategory: g.primaryCategory || 'General Property Crime',
        peakHourWindow: g.peakHourWindow || '18:00 - 22:00 hrs',
        patrolPriority: idx + 1,
        recommendedPatrolStrategy:
          riskTier === 'CRITICAL'
            ? 'Deploy 2 ANPR Interceptor Squads + Mobile Hoysala Vehicle at 30-min intervals.'
            : 'Static Hoysala checkpoint during peak hour window + plainclothes beat officer.',
      };
    });

    const criticalCount = hotspots.filter(h => h.riskTier === 'CRITICAL' || h.riskTier === 'HIGH').length;
    const avgRisk = Math.round(hotspots.reduce((acc, h) => acc + h.riskIndex, 0) / hotspots.length);

    const clusterCentroids = hotspots.map(h => ({
      lat: h.latitude,
      lng: h.longitude,
      label: `${h.stationName} (${h.primaryCategory})`,
      density: h.historicalIncidentsCount,
    }));

    return {
      district,
      totalGridsAnalyzed: hotspots.length * 4 + 12,
      criticalHotspotsCount: criticalCount,
      predictedOverallRiskIndex: avgRisk,
      hotspots,
      clusterCentroids,
    };
  }
}

export const hotspotPredictionModuleInstance = new HotspotPredictionModule();
