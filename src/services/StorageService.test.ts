/**
 * StorageService 测试
 * 包含属性测试和单元测试
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import * as fc from 'fast-check';
import {
  saveDrawings,
  loadDrawings,
  clearDrawings,
  isStorageAvailable
} from './StorageService';
import type { Drawing } from '../types';

// 在每个测试前清理 LocalStorage
beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  localStorage.clear();
});

describe('StorageService - 属性测试', () => {
  // Feature: lottery-analyzer, Property 2: 数据存储往返一致性
  // 验证需求: 1.4, 6.1, 6.2
  it('属性 2: 数据存储往返一致性 - 对于任何有效的Drawing数组，保存后再加载应该得到等价的数据', () => {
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

    // 生成Drawing数组
    const drawingsArbitrary = fc.array(validDrawingArbitrary, { minLength: 0, maxLength: 100 });

    fc.assert(
      fc.property(
        drawingsArbitrary,
        (drawings: Drawing[]) => {
          // 保存数据
          saveDrawings(drawings);

          // 加载数据
          const loadedDrawings = loadDrawings();

          // 验证往返一致性
          if (drawings.length === 0) {
            // 空数组应该能正确保存和加载
            expect(loadedDrawings).toEqual([]);
          } else {
            // 非空数组应该完全一致
            expect(loadedDrawings).not.toBeNull();
            expect(loadedDrawings).toHaveLength(drawings.length);

            // 验证每个Drawing对象的所有字段
            loadedDrawings!.forEach((loaded, index) => {
              const original = drawings[index];
              expect(loaded.id).toBe(original.id);
              expect(loaded.date).toBe(original.date);
              expect(loaded.frontZone).toEqual(original.frontZone);
              expect(loaded.backZone).toEqual(original.backZone);
            });
          }

          // 清理
          clearDrawings();
        }
      ),
      { numRuns: 100 }
    );
  });

  // Feature: lottery-analyzer, Property 10: 数据清除完整性
  // 验证需求: 6.3
  it('属性 10: 数据清除完整性 - 对于任何存储的数据，执行清除操作后应该返回null', () => {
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

    const drawingsArbitrary = fc.array(validDrawingArbitrary, { minLength: 1, maxLength: 100 });

    fc.assert(
      fc.property(
        drawingsArbitrary,
        (drawings: Drawing[]) => {
          // 保存数据
          saveDrawings(drawings);

          // 验证数据已保存
          const beforeClear = loadDrawings();
          expect(beforeClear).not.toBeNull();
          expect(beforeClear).toHaveLength(drawings.length);

          // 清除数据
          clearDrawings();

          // 验证数据已清除
          const afterClear = loadDrawings();
          expect(afterClear).toBeNull();
        }
      ),
      { numRuns: 100 }
    );
  });
});

describe('StorageService - 单元测试', () => {
  describe('isStorageAvailable', () => {
    it('应该在正常情况下返回true', () => {
      expect(isStorageAvailable()).toBe(true);
    });

    it('应该在LocalStorage不可用时返回false', () => {
      // 模拟LocalStorage不可用
      const originalSetItem = Storage.prototype.setItem;
      Storage.prototype.setItem = vi.fn(() => {
        throw new Error('LocalStorage not available');
      });

      expect(isStorageAvailable()).toBe(false);

      // 恢复原始方法
      Storage.prototype.setItem = originalSetItem;
    });
  });

  describe('saveDrawings', () => {
    it('应该成功保存空数组', () => {
      expect(() => saveDrawings([])).not.toThrow();
      const loaded = loadDrawings();
      expect(loaded).toEqual([]);
    });

    it('应该成功保存单个Drawing', () => {
      const drawings: Drawing[] = [{
        id: '2024001',
        date: '2024-01-01',
        frontZone: [1, 5, 12, 23, 35],
        backZone: [3, 8]
      }];

      saveDrawings(drawings);
      const loaded = loadDrawings();

      expect(loaded).toEqual(drawings);
    });

    it('应该成功保存多个Drawing', () => {
      const drawings: Drawing[] = [
        {
          id: '2024001',
          date: '2024-01-01',
          frontZone: [1, 5, 12, 23, 35],
          backZone: [3, 8]
        },
        {
          id: '2024002',
          date: '2024-01-03',
          frontZone: [2, 8, 15, 28, 33],
          backZone: [5, 11]
        }
      ];

      saveDrawings(drawings);
      const loaded = loadDrawings();

      expect(loaded).toEqual(drawings);
    });

    it('应该在LocalStorage不可用时抛出错误', () => {
      // 模拟LocalStorage不可用
      const originalSetItem = Storage.prototype.setItem;
      Storage.prototype.setItem = vi.fn(() => {
        throw new Error('LocalStorage not available');
      });

      expect(() => saveDrawings([])).toThrow('浏览器不支持本地存储，数据将不会被保存');

      // 恢复原始方法
      Storage.prototype.setItem = originalSetItem;
    });

    it('应该在存储空间不足时抛出错误', () => {
      // 模拟存储空间不足
      const originalSetItem = Storage.prototype.setItem;
      Storage.prototype.setItem = vi.fn((key: string) => {
        if (key !== '__storage_test__') {
          const error = new Error('QuotaExceededError');
          error.name = 'QuotaExceededError';
          throw error;
        }
      });

      expect(() => saveDrawings([])).toThrow('存储空间不足，请清除旧数据后重试');

      // 恢复原始方法
      Storage.prototype.setItem = originalSetItem;
    });
  });

  describe('loadDrawings', () => {
    it('应该在没有数据时返回null', () => {
      const loaded = loadDrawings();
      expect(loaded).toBeNull();
    });

    it('应该成功加载已保存的数据', () => {
      const drawings: Drawing[] = [{
        id: '2024001',
        date: '2024-01-01',
        frontZone: [1, 5, 12, 23, 35],
        backZone: [3, 8]
      }];

      saveDrawings(drawings);
      const loaded = loadDrawings();

      expect(loaded).toEqual(drawings);
    });

    it('应该在数据损坏时返回null', () => {
      // 手动设置损坏的数据
      localStorage.setItem('lottery_analyzer_drawings', 'invalid json');

      const loaded = loadDrawings();
      expect(loaded).toBeNull();
    });

    it('应该在LocalStorage不可用时返回null', () => {
      // 模拟LocalStorage不可用
      const originalGetItem = Storage.prototype.getItem;
      Storage.prototype.getItem = vi.fn(() => {
        throw new Error('LocalStorage not available');
      });

      // 先检查isStorageAvailable会返回false
      const originalSetItem = Storage.prototype.setItem;
      Storage.prototype.setItem = vi.fn(() => {
        throw new Error('LocalStorage not available');
      });

      const loaded = loadDrawings();
      expect(loaded).toBeNull();

      // 恢复原始方法
      Storage.prototype.getItem = originalGetItem;
      Storage.prototype.setItem = originalSetItem;
    });
  });

  describe('clearDrawings', () => {
    it('应该成功清除已保存的数据', () => {
      const drawings: Drawing[] = [{
        id: '2024001',
        date: '2024-01-01',
        frontZone: [1, 5, 12, 23, 35],
        backZone: [3, 8]
      }];

      saveDrawings(drawings);
      expect(loadDrawings()).not.toBeNull();

      clearDrawings();
      expect(loadDrawings()).toBeNull();
    });

    it('应该在没有数据时也能正常执行', () => {
      expect(() => clearDrawings()).not.toThrow();
    });

    it('应该在LocalStorage不可用时也能正常执行', () => {
      // 模拟LocalStorage不可用
      const originalRemoveItem = Storage.prototype.removeItem;
      const originalSetItem = Storage.prototype.setItem;
      
      Storage.prototype.setItem = vi.fn(() => {
        throw new Error('LocalStorage not available');
      });
      Storage.prototype.removeItem = vi.fn(() => {
        throw new Error('LocalStorage not available');
      });

      expect(() => clearDrawings()).not.toThrow();

      // 恢复原始方法
      Storage.prototype.removeItem = originalRemoveItem;
      Storage.prototype.setItem = originalSetItem;
    });
  });
});
