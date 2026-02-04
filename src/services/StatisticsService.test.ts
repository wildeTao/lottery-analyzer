/**
 * StatisticsService 测试
 * 包含属性测试和单元测试
 */

import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import {
  calculateFrequency,
  calculateMissingValues,
  categorizeNumbers
} from './StatisticsService';
import { Drawing, NumberStats, StatisticsPeriod } from '../types';

// ============================================================================
// 属性测试
// ============================================================================

describe('StatisticsService - Property Tests', () => {
  // Feature: lottery-analyzer, Property 4: 频率计算正确性
  // **验证需求: 2.1**
  it('Property 4: 频率计算正确性 - 计算出的号码频率应该等于该号码在指定周期内实际出现的次数', () => {
    // 生成有效的 Drawing 数组
    const drawingArbitrary = fc.array(
      fc.record({
        id: fc.integer({ min: 2024001, max: 2024999 }).map(n => n.toString()),
        date: fc.integer({ min: 1, max: 365 }).map(day => {
          const date = new Date(2024, 0, day);
          return date.toISOString().split('T')[0];
        }),
        frontZone: fc.uniqueArray(fc.integer({ min: 1, max: 35 }), { 
          minLength: 5, 
          maxLength: 5 
        }).map(arr => arr.sort((a, b) => a - b)),
        backZone: fc.uniqueArray(fc.integer({ min: 1, max: 12 }), { 
          minLength: 2, 
          maxLength: 2 
        }).map(arr => arr.sort((a, b) => a - b))
      }),
      { minLength: 1, maxLength: 100 }
    );

    const periodArbitrary = fc.constantFrom<StatisticsPeriod>(
      'last30', 'last60', 'last90', 'all'
    );

    const zoneArbitrary = fc.constantFrom<'front' | 'back'>('front', 'back');

    fc.assert(
      fc.property(drawingArbitrary, zoneArbitrary, periodArbitrary, (drawings, zone, period) => {
        const stats = calculateFrequency(drawings, zone, period);
        
        // 根据周期筛选数据
        let filteredDrawings = drawings;
        if (period !== 'all') {
          const periodMap = { last30: 30, last60: 60, last90: 90 };
          const limit = periodMap[period];
          filteredDrawings = drawings.slice(-limit);
        }
        
        // 验证每个号码的频率是否正确
        stats.forEach(stat => {
          // 手动计算该号码的实际出现次数
          const actualCount = filteredDrawings.reduce((count, drawing) => {
            const numbers = zone === 'front' ? drawing.frontZone : drawing.backZone;
            return count + (numbers.includes(stat.number) ? 1 : 0);
          }, 0);
          
          // 验证计算的频率与实际出现次数相等
          expect(stat.count).toBe(actualCount);
          
          // 验证出现率计算正确
          const expectedRate = filteredDrawings.length > 0 
            ? parseFloat(((actualCount / filteredDrawings.length) * 100).toFixed(2))
            : 0;
          expect(stat.rate).toBe(expectedRate);
        });
      }),
      { numRuns: 100 }
    );
  });

  // Feature: lottery-analyzer, Property 5: 统计结果排序不变性
  // **验证需求: 2.2, 2.3**
  it('Property 5: 统计结果排序不变性 - 统计结果应该按出现次数严格降序排列', () => {
    // 生成有效的 Drawing 数组
    const drawingArbitrary = fc.array(
      fc.record({
        id: fc.integer({ min: 2024001, max: 2024999 }).map(n => n.toString()),
        date: fc.integer({ min: 1, max: 365 }).map(day => {
          const date = new Date(2024, 0, day);
          return date.toISOString().split('T')[0];
        }),
        frontZone: fc.uniqueArray(fc.integer({ min: 1, max: 35 }), { 
          minLength: 5, 
          maxLength: 5 
        }).map(arr => arr.sort((a, b) => a - b)),
        backZone: fc.uniqueArray(fc.integer({ min: 1, max: 12 }), { 
          minLength: 2, 
          maxLength: 2 
        }).map(arr => arr.sort((a, b) => a - b))
      }),
      { minLength: 1, maxLength: 100 }
    );

    const periodArbitrary = fc.constantFrom<StatisticsPeriod>(
      'last30', 'last60', 'last90', 'all'
    );

    const zoneArbitrary = fc.constantFrom<'front' | 'back'>('front', 'back');

    fc.assert(
      fc.property(drawingArbitrary, zoneArbitrary, periodArbitrary, (drawings, zone, period) => {
        const stats = calculateFrequency(drawings, zone, period);
        
        // 验证结果按出现次数降序排列
        for (let i = 0; i < stats.length - 1; i++) {
          expect(stats[i].count).toBeGreaterThanOrEqual(stats[i + 1].count);
        }
      }),
      { numRuns: 100 }
    );
  });

  // Feature: lottery-analyzer, Property 6: 统计结果完整性
  // **验证需求: 2.4**
  it('Property 6: 统计结果完整性 - 每个NumberStats对象都应该包含所有必需字段且rate计算正确', () => {
    // 生成有效的 Drawing 数组
    const drawingArbitrary = fc.array(
      fc.record({
        id: fc.integer({ min: 2024001, max: 2024999 }).map(n => n.toString()),
        date: fc.integer({ min: 1, max: 365 }).map(day => {
          const date = new Date(2024, 0, day);
          return date.toISOString().split('T')[0];
        }),
        frontZone: fc.uniqueArray(fc.integer({ min: 1, max: 35 }), { 
          minLength: 5, 
          maxLength: 5 
        }).map(arr => arr.sort((a, b) => a - b)),
        backZone: fc.uniqueArray(fc.integer({ min: 1, max: 12 }), { 
          minLength: 2, 
          maxLength: 2 
        }).map(arr => arr.sort((a, b) => a - b))
      }),
      { minLength: 1, maxLength: 100 }
    );

    const periodArbitrary = fc.constantFrom<StatisticsPeriod>(
      'last30', 'last60', 'last90', 'all'
    );

    const zoneArbitrary = fc.constantFrom<'front' | 'back'>('front', 'back');

    fc.assert(
      fc.property(drawingArbitrary, zoneArbitrary, periodArbitrary, (drawings, zone, period) => {
        const stats = calculateFrequency(drawings, zone, period);
        
        // 根据周期筛选数据
        let filteredDrawings = drawings;
        if (period !== 'all') {
          const periodMap = { last30: 30, last60: 60, last90: 90 };
          const limit = periodMap[period];
          filteredDrawings = drawings.slice(-limit);
        }
        
        const totalDrawings = filteredDrawings.length;
        
        // 验证每个统计对象的完整性
        stats.forEach(stat => {
          // 验证所有必需字段存在
          expect(stat).toHaveProperty('number');
          expect(stat).toHaveProperty('count');
          expect(stat).toHaveProperty('rate');
          expect(stat).toHaveProperty('category');
          expect(stat).toHaveProperty('lastAppearance');
          
          // 验证字段类型
          expect(typeof stat.number).toBe('number');
          expect(typeof stat.count).toBe('number');
          expect(typeof stat.rate).toBe('number');
          expect(['hot', 'warm', 'cold']).toContain(stat.category);
          expect(typeof stat.lastAppearance).toBe('number');
          
          // 验证 rate 计算正确（count / totalDrawings * 100）
          if (totalDrawings > 0) {
            const expectedRate = parseFloat(((stat.count / totalDrawings) * 100).toFixed(2));
            expect(stat.rate).toBe(expectedRate);
          } else {
            expect(stat.rate).toBe(0);
          }
          
          // 验证 count 和 lastAppearance 非负
          expect(stat.count).toBeGreaterThanOrEqual(0);
          expect(stat.lastAppearance).toBeGreaterThanOrEqual(0);
        });
      }),
      { numRuns: 100 }
    );
  });
});

// ============================================================================
// 单元测试
// ============================================================================

describe('StatisticsService - Unit Tests', () => {
  describe('calculateFrequency', () => {
    it('应该正确处理空数据集', () => {
      const emptyDrawings: Drawing[] = [];
      const stats = calculateFrequency(emptyDrawings, 'front', 'all');
      
      expect(stats).toEqual([]);
    });

    it('应该正确计算不同统计周期', () => {
      // 创建100期测试数据
      const drawings: Drawing[] = [];
      for (let i = 1; i <= 100; i++) {
        drawings.push({
          id: `2024${String(i).padStart(3, '0')}`,
          date: `2024-01-${String(i % 30 + 1).padStart(2, '0')}`,
          frontZone: [1, 2, 3, 4, 5],
          backZone: [1, 2]
        });
      }

      // 测试 last30
      const stats30 = calculateFrequency(drawings, 'front', 'last30');
      expect(stats30.length).toBeGreaterThan(0);
      // 号码1应该在最近30期中出现30次
      const num1Stats30 = stats30.find(s => s.number === 1);
      expect(num1Stats30?.count).toBe(30);

      // 测试 last60
      const stats60 = calculateFrequency(drawings, 'front', 'last60');
      const num1Stats60 = stats60.find(s => s.number === 1);
      expect(num1Stats60?.count).toBe(60);

      // 测试 last90
      const stats90 = calculateFrequency(drawings, 'front', 'last90');
      const num1Stats90 = stats90.find(s => s.number === 1);
      expect(num1Stats90?.count).toBe(90);

      // 测试 all
      const statsAll = calculateFrequency(drawings, 'front', 'all');
      const num1StatsAll = statsAll.find(s => s.number === 1);
      expect(num1StatsAll?.count).toBe(100);
    });

    it('应该正确区分前区和后区', () => {
      const drawings: Drawing[] = [
        {
          id: '2024001',
          date: '2024-01-01',
          frontZone: [1, 2, 3, 4, 5],
          backZone: [6, 7]
        }
      ];

      const frontStats = calculateFrequency(drawings, 'front', 'all');
      const backStats = calculateFrequency(drawings, 'back', 'all');

      // 前区应该有35个号码
      expect(frontStats.length).toBe(35);
      // 后区应该有12个号码
      expect(backStats.length).toBe(12);

      // 前区号码1应该出现1次
      const frontNum1 = frontStats.find(s => s.number === 1);
      expect(frontNum1?.count).toBe(1);

      // 后区号码6应该出现1次
      const backNum6 = backStats.find(s => s.number === 6);
      expect(backNum6?.count).toBe(1);

      // 前区号码6不应该出现
      const frontNum6 = frontStats.find(s => s.number === 6);
      expect(frontNum6?.count).toBe(0);
    });
  });

  describe('calculateMissingValues', () => {
    it('应该正确计算号码遗漏值', () => {
      const drawings: Drawing[] = [
        {
          id: '2024001',
          date: '2024-01-01',
          frontZone: [1, 2, 3, 4, 5],
          backZone: [1, 2]
        },
        {
          id: '2024002',
          date: '2024-01-02',
          frontZone: [6, 7, 8, 9, 10],
          backZone: [3, 4]
        },
        {
          id: '2024003',
          date: '2024-01-03',
          frontZone: [1, 11, 12, 13, 14],
          backZone: [5, 6]
        }
      ];

      const missingValues = calculateMissingValues(drawings, 1, 'front');
      
      // 号码1在第1期出现（遗漏0），第2期未出现（遗漏1），第3期出现（遗漏0）
      expect(missingValues).toEqual([0, 1, 0]);
    });

    it('应该正确处理从未出现的号码', () => {
      const drawings: Drawing[] = [
        {
          id: '2024001',
          date: '2024-01-01',
          frontZone: [1, 2, 3, 4, 5],
          backZone: [1, 2]
        },
        {
          id: '2024002',
          date: '2024-01-02',
          frontZone: [1, 2, 3, 4, 5],
          backZone: [1, 2]
        }
      ];

      const missingValues = calculateMissingValues(drawings, 35, 'front');
      
      // 号码35从未出现，遗漏值应该递增
      expect(missingValues).toEqual([1, 2]);
    });
  });

  describe('categorizeNumbers', () => {
    it('应该正确分类热号、温号、冷号', () => {
      const stats: NumberStats[] = [
        { number: 1, count: 10, rate: 10, category: 'warm', lastAppearance: 0 },
        { number: 2, count: 9, rate: 9, category: 'warm', lastAppearance: 0 },
        { number: 3, count: 8, rate: 8, category: 'warm', lastAppearance: 0 },
        { number: 4, count: 7, rate: 7, category: 'warm', lastAppearance: 0 },
        { number: 5, count: 6, rate: 6, category: 'warm', lastAppearance: 0 },
        { number: 6, count: 5, rate: 5, category: 'warm', lastAppearance: 0 },
        { number: 7, count: 4, rate: 4, category: 'warm', lastAppearance: 0 },
        { number: 8, count: 3, rate: 3, category: 'warm', lastAppearance: 0 },
        { number: 9, count: 2, rate: 2, category: 'warm', lastAppearance: 0 },
        { number: 10, count: 1, rate: 1, category: 'warm', lastAppearance: 0 }
      ];

      const categorized = categorizeNumbers(stats);

      // 前30%应该是热号（3个）
      const hotNumbers = categorized.filter(s => s.category === 'hot');
      expect(hotNumbers.length).toBe(3);
      expect(hotNumbers.map(s => s.number)).toEqual([1, 2, 3]);

      // 后30%应该是冷号（3个）
      const coldNumbers = categorized.filter(s => s.category === 'cold');
      expect(coldNumbers.length).toBe(3);
      expect(coldNumbers.map(s => s.number)).toEqual([8, 9, 10]);

      // 中间40%应该是温号（4个）
      const warmNumbers = categorized.filter(s => s.category === 'warm');
      expect(warmNumbers.length).toBe(4);
      expect(warmNumbers.map(s => s.number)).toEqual([4, 5, 6, 7]);
    });

    it('应该正确处理空数组', () => {
      const stats: NumberStats[] = [];
      const categorized = categorizeNumbers(stats);
      
      expect(categorized).toEqual([]);
    });
  });
});

