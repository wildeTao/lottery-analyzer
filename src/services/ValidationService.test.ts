/**
 * ValidationService 测试
 * 包含属性测试和单元测试
 */

import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import {
  validateDrawing,
  validateCSVFormat,
  validateFrontZoneNumber,
  validateBackZoneNumber
} from './ValidationService';
import type { Drawing } from '../types';

describe('ValidationService - 属性测试', () => {
  // Feature: lottery-analyzer, Property 1: CSV解析验证
  // 验证需求: 1.2, 1.3
  it('属性 1: CSV解析验证 - 对于任何有效的CSV内容，解析应该成功；对于无效的CSV，应该返回错误信息', () => {
    // 生成有效的CSV行
    const validCSVLineArbitrary = fc.tuple(
      // 期号：7位数字
      fc.integer({ min: 2020001, max: 2099999 }).map(n => n.toString()),
      // 日期：YYYY-MM-DD格式
      fc.integer({ min: 2020, max: 2099 }).chain(year =>
        fc.integer({ min: 1, max: 12 }).chain(month =>
          fc.integer({ min: 1, max: 28 }).map(day =>
            `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
          )
        )
      ),
      // 前区：5个不重复的1-35号码
      fc.uniqueArray(fc.integer({ min: 1, max: 35 }), { minLength: 5, maxLength: 5 }),
      // 后区：2个不重复的1-12号码
      fc.uniqueArray(fc.integer({ min: 1, max: 12 }), { minLength: 2, maxLength: 2 })
    ).map(([id, date, front, back]) => {
      return `${id},${date},${front.join(',')},${back.join(',')}`;
    });

    // 测试有效的CSV格式
    fc.assert(
      fc.property(
        fc.array(validCSVLineArbitrary, { minLength: 1, maxLength: 100 }),
        (lines) => {
          const csvContent = lines.join('\n');
          const result = validateCSVFormat(csvContent);
          
          // 有效的CSV应该验证通过
          expect(result.isValid).toBe(true);
          expect(result.errors).toHaveLength(0);
        }
      ),
      { numRuns: 100 }
    );

    // 生成无效的CSV内容
    const invalidCSVArbitrary = fc.oneof(
      // 空内容
      fc.constant(''),
      // 字段数量不对
      fc.array(fc.string(), { minLength: 1, maxLength: 8 }).map(arr => arr.join(',')),
      // 期号格式错误
      fc.tuple(
        fc.string().filter(s => !/^\d{7}$/.test(s)),
        fc.constant('2024-01-01'),
        fc.constant('1,2,3,4,5'),
        fc.constant('1,2')
      ).map(parts => parts.join(',')),
      // 日期格式错误
      fc.tuple(
        fc.constant('2024001'),
        fc.string().filter(s => !/^\d{4}-\d{2}-\d{2}$/.test(s)),
        fc.constant('1,2,3,4,5'),
        fc.constant('1,2')
      ).map(parts => parts.join(',')),
      // 前区号码超出范围
      fc.tuple(
        fc.constant('2024001'),
        fc.constant('2024-01-01'),
        fc.array(fc.integer({ min: 36, max: 100 }), { minLength: 5, maxLength: 5 })
          .map(arr => arr.join(',')),
        fc.constant('1,2')
      ).map(parts => parts.join(',')),
      // 后区号码超出范围
      fc.tuple(
        fc.constant('2024001'),
        fc.constant('2024-01-01'),
        fc.constant('1,2,3,4,5'),
        fc.array(fc.integer({ min: 13, max: 100 }), { minLength: 2, maxLength: 2 })
          .map(arr => arr.join(','))
      ).map(parts => parts.join(','))
    );

    // 测试无效的CSV格式
    fc.assert(
      fc.property(
        invalidCSVArbitrary,
        (csvContent) => {
          const result = validateCSVFormat(csvContent);
          
          // 无效的CSV应该验证失败
          expect(result.isValid).toBe(false);
          expect(result.errors.length).toBeGreaterThan(0);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('属性测试: 有效的Drawing对象应该通过验证', () => {
    // 生成有效的Drawing对象
    const validDrawingArbitrary = fc.record({
      id: fc.integer({ min: 2020001, max: 2099999 }).map(n => n.toString()),
      date: fc.integer({ min: 2020, max: 2099 }).chain(year =>
        fc.integer({ min: 1, max: 12 }).chain(month =>
          fc.integer({ min: 1, max: 28 }).map(day =>
            `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
          )
        )
      ),
      frontZone: fc.uniqueArray(fc.integer({ min: 1, max: 35 }), { minLength: 5, maxLength: 5 }),
      backZone: fc.uniqueArray(fc.integer({ min: 1, max: 12 }), { minLength: 2, maxLength: 2 })
    });

    fc.assert(
      fc.property(
        validDrawingArbitrary,
        (drawing: Drawing) => {
          const result = validateDrawing(drawing);
          
          // 有效的Drawing应该验证通过
          expect(result.isValid).toBe(true);
          expect(result.errors).toHaveLength(0);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('属性测试: 前区号码验证应该正确识别有效和无效的号码', () => {
    fc.assert(
      fc.property(
        fc.integer(),
        (num) => {
          const result = validateFrontZoneNumber(num);
          const expected = Number.isInteger(num) && num >= 1 && num <= 35;
          
          expect(result).toBe(expected);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('属性测试: 后区号码验证应该正确识别有效和无效的号码', () => {
    fc.assert(
      fc.property(
        fc.integer(),
        (num) => {
          const result = validateBackZoneNumber(num);
          const expected = Number.isInteger(num) && num >= 1 && num <= 12;
          
          expect(result).toBe(expected);
        }
      ),
      { numRuns: 100 }
    );
  });
});

describe('ValidationService - 单元测试', () => {
  describe('validateDrawing', () => {
    it('应该拒绝无效的期号格式', () => {
      const drawing: Drawing = {
        id: 'invalid',
        date: '2024-01-01',
        frontZone: [1, 2, 3, 4, 5],
        backZone: [1, 2]
      };

      const result = validateDrawing(drawing);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('期号格式无效，应为YYYYNNN格式');
    });

    it('应该拒绝无效的日期格式', () => {
      const drawing: Drawing = {
        id: '2024001',
        date: '2024/01/01',
        frontZone: [1, 2, 3, 4, 5],
        backZone: [1, 2]
      };

      const result = validateDrawing(drawing);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('日期格式无效，应为YYYY-MM-DD格式');
    });

    it('应该拒绝前区号码数量不正确', () => {
      const drawing: Drawing = {
        id: '2024001',
        date: '2024-01-01',
        frontZone: [1, 2, 3],
        backZone: [1, 2]
      };

      const result = validateDrawing(drawing);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('前区应包含5个号码');
    });

    it('应该拒绝后区号码数量不正确', () => {
      const drawing: Drawing = {
        id: '2024001',
        date: '2024-01-01',
        frontZone: [1, 2, 3, 4, 5],
        backZone: [1]
      };

      const result = validateDrawing(drawing);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('后区应包含2个号码');
    });

    it('应该拒绝前区号码超出范围', () => {
      const drawing: Drawing = {
        id: '2024001',
        date: '2024-01-01',
        frontZone: [1, 2, 3, 4, 36],
        backZone: [1, 2]
      };

      const result = validateDrawing(drawing);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('前区号码应在1-35范围内');
    });

    it('应该拒绝后区号码超出范围', () => {
      const drawing: Drawing = {
        id: '2024001',
        date: '2024-01-01',
        frontZone: [1, 2, 3, 4, 5],
        backZone: [1, 13]
      };

      const result = validateDrawing(drawing);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('后区号码应在1-12范围内');
    });

    it('应该拒绝前区号码重复', () => {
      const drawing: Drawing = {
        id: '2024001',
        date: '2024-01-01',
        frontZone: [1, 2, 3, 4, 4],
        backZone: [1, 2]
      };

      const result = validateDrawing(drawing);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('前区号码不能重复');
    });

    it('应该拒绝后区号码重复', () => {
      const drawing: Drawing = {
        id: '2024001',
        date: '2024-01-01',
        frontZone: [1, 2, 3, 4, 5],
        backZone: [1, 1]
      };

      const result = validateDrawing(drawing);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('后区号码不能重复');
    });

    it('应该接受有效的Drawing对象', () => {
      const drawing: Drawing = {
        id: '2024001',
        date: '2024-01-01',
        frontZone: [1, 5, 12, 23, 35],
        backZone: [3, 8]
      };

      const result = validateDrawing(drawing);

      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('应该处理空值边缘情况', () => {
      const drawing: Drawing = {
        id: '',
        date: '',
        frontZone: [],
        backZone: []
      };

      const result = validateDrawing(drawing);

      expect(result.isValid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });
  });

  describe('validateCSVFormat', () => {
    it('应该拒绝空内容', () => {
      const result = validateCSVFormat('');

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('文件内容为空');
    });

    it('应该拒绝字段数量不正确的行', () => {
      const csv = '2024001,2024-01-01,1,2,3';

      const result = validateCSVFormat(csv);

      expect(result.isValid).toBe(false);
      expect(result.errors[0]).toContain('字段数量错误');
    });

    it('应该拒绝期号格式错误的行', () => {
      const csv = 'invalid,2024-01-01,1,2,3,4,5,1,2';

      const result = validateCSVFormat(csv);

      expect(result.isValid).toBe(false);
      expect(result.errors[0]).toContain('期号格式无效');
    });

    it('应该拒绝日期格式错误的行', () => {
      const csv = '2024001,2024/01/01,1,2,3,4,5,1,2';

      const result = validateCSVFormat(csv);

      expect(result.isValid).toBe(false);
      expect(result.errors[0]).toContain('日期格式无效');
    });

    it('应该拒绝前区号码非数字的行', () => {
      const csv = '2024001,2024-01-01,a,b,c,d,e,1,2';

      const result = validateCSVFormat(csv);

      expect(result.isValid).toBe(false);
      expect(result.errors[0]).toContain('前区号码必须是数字');
    });

    it('应该拒绝后区号码非数字的行', () => {
      const csv = '2024001,2024-01-01,1,2,3,4,5,a,b';

      const result = validateCSVFormat(csv);

      expect(result.isValid).toBe(false);
      expect(result.errors[0]).toContain('后区号码必须是数字');
    });

    it('应该接受有效的CSV格式', () => {
      const csv = '2024001,2024-01-01,1,5,12,23,35,3,8\n2024002,2024-01-03,2,8,15,28,33,5,11';

      const result = validateCSVFormat(csv);

      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('应该跳过空行', () => {
      const csv = '2024001,2024-01-01,1,5,12,23,35,3,8\n\n2024002,2024-01-03,2,8,15,28,33,5,11';

      const result = validateCSVFormat(csv);

      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('应该处理多个错误', () => {
      const csv = 'invalid,2024/01/01,1,2,3,4,5,1,2\n2024002,2024-01-03,36,37,38,39,40,13,14';

      const result = validateCSVFormat(csv);

      expect(result.isValid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(2);
    });
  });

  describe('validateFrontZoneNumber', () => {
    it('应该接受1-35范围内的号码', () => {
      expect(validateFrontZoneNumber(1)).toBe(true);
      expect(validateFrontZoneNumber(18)).toBe(true);
      expect(validateFrontZoneNumber(35)).toBe(true);
    });

    it('应该拒绝超出范围的号码', () => {
      expect(validateFrontZoneNumber(0)).toBe(false);
      expect(validateFrontZoneNumber(36)).toBe(false);
      expect(validateFrontZoneNumber(-1)).toBe(false);
      expect(validateFrontZoneNumber(100)).toBe(false);
    });

    it('应该拒绝非整数', () => {
      expect(validateFrontZoneNumber(1.5)).toBe(false);
      expect(validateFrontZoneNumber(NaN)).toBe(false);
    });
  });

  describe('validateBackZoneNumber', () => {
    it('应该接受1-12范围内的号码', () => {
      expect(validateBackZoneNumber(1)).toBe(true);
      expect(validateBackZoneNumber(6)).toBe(true);
      expect(validateBackZoneNumber(12)).toBe(true);
    });

    it('应该拒绝超出范围的号码', () => {
      expect(validateBackZoneNumber(0)).toBe(false);
      expect(validateBackZoneNumber(13)).toBe(false);
      expect(validateBackZoneNumber(-1)).toBe(false);
      expect(validateBackZoneNumber(100)).toBe(false);
    });

    it('应该拒绝非整数', () => {
      expect(validateBackZoneNumber(1.5)).toBe(false);
      expect(validateBackZoneNumber(NaN)).toBe(false);
    });
  });
});
