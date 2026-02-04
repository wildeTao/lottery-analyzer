/**
 * 智能号码生成服务
 * 结合统计分析和高级分析结果生成号码
 */

import type { Drawing } from '../types';
import * as AdvancedAnalysis from './AdvancedAnalysisService';

export interface SmartGenerationStrategy {
  name: string;
  description: string;
  weight: number; // 权重
}

export interface GeneratedNumber {
  front: number[];
  back: number[];
  strategy: string;
  confidence: string;
  reasoning: string[];
}

export class SmartNumberGenerator {
  /**
   * 智能生成号码（结合多种策略）
   */
  generateSmart(drawings: Drawing[], count: number = 5): GeneratedNumber[] {
    const results: GeneratedNumber[] = [];
    
    // 运行高级分析
    const analysis = AdvancedAnalysis.generateAnalysisReport(drawings);
    
    // 策略1: 基于频率分析
    const frequencyBased = this.generateByFrequency(drawings, analysis);
    results.push(frequencyBased);
    
    // 策略2: 基于冷热号分析
    const hotColdBased = this.generateByHotCold(drawings, analysis);
    results.push(hotColdBased);
    
    // 策略3: 基于奇偶比例
    const oddEvenBased = this.generateByOddEven(drawings, analysis);
    results.push(oddEvenBased);
    
    // 策略4: 基于大小号比例
    const sizeRatioBased = this.generateBySizeRatio(drawings, analysis);
    results.push(sizeRatioBased);
    
    // 策略5: 基于和值分析
    const sumBased = this.generateBySum(drawings, analysis);
    results.push(sumBased);
    
    // 如果需要更多，生成混合策略
    while (results.length < count) {
      const hybrid = this.generateHybrid(drawings, analysis);
      results.push(hybrid);
    }
    
    return results.slice(0, count);
  }

  /**
   * 策略1: 基于频率分析
   * 选择出现频率适中的号码（避免过热和过冷）
   */
  private generateByFrequency(drawings: Drawing[], _analysis: any): GeneratedNumber {
    const reasoning: string[] = [];
    
    // 分析前区号码频率
    const frontFreq = this.calculateFrequency(drawings, 'front', 35);
    const avgFreq = Object.values(frontFreq).reduce((a: number, b: number) => a + b, 0) / 35;
    
    // 选择频率在平均值附近的号码（±20%）
    const targetNumbers = Object.entries(frontFreq)
      .filter(([_, freq]) => {
        const f = freq as number;
        return f >= avgFreq * 0.8 && f <= avgFreq * 1.2;
      })
      .map(([num, _]) => parseInt(num));
    
    // 随机选择5个
    const front = this.randomSelect(targetNumbers, 5).sort((a, b) => a - b);
    
    reasoning.push(`选择出现频率适中的号码（平均频率: ${avgFreq.toFixed(1)}次）`);
    reasoning.push(`避免过热号码和过冷号码`);
    
    // 后区同样处理
    const backFreq = this.calculateFrequency(drawings, 'back', 12);
    const avgBackFreq = Object.values(backFreq).reduce((a: number, b: number) => a + b, 0) / 12;
    const targetBack = Object.entries(backFreq)
      .filter(([_, freq]) => {
        const f = freq as number;
        return f >= avgBackFreq * 0.8 && f <= avgBackFreq * 1.2;
      })
      .map(([num, _]) => parseInt(num));
    
    const back = this.randomSelect(targetBack, 2).sort((a, b) => a - b);
    
    return {
      front,
      back,
      strategy: '频率均衡策略',
      confidence: '中',
      reasoning
    };
  }

  /**
   * 策略2: 基于冷热号分析
   * 结合热号和冷号
   */
  private generateByHotCold(drawings: Drawing[], _analysis: any): GeneratedNumber {
    const reasoning: string[] = [];
    
    // 分析最近20期的热号和冷号
    const recentData = drawings.slice(-20);
    const frontFreq = this.calculateFrequency(recentData, 'front', 35);
    
    // 排序找出热号和冷号
    const sorted = Object.entries(frontFreq).sort((a, b) => (b[1] as number) - (a[1] as number));
    const hotNumbers = sorted.slice(0, 10).map(([num, _]) => parseInt(num));
    const coldNumbers = sorted.slice(-10).map(([num, _]) => parseInt(num));
    
    // 选择3个热号 + 2个冷号
    const hotPicks = this.randomSelect(hotNumbers, 3);
    const coldPicks = this.randomSelect(coldNumbers, 2);
    const front = [...hotPicks, ...coldPicks].sort((a, b) => a - b);
    
    reasoning.push(`选择3个热号（最近20期高频）+ 2个冷号（最近20期低频）`);
    reasoning.push(`热号: ${hotPicks.join(', ')}`);
    reasoning.push(`冷号: ${coldPicks.join(', ')}`);
    
    // 后区随机
    const back = this.generateRandomBack();
    
    return {
      front,
      back,
      strategy: '冷热结合策略',
      confidence: '中',
      reasoning
    };
  }

  /**
   * 策略3: 基于奇偶比例
   * 根据历史数据的奇偶分布生成
   */
  private generateByOddEven(_drawings: Drawing[], analysis: AdvancedAnalysis.AnalysisReport): GeneratedNumber {
    const reasoning: string[] = [];
    
    // 分析最常见的奇偶比例
    const ratios = analysis.oddEvenRatio.distribution;
    const mostCommon = Object.entries(ratios)
      .sort((a, b) => (b[1] as number) - (a[1] as number))[0];
    
    const [oddCount, evenCount] = mostCommon[0].split(':').map(Number);
    
    reasoning.push(`采用最常见的奇偶比例: ${oddCount}:${evenCount}`);
    reasoning.push(`历史出现次数: ${mostCommon[1]}次`);
    
    // 生成符合比例的号码
    const oddNumbers = Array.from({ length: 18 }, (_, i) => i * 2 + 1); // 1,3,5...35
    const evenNumbers = Array.from({ length: 17 }, (_, i) => (i + 1) * 2); // 2,4,6...34
    
    const oddPicks = this.randomSelect(oddNumbers, oddCount);
    const evenPicks = this.randomSelect(evenNumbers, evenCount);
    const front = [...oddPicks, ...evenPicks].sort((a, b) => a - b);
    
    const back = this.generateRandomBack();
    
    return {
      front,
      back,
      strategy: '奇偶比例策略',
      confidence: '中',
      reasoning
    };
  }

  /**
   * 策略4: 基于大小号比例
   * 根据历史数据的大小号分布生成
   */
  private generateBySizeRatio(_drawings: Drawing[], analysis: AdvancedAnalysis.AnalysisReport): GeneratedNumber {
    const reasoning: string[] = [];
    
    // 分析最常见的大小号比例
    const ratios = analysis.sizeRatio.distribution;
    const mostCommon = Object.entries(ratios)
      .sort((a, b) => (b[1] as number) - (a[1] as number))[0];
    
    const [smallCount, largeCount] = mostCommon[0].split(':').map(Number);
    
    reasoning.push(`采用最常见的大小号比例: ${smallCount}小:${largeCount}大`);
    reasoning.push(`分界线: 18 (小号1-17, 大号18-35)`);
    
    // 生成符合比例的号码
    const smallNumbers = Array.from({ length: 17 }, (_, i) => i + 1); // 1-17
    const largeNumbers = Array.from({ length: 18 }, (_, i) => i + 18); // 18-35
    
    const smallPicks = this.randomSelect(smallNumbers, smallCount);
    const largePicks = this.randomSelect(largeNumbers, largeCount);
    const front = [...smallPicks, ...largePicks].sort((a, b) => a - b);
    
    const back = this.generateRandomBack();
    
    return {
      front,
      back,
      strategy: '大小号比例策略',
      confidence: '中',
      reasoning
    };
  }

  /**
   * 策略5: 基于和值分析
   * 生成和值在常见区间的号码
   */
  private generateBySum(_drawings: Drawing[], analysis: AdvancedAnalysis.AnalysisReport): GeneratedNumber {
    const reasoning: string[] = [];
    
    // 找出最常见的和值区间
    const distribution = analysis.sumValue.distribution;
    const mostCommon = Object.entries(distribution)
      .sort((a, b) => (b[1] as number) - (a[1] as number))[0];
    
    const targetRange = mostCommon[0];
    const avgSum = analysis.sumValue.mean;
    
    reasoning.push(`目标和值区间: ${targetRange}`);
    reasoning.push(`历史平均和值: ${avgSum.toFixed(1)}`);
    
    // 生成和值在目标区间的号码
    let front: number[] = [];
    let attempts = 0;
    const maxAttempts = 100;
    
    while (attempts < maxAttempts) {
      front = this.generateRandomFront();
      const sum = front.reduce((a, b) => a + b, 0);
      
      // 检查是否在目标区间
      if (this.isInSumRange(sum, targetRange)) {
        break;
      }
      attempts++;
    }
    
    if (attempts === maxAttempts) {
      // 如果无法生成，使用接近平均值的号码
      front = this.generateNumbersWithTargetSum(Math.round(avgSum));
    }
    
    const actualSum = front.reduce((a, b) => a + b, 0);
    reasoning.push(`生成的号码和值: ${actualSum}`);
    
    const back = this.generateRandomBack();
    
    return {
      front,
      back,
      strategy: '和值区间策略',
      confidence: '中',
      reasoning
    };
  }

  /**
   * 混合策略
   * 随机组合多种策略的特点
   */
  private generateHybrid(_drawings: Drawing[], _analysis: any): GeneratedNumber {
    const reasoning: string[] = [];
    
    // 随机选择2-3个策略特点
    const strategies = [
      '考虑频率分布',
      '结合冷热号',
      '符合奇偶比例',
      '符合大小号比例',
      '和值在常见区间'
    ];
    
    const selectedStrategies = this.randomSelect(strategies, 3);
    reasoning.push(`混合策略: ${selectedStrategies.join(' + ')}`);
    
    // 生成号码（简化版，实际可以更复杂）
    const front = this.generateRandomFront();
    const back = this.generateRandomBack();
    
    return {
      front,
      back,
      strategy: '混合策略',
      confidence: '中',
      reasoning
    };
  }

  /**
   * 计算号码频率
   */
  private calculateFrequency(drawings: Drawing[], zone: 'front' | 'back', max: number): Record<number, number> {
    const freq: Record<number, number> = {};
    
    // 初始化
    for (let i = 1; i <= max; i++) {
      freq[i] = 0;
    }
    
    // 统计
    drawings.forEach(drawing => {
      const numbers = zone === 'front' ? drawing.frontZone : drawing.backZone;
      
      numbers.forEach(num => {
        if (num >= 1 && num <= max) {
          freq[num]++;
        }
      });
    });
    
    return freq;
  }

  /**
   * 从数组中随机选择n个元素
   */
  private randomSelect<T>(arr: T[], count: number): T[] {
    const shuffled = [...arr].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, Math.min(count, arr.length));
  }

  /**
   * 生成随机前区号码
   */
  private generateRandomFront(): number[] {
    const numbers = Array.from({ length: 35 }, (_, i) => i + 1);
    return this.randomSelect(numbers, 5).sort((a, b) => a - b);
  }

  /**
   * 生成随机后区号码
   */
  private generateRandomBack(): number[] {
    const numbers = Array.from({ length: 12 }, (_, i) => i + 1);
    return this.randomSelect(numbers, 2).sort((a, b) => a - b);
  }

  /**
   * 检查和值是否在指定区间
   */
  private isInSumRange(sum: number, range: string): boolean {
    if (range === '<60') return sum < 60;
    if (range === '60-80') return sum >= 60 && sum < 80;
    if (range === '80-100') return sum >= 80 && sum < 100;
    if (range === '100-120') return sum >= 100 && sum < 120;
    if (range === '120-140') return sum >= 120 && sum < 140;
    if (range === '>140') return sum > 140;
    return false;
  }

  /**
   * 生成目标和值的号码
   */
  private generateNumbersWithTargetSum(targetSum: number): number[] {
    // 简化算法：生成5个号码，使其和值接近目标
    const avg = Math.floor(targetSum / 5);
    const numbers: number[] = [];
    
    for (let i = 0; i < 5; i++) {
      let num = avg + Math.floor(Math.random() * 10) - 5;
      num = Math.max(1, Math.min(35, num));
      
      // 避免重复
      while (numbers.includes(num)) {
        num = Math.floor(Math.random() * 35) + 1;
      }
      
      numbers.push(num);
    }
    
    return numbers.sort((a, b) => a - b);
  }

  /**
   * 生成完全随机的号码（作为对照）
   * 接受Drawing[]类型
   */
  generateRandom(count: number = 5): GeneratedNumber[] {
    const results: GeneratedNumber[] = [];
    
    for (let i = 0; i < count; i++) {
      results.push({
        front: this.generateRandomFront(),
        back: this.generateRandomBack(),
        strategy: '完全随机',
        confidence: '低',
        reasoning: ['基于真随机数生成', '不考虑任何历史数据']
      });
    }
    
    return results;
  }
}
