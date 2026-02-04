/**
 * CSVParser 测试
 * 包含属性测试和单元测试
 */

import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { parseCSV, exportToCSV } from './CSVParser';
import { NumberStats } from '../types';

describe('CSVParser', () => {
  describe('属性测试', () => {
    // Feature: lottery-analyzer, Property 11: CSV导出格式正确性
    // **验证需求: 8.1**
    it('属性 11: 对于任何NumberStats数组，导出为CSV后每行应包含正确的字段且可被正确解析', () => {
      // 生成有效的NumberStats数组
      const numberStatsArbitrary = fc.array(
        fc.record({
          number: fc.integer({ min: 1, max: 35 }),
          count: fc.integer({ min: 0, max: 100 }),
          rate: fc.float({ min: 0, max: 100, noNaN: true }),
          category: fc.constantFrom('hot' as const, 'warm' as const, 'cold' as const),
          lastAppearance: fc.integer({ min: 0, max: 100 })
        }),
        { minLength: 1, maxLength: 35 }
      );

      fc.assert(
        fc.property(numberStatsArbitrary, fc.constantFrom('front' as const, 'back' as const), (stats, zone) => {
          // 导出为CSV
          const csv = exportToCSV(stats, zone);
          
          // 验证CSV格式
          const lines = csv.split('\n');
          
          // 应该有标题行 + 数据行
          expect(lines.length).toBe(stats.length + 1);
          
          // 验证标题行
          const header = lines[0];
          expect(header).toBe('号码,出现次数,出现率(%),分类,距上次出现期数');
          
          // 验证每一行数据
          for (let i = 0; i < stats.length; i++) {
            const dataLine = lines[i + 1];
            const fields = dataLine.split(',');
            
            // 应该有5个字段
            expect(fields.length).toBe(5);
            
            // 验证字段内容
            const stat = stats[i];
            expect(fields[0]).toBe(stat.number.toString());
            expect(fields[1]).toBe(stat.count.toString());
            expect(fields[2]).toBe(stat.rate.toFixed(2));
            
            const expectedCategory = stat.category === 'hot' ? '热号' : 
                                    stat.category === 'warm' ? '温号' : '冷号';
            expect(fields[3]).toBe(expectedCategory);
            expect(fields[4]).toBe(stat.lastAppearance.toString());
          }
        }),
        { numRuns: 100 }
      );
    });
  });

  describe('单元测试', () => {
    describe('parseCSV', () => {
      it('应该正确解析有效的CSV内容', () => {
        const csv = '2024001,2024-01-01,1,5,12,23,35,3,8\n2024002,2024-01-03,2,8,15,28,33,5,11';
        const drawings = parseCSV(csv);

        expect(drawings).toHaveLength(2);
        expect(drawings[0]).toEqual({
          id: '2024001',
          date: '2024-01-01',
          frontZone: [1, 5, 12, 23, 35],
          backZone: [3, 8]
        });
        expect(drawings[1]).toEqual({
          id: '2024002',
          date: '2024-01-03',
          frontZone: [2, 8, 15, 28, 33],
          backZone: [5, 11]
        });
      });

      it('应该跳过空行', () => {
        const csv = '2024001,2024-01-01,1,5,12,23,35,3,8\n\n2024002,2024-01-03,2,8,15,28,33,5,11';
        const drawings = parseCSV(csv);

        expect(drawings).toHaveLength(2);
      });

      it('应该在CSV格式错误时抛出错误', () => {
        const invalidCSV = '2024001,2024-01-01,1,5,12';
        
        expect(() => parseCSV(invalidCSV)).toThrow('CSV格式错误');
      });

      it('应该在文件为空时抛出错误', () => {
        expect(() => parseCSV('')).toThrow('文件内容为空');
        expect(() => parseCSV('   ')).toThrow('文件内容为空');
      });

      it('应该在期号格式错误时抛出错误', () => {
        const invalidCSV = 'ABC,2024-01-01,1,5,12,23,35,3,8';
        
        expect(() => parseCSV(invalidCSV)).toThrow('期号格式无效');
      });

      it('应该在日期格式错误时抛出错误', () => {
        const invalidCSV = '2024001,01-01-2024,1,5,12,23,35,3,8';
        
        expect(() => parseCSV(invalidCSV)).toThrow('日期格式无效');
      });

      it('应该在前区号码超出范围时抛出错误', () => {
        const invalidCSV = '2024001,2024-01-01,1,5,12,23,40,3,8';
        
        expect(() => parseCSV(invalidCSV)).toThrow('前区号码应在1-35范围内');
      });

      it('应该在后区号码超出范围时抛出错误', () => {
        const invalidCSV = '2024001,2024-01-01,1,5,12,23,35,3,15';
        
        expect(() => parseCSV(invalidCSV)).toThrow('后区号码应在1-12范围内');
      });

      it('应该在前区号码重复时抛出错误', () => {
        const invalidCSV = '2024001,2024-01-01,1,5,5,23,35,3,8';
        
        expect(() => parseCSV(invalidCSV)).toThrow('前区号码不能重复');
      });

      it('应该在后区号码重复时抛出错误', () => {
        const invalidCSV = '2024001,2024-01-01,1,5,12,23,35,3,3';
        
        expect(() => parseCSV(invalidCSV)).toThrow('后区号码不能重复');
      });

      it('应该处理包含特殊字符的CSV（空格）', () => {
        const csv = ' 2024001 , 2024-01-01 , 1 , 5 , 12 , 23 , 35 , 3 , 8 ';
        const drawings = parseCSV(csv);

        expect(drawings).toHaveLength(1);
        expect(drawings[0].frontZone).toEqual([1, 5, 12, 23, 35]);
      });
    });

    describe('exportToCSV', () => {
      it('应该正确导出统计结果为CSV格式', () => {
        const stats: NumberStats[] = [
          { number: 1, count: 10, rate: 20.5, category: 'hot', lastAppearance: 2 },
          { number: 2, count: 5, rate: 10.2, category: 'warm', lastAppearance: 5 },
          { number: 3, count: 2, rate: 4.1, category: 'cold', lastAppearance: 15 }
        ];

        const csv = exportToCSV(stats, 'front');
        const lines = csv.split('\n');

        expect(lines[0]).toBe('号码,出现次数,出现率(%),分类,距上次出现期数');
        expect(lines[1]).toBe('1,10,20.50,热号,2');
        expect(lines[2]).toBe('2,5,10.20,温号,5');
        expect(lines[3]).toBe('3,2,4.10,冷号,15');
      });

      it('应该正确处理空数组', () => {
        const csv = exportToCSV([], 'front');
        const lines = csv.split('\n');

        expect(lines).toHaveLength(1);
        expect(lines[0]).toBe('号码,出现次数,出现率(%),分类,距上次出现期数');
      });

      it('应该正确格式化小数位数', () => {
        const stats: NumberStats[] = [
          { number: 1, count: 10, rate: 20.123456, category: 'hot', lastAppearance: 2 }
        ];

        const csv = exportToCSV(stats, 'front');
        const lines = csv.split('\n');

        expect(lines[1]).toContain('20.12'); // 保留两位小数
      });

      it('应该正确翻译分类为中文', () => {
        const stats: NumberStats[] = [
          { number: 1, count: 10, rate: 20, category: 'hot', lastAppearance: 2 },
          { number: 2, count: 5, rate: 10, category: 'warm', lastAppearance: 5 },
          { number: 3, count: 2, rate: 4, category: 'cold', lastAppearance: 15 }
        ];

        const csv = exportToCSV(stats, 'front');

        expect(csv).toContain('热号');
        expect(csv).toContain('温号');
        expect(csv).toContain('冷号');
      });
    });
  });

});

