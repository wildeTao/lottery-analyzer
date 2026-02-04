/**
 * StatisticsService
 * 统计分析服务，负责计算号码频率、遗漏值和分类
 */

import { Drawing, NumberStats, StatisticsPeriod } from '../types';

/**
 * 计算指定区域和周期内的号码出现频率
 * @param drawings 开奖数据数组
 * @param zone 区域类型：'front'（前区）或 'back'（后区）
 * @param period 统计周期
 * @returns 号码统计结果数组，按出现次数降序排列
 */
export function calculateFrequency(
  drawings: Drawing[],
  zone: 'front' | 'back',
  period: StatisticsPeriod
): NumberStats[] {
  // 根据周期筛选数据
  const filteredDrawings = filterByPeriod(drawings, period);
  
  if (filteredDrawings.length === 0) {
    return [];
  }

  // 确定号码范围
  const maxNumber = zone === 'front' ? 35 : 12;
  
  // 初始化频率统计对象
  const frequencyMap = new Map<number, number>();
  const lastAppearanceMap = new Map<number, number>();
  
  // 初始化所有可能的号码
  for (let i = 1; i <= maxNumber; i++) {
    frequencyMap.set(i, 0);
    lastAppearanceMap.set(i, filteredDrawings.length); // 初始化为最大遗漏值
  }
  
  // 统计每个号码的出现次数和最后出现位置
  filteredDrawings.forEach((drawing, index) => {
    const numbers = zone === 'front' ? drawing.frontZone : drawing.backZone;
    numbers.forEach(num => {
      frequencyMap.set(num, (frequencyMap.get(num) || 0) + 1);
      lastAppearanceMap.set(num, index); // 记录最后出现的位置
    });
  });
  
  // 计算遗漏值（距上次出现的期数）
  const totalDrawings = filteredDrawings.length;
  
  // 构建统计结果
  const stats: NumberStats[] = [];
  for (let i = 1; i <= maxNumber; i++) {
    const count = frequencyMap.get(i) || 0;
    const rate = totalDrawings > 0 ? (count / totalDrawings) * 100 : 0;
    const lastIndex = lastAppearanceMap.get(i);
    
    // 计算遗漏值：如果号码从未出现，遗漏值为总期数；否则为距上次出现的期数
    let lastAppearance: number;
    if (lastIndex === undefined || lastIndex === totalDrawings) {
      // 号码从未出现
      lastAppearance = totalDrawings;
    } else {
      // 号码出现过，计算距上次出现的期数
      lastAppearance = totalDrawings - lastIndex - 1;
    }
    
    stats.push({
      number: i,
      count,
      rate: parseFloat(rate.toFixed(2)),
      category: 'warm', // 临时值，稍后分类
      lastAppearance
    });
  }
  
  // 按出现次数降序排序
  stats.sort((a, b) => b.count - a.count);
  
  // 分类号码
  const categorized = categorizeNumbers(stats);
  
  return categorized;
}

/**
 * 计算指定号码的遗漏值趋势
 * @param drawings 开奖数据数组
 * @param number 要查询的号码
 * @param zone 区域类型：'front'（前区）或 'back'（后区）
 * @returns 遗漏值数组，每个元素表示该期该号码的遗漏值
 */
export function calculateMissingValues(
  drawings: Drawing[],
  number: number,
  zone: 'front' | 'back'
): number[] {
  const missingValues: number[] = [];
  let currentMissing = 0;
  
  drawings.forEach(drawing => {
    const numbers = zone === 'front' ? drawing.frontZone : drawing.backZone;
    
    if (numbers.includes(number)) {
      // 号码出现，该期遗漏值为0
      missingValues.push(0);
      currentMissing = 0;
    } else {
      // 号码未出现，遗漏值增加
      currentMissing++;
      missingValues.push(currentMissing);
    }
  });
  
  return missingValues;
}

/**
 * 将号码统计结果分类为热号、温号、冷号
 * @param stats 号码统计结果数组
 * @returns 分类后的统计结果数组
 */
export function categorizeNumbers(stats: NumberStats[]): NumberStats[] {
  if (stats.length === 0) {
    return [];
  }
  
  // 复制数组以避免修改原数组
  const sortedStats = [...stats].sort((a, b) => b.count - a.count);
  
  // 计算分类阈值
  // 热号：前30%
  // 冷号：后30%
  // 温号：中间40%
  const hotThreshold = Math.ceil(sortedStats.length * 0.3);
  const coldThreshold = Math.floor(sortedStats.length * 0.7);
  
  return sortedStats.map((stat, index) => {
    let category: 'hot' | 'warm' | 'cold';
    
    if (index < hotThreshold) {
      category = 'hot';
    } else if (index >= coldThreshold) {
      category = 'cold';
    } else {
      category = 'warm';
    }
    
    return {
      ...stat,
      category
    };
  });
}

/**
 * 根据统计周期筛选开奖数据
 * @param drawings 开奖数据数组
 * @param period 统计周期
 * @returns 筛选后的开奖数据数组
 */
function filterByPeriod(
  drawings: Drawing[],
  period: StatisticsPeriod
): Drawing[] {
  if (period === 'all') {
    return drawings;
  }
  
  const periodMap = {
    last30: 30,
    last60: 60,
    last90: 90
  };
  
  const limit = periodMap[period];
  return drawings.slice(-limit);
}
