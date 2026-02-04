import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';

describe('Fast-check 配置验证', () => {
  it('应该支持基于属性的测试', () => {
    fc.assert(
      fc.property(fc.integer(), fc.integer(), (a, b) => {
        return a + b === b + a; // 加法交换律
      }),
      { numRuns: 100 }
    );
  });

  it('应该能生成随机数组', () => {
    fc.assert(
      fc.property(fc.array(fc.integer()), (arr) => {
        return arr.length >= 0; // 数组长度总是非负数
      }),
      { numRuns: 100 }
    );
  });
});
