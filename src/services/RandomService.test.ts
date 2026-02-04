/**
 * RandomService 测试
 * 包含单元测试和基于属性的测试
 */

import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import {
  generateFrontZone,
  generateBackZone,
  generateLotteryNumber,
  generateMultiple
} from './RandomService';

describe('RandomService', () => {
  describe('属性测试', () => {
    // Feature: lottery-analyzer, Property 7: 随机号码生成有效性
    // 验证需求: 4.1, 4.2
    it('属性 7: 对于任何生成的LotteryNumber，前区应该包含5个不重复的1-35范围内的号码，后区应该包含2个不重复的1-12范围内的号码', () => {
      fc.assert(
        fc.property(fc.constant(null), () => {
          const lotteryNumber = generateLotteryNumber();
          
          // 验证前区
          expect(lotteryNumber.frontZone).toHaveLength(5);
          
          // 验证前区号码范围（1-35）
          lotteryNumber.frontZone.forEach(num => {
            expect(num).toBeGreaterThanOrEqual(1);
            expect(num).toBeLessThanOrEqual(35);
            expect(Number.isInteger(num)).toBe(true);
          });
          
          // 验证前区号码不重复
          const frontSet = new Set(lotteryNumber.frontZone);
          expect(frontSet.size).toBe(5);
          
          // 验证后区
          expect(lotteryNumber.backZone).toHaveLength(2);
          
          // 验证后区号码范围（1-12）
          lotteryNumber.backZone.forEach(num => {
            expect(num).toBeGreaterThanOrEqual(1);
            expect(num).toBeLessThanOrEqual(12);
            expect(Number.isInteger(num)).toBe(true);
          });
          
          // 验证后区号码不重复
          const backSet = new Set(lotteryNumber.backZone);
          expect(backSet.size).toBe(2);
        }),
        { numRuns: 100 }
      );
    });

    // Feature: lottery-analyzer, Property 8: 生成号码排序不变性
    // 验证需求: 4.3, 4.4
    it('属性 8: 对于任何生成的LotteryNumber，前区号码和后区号码都应该按升序排列', () => {
      fc.assert(
        fc.property(fc.constant(null), () => {
          const lotteryNumber = generateLotteryNumber();
          
          // 验证前区号码按升序排列
          for (let i = 0; i < lotteryNumber.frontZone.length - 1; i++) {
            expect(lotteryNumber.frontZone[i]).toBeLessThan(lotteryNumber.frontZone[i + 1]);
          }
          
          // 验证后区号码按升序排列
          for (let i = 0; i < lotteryNumber.backZone.length - 1; i++) {
            expect(lotteryNumber.backZone[i]).toBeLessThan(lotteryNumber.backZone[i + 1]);
          }
        }),
        { numRuns: 100 }
      );
    });

    // Feature: lottery-analyzer, Property 9: 批量生成数量正确性
    // 验证需求: 4.5
    it('属性 9: 对于任何批量生成请求，如果请求生成N注号码，应该返回恰好N个LotteryNumber对象', () => {
      fc.assert(
        fc.property(fc.integer({ min: 1, max: 20 }), (count) => {
          const results = generateMultiple(count);
          
          // 验证返回的数量正确
          expect(results).toHaveLength(count);
          
          // 验证每个生成的号码都是有效的
          results.forEach(lotteryNumber => {
            expect(lotteryNumber.frontZone).toHaveLength(5);
            expect(lotteryNumber.backZone).toHaveLength(2);
            
            // 验证前区号码有效性
            lotteryNumber.frontZone.forEach(num => {
              expect(num).toBeGreaterThanOrEqual(1);
              expect(num).toBeLessThanOrEqual(35);
            });
            
            // 验证后区号码有效性
            lotteryNumber.backZone.forEach(num => {
              expect(num).toBeGreaterThanOrEqual(1);
              expect(num).toBeLessThanOrEqual(12);
            });
          });
        }),
        { numRuns: 100 }
      );
    });
  });

  describe('单元测试', () => {
    it('generateFrontZone 应该生成5个号码', () => {
      const frontZone = generateFrontZone();
      expect(frontZone).toHaveLength(5);
    });

    it('generateFrontZone 生成的号码应该在1-35范围内', () => {
      const frontZone = generateFrontZone();
      frontZone.forEach(num => {
        expect(num).toBeGreaterThanOrEqual(1);
        expect(num).toBeLessThanOrEqual(35);
      });
    });

    it('generateFrontZone 生成的号码应该不重复', () => {
      const frontZone = generateFrontZone();
      const uniqueNumbers = new Set(frontZone);
      expect(uniqueNumbers.size).toBe(5);
    });

    it('generateBackZone 应该生成2个号码', () => {
      const backZone = generateBackZone();
      expect(backZone).toHaveLength(2);
    });

    it('generateBackZone 生成的号码应该在1-12范围内', () => {
      const backZone = generateBackZone();
      backZone.forEach(num => {
        expect(num).toBeGreaterThanOrEqual(1);
        expect(num).toBeLessThanOrEqual(12);
      });
    });

    it('generateBackZone 生成的号码应该不重复', () => {
      const backZone = generateBackZone();
      const uniqueNumbers = new Set(backZone);
      expect(uniqueNumbers.size).toBe(2);
    });

    it('generateLotteryNumber 应该生成完整的彩票号码', () => {
      const lotteryNumber = generateLotteryNumber();
      expect(lotteryNumber).toHaveProperty('frontZone');
      expect(lotteryNumber).toHaveProperty('backZone');
      expect(lotteryNumber.frontZone).toHaveLength(5);
      expect(lotteryNumber.backZone).toHaveLength(2);
    });
  });
});
