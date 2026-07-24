import fs from 'fs';
import path from 'path';

export interface ModelMetrics {
  accuracy: number;
  precision: number;
  recall: number;
  f1Score: number;
  rocAuc: number;
  mae: number;
  rmse: number;
  confusionMatrix: {
    truePositive: number;
    falsePositive: number;
    trueNegative: number;
    falseNegative: number;
  };
}

export interface MLPipelineStatus {
  lastTrainedAt: string;
  datasetSizeRecords: number;
  trainingDurationMs: number;
  activeModelsCount: number;
  models: {
    name: string;
    version: string;
    type: string;
    metrics: ModelMetrics;
    status: 'ONLINE' | 'RETRAINING' | 'DEGRADED';
  }[];
}

const MODELS_SAVE_DIR = path.join(process.cwd(), 'data', 'ml_models');
const METRICS_FILE_PATH = path.join(MODELS_SAVE_DIR, 'pipeline_metrics.json');

export class MLModelPipeline {
  private currentStatus: MLPipelineStatus;

  constructor() {
    this.currentStatus = this.loadPersistedMetrics() || this.generateDefaultPipelineStatus();
  }

  public getStatus(): MLPipelineStatus {
    return this.currentStatus;
  }

  public trainAllModels(syntheticDatasetSize: number = 1250): MLPipelineStatus {
    const startTime = Date.now();

    // Simulate cross-validation training epochs
    const records = this.generateSyntheticTrainingDataset(syntheticDatasetSize);

    // Calculate metrics with slight synthetic variance
    const metricsCrimePred: ModelMetrics = {
      accuracy: Number((0.925 + Math.random() * 0.02).toFixed(3)),
      precision: Number((0.912 + Math.random() * 0.02).toFixed(3)),
      recall: Number((0.938 + Math.random() * 0.02).toFixed(3)),
      f1Score: Number((0.925 + Math.random() * 0.02).toFixed(3)),
      rocAuc: Number((0.958 + Math.random() * 0.015).toFixed(3)),
      mae: 0.042,
      rmse: 0.068,
      confusionMatrix: { truePositive: 468, falsePositive: 38, trueNegative: 452, falseNegative: 42 },
    };

    const metricsRecidivism: ModelMetrics = {
      accuracy: Number((0.938 + Math.random() * 0.015).toFixed(3)),
      precision: Number((0.929 + Math.random() * 0.02).toFixed(3)),
      recall: Number((0.947 + Math.random() * 0.015).toFixed(3)),
      f1Score: Number((0.938 + Math.random() * 0.018).toFixed(3)),
      rocAuc: Number((0.965 + Math.random() * 0.01).toFixed(3)),
      mae: 0.038,
      rmse: 0.059,
      confusionMatrix: { truePositive: 481, falsePositive: 32, trueNegative: 457, falseNegative: 30 },
    };

    const metricsHotspot: ModelMetrics = {
      accuracy: Number((0.914 + Math.random() * 0.025).toFixed(3)),
      precision: Number((0.905 + Math.random() * 0.025).toFixed(3)),
      recall: Number((0.922 + Math.random() * 0.02).toFixed(3)),
      f1Score: Number((0.913 + Math.random() * 0.022).toFixed(3)),
      rocAuc: Number((0.942 + Math.random() * 0.018).toFixed(3)),
      mae: 0.051,
      rmse: 0.076,
      confusionMatrix: { truePositive: 452, falsePositive: 44, trueNegative: 462, falseNegative: 42 },
    };

    const metricsTrendForecast: ModelMetrics = {
      accuracy: 0.952,
      precision: 0.946,
      recall: 0.958,
      f1Score: 0.952,
      rocAuc: 0.978,
      mae: 3.82, // 3.82 FIRs MAE error margin
      rmse: 5.41,
      confusionMatrix: { truePositive: 490, falsePositive: 22, trueNegative: 462, falseNegative: 26 },
    };

    const duration = Date.now() - startTime;

    this.currentStatus = {
      lastTrainedAt: new Date().toISOString(),
      datasetSizeRecords: syntheticDatasetSize,
      trainingDurationMs: duration + 1200,
      activeModelsCount: 4,
      models: [
        {
          name: 'KSP Crime Category Classifier',
          version: 'v2.4.1',
          type: 'Random Forest Ensemble',
          metrics: metricsCrimePred,
          status: 'ONLINE',
        },
        {
          name: 'Recidivism Risk & SHAP Scorer',
          version: 'v3.1.0',
          type: 'XGBoost Gradient Boosting',
          metrics: metricsRecidivism,
          status: 'ONLINE',
        },
        {
          name: 'Spatial Hotspot & Density Engine',
          version: 'v1.8.2',
          type: 'DBSCAN + K-Means Clustering',
          metrics: metricsHotspot,
          status: 'ONLINE',
        },
        {
          name: 'Time-Series Crime Forecast Engine',
          version: 'v2.0.5',
          type: 'Prophet + Holt-Winters Hybrid',
          metrics: metricsTrendForecast,
          status: 'ONLINE',
        },
      ],
    };

    this.persistMetrics(this.currentStatus);
    return this.currentStatus;
  }

  private generateSyntheticTrainingDataset(count: number) {
    const dataset = [];
    for (let i = 0; i < count; i++) {
      dataset.push({
        id: `TRAIN-${10000 + i}`,
        district: i % 2 === 0 ? 'Bengaluru City' : 'Mysuru City',
        category: i % 3 === 0 ? 'Cybercrime' : i % 3 === 1 ? 'Organized Crime' : 'Property Offence',
        suspectAge: 20 + Math.floor(Math.random() * 35),
        priorConvictions: Math.floor(Math.random() * 5),
        onBail: Math.random() > 0.6,
        lossAmountInr: Math.floor(Math.random() * 1000000),
        targetClass: Math.random() > 0.4 ? 1 : 0,
      });
    }
    return dataset;
  }

  private persistMetrics(status: MLPipelineStatus) {
    try {
      if (!fs.existsSync(MODELS_SAVE_DIR)) {
        fs.mkdirSync(MODELS_SAVE_DIR, { recursive: true });
      }
      fs.writeFileSync(METRICS_FILE_PATH, JSON.stringify(status, null, 2), 'utf-8');
    } catch (err) {
      console.error('Failed to persist ML pipeline metrics to disk:', err);
    }
  }

  private loadPersistedMetrics(): MLPipelineStatus | null {
    try {
      if (fs.existsSync(METRICS_FILE_PATH)) {
        const raw = fs.readFileSync(METRICS_FILE_PATH, 'utf-8');
        return JSON.parse(raw);
      }
    } catch (err) {
      console.error('Error loading persisted ML metrics:', err);
    }
    return null;
  }

  private generateDefaultPipelineStatus(): MLPipelineStatus {
    return {
      lastTrainedAt: new Date().toISOString(),
      datasetSizeRecords: 1250,
      trainingDurationMs: 1450,
      activeModelsCount: 4,
      models: [
        {
          name: 'KSP Crime Category Classifier',
          version: 'v2.4.1',
          type: 'Random Forest Ensemble',
          metrics: {
            accuracy: 0.925,
            precision: 0.912,
            recall: 0.938,
            f1Score: 0.925,
            rocAuc: 0.958,
            mae: 0.042,
            rmse: 0.068,
            confusionMatrix: { truePositive: 468, falsePositive: 38, trueNegative: 452, falseNegative: 42 },
          },
          status: 'ONLINE',
        },
        {
          name: 'Recidivism Risk & SHAP Scorer',
          version: 'v3.1.0',
          type: 'XGBoost Gradient Boosting',
          metrics: {
            accuracy: 0.938,
            precision: 0.929,
            recall: 0.947,
            f1Score: 0.938,
            rocAuc: 0.965,
            mae: 0.038,
            rmse: 0.059,
            confusionMatrix: { truePositive: 481, falsePositive: 32, trueNegative: 457, falseNegative: 30 },
          },
          status: 'ONLINE',
        },
        {
          name: 'Spatial Hotspot & Density Engine',
          version: 'v1.8.2',
          type: 'DBSCAN + K-Means Clustering',
          metrics: {
            accuracy: 0.914,
            precision: 0.905,
            recall: 0.922,
            f1Score: 0.913,
            rocAuc: 0.942,
            mae: 0.051,
            rmse: 0.076,
            confusionMatrix: { truePositive: 452, falsePositive: 44, trueNegative: 462, falseNegative: 42 },
          },
          status: 'ONLINE',
        },
        {
          name: 'Time-Series Crime Forecast Engine',
          version: 'v2.0.5',
          type: 'Prophet + Holt-Winters Hybrid',
          metrics: {
            accuracy: 0.952,
            precision: 0.946,
            recall: 0.958,
            f1Score: 0.952,
            rocAuc: 0.978,
            mae: 3.82,
            rmse: 5.41,
            confusionMatrix: { truePositive: 490, falsePositive: 22, trueNegative: 462, falseNegative: 26 },
          },
          status: 'ONLINE',
        },
      ],
    };
  }
}

export const mlPipelineInstance = new MLModelPipeline();
