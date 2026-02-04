/**
 * AdvancedAnalysisService
 * 高级统计分析服务
 */

import { Drawing } from '../types';

/**
 * 卡方检验结果
 */
export interface ChiSquareResult {
  chi2: number;
  pValue: number;
  isRandom: boolean;
  sampleSize: number;
}

/**
 * 连号分析结果
 */
export interface ConsecutiveResult {
  distribution: { [key: number]: number };
  average: number;
  totalDraws: number;
}

/**
 * 比例分析结果
 */
export interface RatioResult {
  distribution: { [key: string]: number };
  totalDraws: number;
}

/**
 * 和值分析结果
 */
export interface SumValueResult {
  min: number;
  max: number;
  mean: number;
  median: number;
  std: number;
  theoreticalMean: number;
  distribution: { [key: string]: number };
}

/**
 * AC值分析结果
 */
export interface ACValueResult {
  min: number;
  max: number;
  mean: number;
  median: number;
  std: number;
  distribution: { [key: number]: number };
}

/**
 * 完整分析报告
 */
export interface AnalysisReport {
  chiSquareTest: {
    front: ChiSquareResult;
    back: ChiSquareResult;
  };
  consecutiveNumbers: ConsecutiveResult;
  oddEvenRatio: RatioResult;
  sizeRatio: RatioResult;
  sumValue: SumValueResult;
  acValue: ACValueResult;
}

/**
 * 卡方检验
 */
export function chiSquareTest(drawings: Drawing[]): { front: ChiSquareResult; back: ChiSquareResult } {
  // 前区卡方检验
  const frontNumbers: number[] = [];
  drawings.forEach(d => frontNumbers.push(...d.frontZone));
  
  const frontCounts = new Array(35).fill(0);
  frontNumbers.forEach(n => frontCounts[n - 1]++);
  
  const expectedFreq = frontNumbers.length / 35;
  let chi2Front = 0;
  frontCounts.forEach(count => {
    chi2Front += Math.pow(count - expectedFreq, 2) / expectedFreq;
  });
  
  // 简化的P值计算（自由度34）
  const pValueFront = 1 - chiSquareCDF(chi2Front, 34);
  
  // 后区卡方检验
  const backNumbers: number[] = [];
  drawings.forEach(d => backNumbers.push(...d.backZone));
  
  const backCounts = new Array(12).fill(0);
  backNumbers.forEach(n => backCounts[n - 1]++);
  
  const expectedFreqBack = backNumbers.length / 12;
  let chi2Back = 0;
  backCounts.forEach(count => {
    chi2Back += Math.pow(count - expectedFreqBack, 2) / expectedFreqBack;
  });
  
  const pValueBack = 1 - chiSquareCDF(chi2Back, 11);
  
  return {
    front: {
      chi2: chi2Front,
      pValue: pValueFront,
      isRandom: pValueFront > 0.05,
      sampleSize: frontNumbers.length
    },
    back: {
      chi2: chi2Back,
      pValue: pValueBack,
      isRandom: pValueBack > 0.05,
      sampleSize: backNumbers.length
    }
  };
}

/**
 * 简化的卡方分布累积分布函数
 */
function chiSquareCDF(x: number, df: number): number {
  // 使用近似公式
  if (x <= 0) return 0;
  if (x > 1000) return 1;
  
  // Wilson-Hilferty近似
  const z = Math.pow(x / df, 1/3) - (1 - 2/(9*df)) / Math.sqrt(2/(9*df));
  return normalCDF(z);
}

/**
 * 标准正态分布累积分布函数
 */
function normalCDF(x: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(x));
  const d = 0.3989423 * Math.exp(-x * x / 2);
  const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return x > 0 ? 1 - p : p;
}

/**
 * 连号分析
 */
export function analyzeConsecutiveNumbers(drawings: Drawing[]): ConsecutiveResult {
  const distribution: { [key: number]: number } = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0 };
  
  drawings.forEach(drawing => {
    const sorted = [...drawing.frontZone].sort((a, b) => a - b);
    let consecutive = 0;
    
    for (let i = 0; i < sorted.length - 1; i++) {
      if (sorted[i + 1] - sorted[i] === 1) {
        consecutive++;
      }
    }
    
    distribution[consecutive]++;
  });
  
  const average = Object.entries(distribution).reduce((sum, [count, freq]) => 
    sum + parseInt(count) * freq, 0) / drawings.length;
  
  return {
    distribution,
    average,
    totalDraws: drawings.length
  };
}

/**
 * 奇偶比例分析
 */
export function analyzeOddEvenRatio(drawings: Drawing[]): RatioResult {
  const distribution: { [key: string]: number } = {};
  
  drawings.forEach(drawing => {
    const oddCount = drawing.frontZone.filter(n => n % 2 === 1).length;
    const evenCount = 5 - oddCount;
    const ratio = `${oddCount}:${evenCount}`;
    
    distribution[ratio] = (distribution[ratio] || 0) + 1;
  });
  
  return {
    distribution,
    totalDraws: drawings.length
  };
}

/**
 * 大小号分析
 */
export function analyzeSizeRatio(drawings: Drawing[]): RatioResult {
  const distribution: { [key: string]: number } = {};
  const boundary = 18; // 1-17为小号，18-35为大号
  
  drawings.forEach(drawing => {
    const smallCount = drawing.frontZone.filter(n => n <= boundary).length;
    const largeCount = 5 - smallCount;
    const ratio = `${smallCount}:${largeCount}`;
    
    distribution[ratio] = (distribution[ratio] || 0) + 1;
  });
  
  return {
    distribution,
    totalDraws: drawings.length
  };
}

/**
 * 和值分析
 */
export function analyzeSumValue(drawings: Drawing[]): SumValueResult {
  const sums = drawings.map(d => d.frontZone.reduce((a, b) => a + b, 0));
  
  const min = Math.min(...sums);
  const max = Math.max(...sums);
  const mean = sums.reduce((a, b) => a + b, 0) / sums.length;
  const sortedSums = [...sums].sort((a, b) => a - b);
  const median = sortedSums[Math.floor(sortedSums.length / 2)];
  
  // 标准差
  const variance = sums.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / sums.length;
  const std = Math.sqrt(variance);
  
  const theoreticalMean = (1 + 35) / 2 * 5;
  
  // 和值区间分布
  const distribution: { [key: string]: number } = {
    '<60': 0,
    '60-80': 0,
    '80-100': 0,
    '100-120': 0,
    '120-140': 0,
    '>140': 0
  };
  
  sums.forEach(sum => {
    if (sum < 60) distribution['<60']++;
    else if (sum < 80) distribution['60-80']++;
    else if (sum < 100) distribution['80-100']++;
    else if (sum < 120) distribution['100-120']++;
    else if (sum < 140) distribution['120-140']++;
    else distribution['>140']++;
  });
  
  return {
    min,
    max,
    mean,
    median,
    std,
    theoreticalMean,
    distribution
  };
}

/**
 * AC值分析
 */
export function analyzeACValue(drawings: Drawing[]): ACValueResult {
  const acValues: number[] = [];
  
  drawings.forEach(drawing => {
    const sorted = [...drawing.frontZone].sort((a, b) => a - b);
    const diffs = new Set<number>();
    
    for (let i = 0; i < sorted.length; i++) {
      for (let j = i + 1; j < sorted.length; j++) {
        diffs.add(Math.abs(sorted[i] - sorted[j]));
      }
    }
    
    const ac = diffs.size - 4;
    acValues.push(ac);
  });
  
  const min = Math.min(...acValues);
  const max = Math.max(...acValues);
  const mean = acValues.reduce((a, b) => a + b, 0) / acValues.length;
  const sortedAC = [...acValues].sort((a, b) => a - b);
  const median = sortedAC[Math.floor(sortedAC.length / 2)];
  
  const variance = acValues.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / acValues.length;
  const std = Math.sqrt(variance);
  
  // AC值分布
  const distribution: { [key: number]: number } = {};
  acValues.forEach(ac => {
    distribution[ac] = (distribution[ac] || 0) + 1;
  });
  
  return {
    min,
    max,
    mean,
    median,
    std,
    distribution
  };
}

/**
 * 生成完整分析报告
 */
export function generateAnalysisReport(drawings: Drawing[]): AnalysisReport {
  return {
    chiSquareTest: chiSquareTest(drawings),
    consecutiveNumbers: analyzeConsecutiveNumbers(drawings),
    oddEvenRatio: analyzeOddEvenRatio(drawings),
    sizeRatio: analyzeSizeRatio(drawings),
    sumValue: analyzeSumValue(drawings),
    acValue: analyzeACValue(drawings)
  };
}
