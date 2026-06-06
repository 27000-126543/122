import type { DailyStatistics, FlowPrediction } from '../types';

export interface FlightSchedule {
  time: string;
  flightNumber: string;
  passengerCount: number;
  type: 'flight' | 'ship';
}

export interface PredictionConfig {
  weights: number[];
  passengersPerWindow: number;
  minWindows: number;
  maxWindows: number;
}

const DEFAULT_CONFIG: PredictionConfig = {
  weights: [0.5, 0.3, 0.2],
  passengersPerWindow: 20,
  minWindows: 1,
  maxWindows: 10,
};

const timeSlots = [
  '00:00', '01:00', '02:00', '03:00', '04:00', '05:00',
  '06:00', '07:00', '08:00', '09:00', '10:00', '11:00',
  '12:00', '13:00', '14:00', '15:00', '16:00', '17:00',
  '18:00', '19:00', '20:00', '21:00', '22:00', '23:00',
];

const normalizeWeights = (weights: number[]): number[] => {
  const sum = weights.reduce((acc, w) => acc + w, 0);
  return weights.map((w) => w / sum);
};

const getHourFromDate = (date: string): number => {
  return new Date(date).getHours();
};

export const calculateWeightedMovingAverage = (
  historicalData: DailyStatistics[],
  config: Partial<PredictionConfig> = {}
): number[] => {
  const fullConfig = { ...DEFAULT_CONFIG, ...config };
  const weights = normalizeWeights(fullConfig.weights);
  const daysNeeded = weights.length;

  if (historicalData.length < daysNeeded) {
    throw new Error(`历史数据不足，至少需要 ${daysNeeded} 天数据`);
  }

  const recentData = historicalData.slice(-daysNeeded);
  const hourlyData: number[][] = timeSlots.map(() => []);

  recentData.forEach((dayData, dayIndex) => {
    const avgPerHour = dayData.totalPassengers / 24;
    timeSlots.forEach((_, hourIndex) => {
      const weight = weights[dayIndex];
      const timeFactor = getTimeFactor(hourIndex);
      hourlyData[hourIndex].push(avgPerHour * timeFactor * weight);
    });
  });

  return hourlyData.map((hourValues) =>
    hourValues.reduce((acc, val) => acc + val, 0)
  );
};

const getTimeFactor = (hour: number): number => {
  if (hour >= 6 && hour < 9) return 1.8;
  if (hour >= 9 && hour < 12) return 1.5;
  if (hour >= 12 && hour < 14) return 1.2;
  if (hour >= 14 && hour < 18) return 1.4;
  if (hour >= 18 && hour < 22) return 1.6;
  if (hour >= 22 || hour < 6) return 0.3;
  return 1.0;
};

export const adjustWithSchedule = (
  basePrediction: number[],
  schedules: FlightSchedule[]
): number[] => {
  const adjustedPrediction = [...basePrediction];

  schedules.forEach((schedule) => {
    const scheduleHour = getHourFromDate(schedule.time);
    const adjustmentFactor = schedule.type === 'flight' ? 1.3 : 1.1;
    const additionalPassengers = Math.floor(schedule.passengerCount * 0.8);
    adjustedPrediction[scheduleHour] += additionalPassengers;

    const prevHour = scheduleHour - 1 >= 0 ? scheduleHour - 1 : null;
    const nextHour = scheduleHour + 1 < 24 ? scheduleHour + 1 : null;

    if (prevHour !== null) {
      adjustedPrediction[prevHour] += Math.floor(additionalPassengers * 0.3);
    }
    if (nextHour !== null) {
      adjustedPrediction[nextHour] += Math.floor(additionalPassengers * 0.2);
    }

    adjustedPrediction[scheduleHour] *= adjustmentFactor;
  });

  return adjustedPrediction.map((val) => Math.round(val));
};

export const calculateSuggestedWindows = (
  predictedPassengers: number,
  config: Partial<PredictionConfig> = {}
): number => {
  const fullConfig = { ...DEFAULT_CONFIG, ...config };
  const windows = Math.ceil(predictedPassengers / fullConfig.passengersPerWindow);
  return Math.max(fullConfig.minWindows, Math.min(fullConfig.maxWindows, windows));
};

export const generateFlowPrediction = (
  historicalData: DailyStatistics[],
  schedules: FlightSchedule[] = [],
  config: Partial<PredictionConfig> = {}
): FlowPrediction[] => {
  const basePrediction = calculateWeightedMovingAverage(historicalData, config);
  const adjustedPrediction = adjustWithSchedule(basePrediction, schedules);

  return timeSlots.map((time, index) => ({
    time,
    predictedPassengers: adjustedPrediction[index],
    suggestedWindows: calculateSuggestedWindows(adjustedPrediction[index], config),
  }));
};

export const getPeakHours = (
  predictions: FlowPrediction[],
  threshold: number = 100
): string[] => {
  return predictions
    .filter((p) => p.predictedPassengers >= threshold)
    .map((p) => p.time);
};

export const getPredictionSummary = (predictions: FlowPrediction[]): {
  totalPredicted: number;
  peakHour: string;
  peakPassengers: number;
  averagePassengers: number;
  totalWindowsNeeded: number;
} => {
  const totalPredicted = predictions.reduce(
    (acc, p) => acc + p.predictedPassengers,
    0
  );
  const peakPrediction = predictions.reduce(
    (max, p) =>
      p.predictedPassengers > max.predictedPassengers ? p : max,
    predictions[0]
  );
  const averagePassengers = Math.round(totalPredicted / predictions.length);
  const totalWindowsNeeded = predictions.reduce(
    (acc, p) => acc + p.suggestedWindows,
    0
  );

  return {
    totalPredicted,
    peakHour: peakPrediction.time,
    peakPassengers: peakPrediction.predictedPassengers,
    averagePassengers,
    totalWindowsNeeded,
  };
};

export const calculateConfidenceLevel = (
  historicalData: DailyStatistics[],
  predicted: number,
  actual?: number
): number => {
  if (actual === undefined) return 0.8;

  const error = Math.abs(predicted - actual) / Math.max(actual, 1);
  const baseConfidence = Math.max(0, 1 - error);
  const dataBonus = Math.min(0.2, historicalData.length * 0.02);

  return Math.min(1, baseConfidence + dataBonus);
};
