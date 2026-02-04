/**
 * DataImport 组件测试
 * 包含属性测试和单元测试
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as fc from 'fast-check';
import { DataImport } from './DataImport';
import { Drawing } from '../types';

// 模拟 StorageService
vi.mock('../services/StorageService', () => ({
  saveDrawings: vi.fn(),
  loadDrawings: vi.fn(),
  clearDrawings: vi.fn(),
  isStorageAvailable: vi.fn(() => true)
}));

describe('DataImport Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // Feature: lottery-analyzer, Property 3: 导入统计信息正确性
  // 验证需求: 1.5
  describe('Property 3: 导入统计信息正确性', () => {
    it('对于任何有效的Drawing数组，导入后显示的数据条数应该等于数组长度，日期范围应该等于数组中最早和最晚的日期', async () => {
      await fc.assert(
        fc.asyncProperty(
          // 生成有效的Drawing数组
          fc.array(
            fc.record({
              id: fc
                .integer({ min: 2020000, max: 2030999 })
                .map(n => n.toString()),
              date: fc
                .integer({ min: 0, max: 3652 }) // 2020-2030 约10年
                .map(days => {
                  const baseDate = new Date('2020-01-01');
                  baseDate.setDate(baseDate.getDate() + days);
                  return baseDate.toISOString().split('T')[0];
                }),
              frontZone: fc.uniqueArray(fc.integer({ min: 1, max: 35 }), {
                minLength: 5,
                maxLength: 5
              }),
              backZone: fc.uniqueArray(fc.integer({ min: 1, max: 12 }), {
                minLength: 2,
                maxLength: 2
              })
            }),
            { minLength: 1, maxLength: 20 } // 减少数组大小以加快测试
          ),
          async (drawings: Drawing[]) => {
            // 创建CSV内容
            const csvContent = drawings
              .map(d => 
                `${d.id},${d.date},${d.frontZone.join(',')},${d.backZone.join(',')}`
              )
              .join('\n');

            // 创建模拟文件
            const file = new File([csvContent], 'test.csv', { type: 'text/csv' });

            // 模拟回调函数
            const onImportSuccess = vi.fn();

            // 渲染组件
            const { container, unmount } = render(<DataImport onImportSuccess={onImportSuccess} />);

            try {
              // 获取文件输入元素
              const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
              
              // 模拟文件选择
              await userEvent.upload(fileInput, file);

              // 等待处理完成
              await waitFor(
                () => {
                  expect(screen.queryByText('正在处理...')).not.toBeInTheDocument();
                },
                { timeout: 2000 }
              );

              // 等待成功消息出现
              await waitFor(
                () => {
                  expect(screen.getByText(/导入成功/)).toBeInTheDocument();
                },
                { timeout: 2000 }
              );

              // 验证显示的数据条数 - 查找包含数字的元素
              expect(screen.getByText(drawings.length.toString())).toBeInTheDocument();

              // 验证日期范围
              const dates = drawings.map(d => d.date).sort();
              const expectedStart = dates[0];
              const expectedEnd = dates[dates.length - 1];

              // 验证日期显示
              expect(screen.getByText(expectedStart)).toBeInTheDocument();
              expect(screen.getByText(expectedEnd)).toBeInTheDocument();

              // 验证回调被调用
              expect(onImportSuccess).toHaveBeenCalledTimes(1);
              const importedDrawings = onImportSuccess.mock.calls[0][0];
              expect(importedDrawings).toHaveLength(drawings.length);
            } finally {
              // 清理组件
              unmount();
            }
          }
        ),
        { numRuns: 20 } // 减少运行次数以加快测试
      );
    }, 30000); // 增加超时时间到30秒
  });

  // 单元测试
  describe('Unit Tests', () => {
    it('应该显示文件格式错误提示', async () => {
      const onImportSuccess = vi.fn();
      render(<DataImport onImportSuccess={onImportSuccess} />);

      // 创建一个非CSV文件
      const file = new File(['test content'], 'test.txt', { type: 'text/plain' });
      const input = document.querySelector('input[type="file"]') as HTMLInputElement;

      // 模拟文件选择
      Object.defineProperty(input, 'files', {
        value: [file],
        writable: false
      });

      // 触发change事件
      const event = new Event('change', { bubbles: true });
      input.dispatchEvent(event);

      // 等待错误提示出现
      await waitFor(() => {
        expect(screen.getByText('请上传CSV格式的文件')).toBeInTheDocument();
      });

      // 确保回调没有被调用
      expect(onImportSuccess).not.toHaveBeenCalled();
    });

    it('应该显示CSV格式错误的具体信息', async () => {
      const onImportSuccess = vi.fn();
      render(<DataImport onImportSuccess={onImportSuccess} />);

      // 创建一个格式错误的CSV文件
      const invalidCSV = '2024001,2024-01-01,1,2,3'; // 字段不足
      const file = new File([invalidCSV], 'test.csv', { type: 'text/csv' });
      const input = document.querySelector('input[type="file"]') as HTMLInputElement;

      // 模拟文件选择
      Object.defineProperty(input, 'files', {
        value: [file],
        writable: false
      });

      // 触发change事件
      const event = new Event('change', { bubbles: true });
      input.dispatchEvent(event);

      // 等待错误提示出现
      await waitFor(() => {
        expect(screen.getByText(/CSV格式错误/)).toBeInTheDocument();
      });

      // 确保回调没有被调用
      expect(onImportSuccess).not.toHaveBeenCalled();
    });

    it('应该显示空文件错误', async () => {
      const onImportSuccess = vi.fn();
      render(<DataImport onImportSuccess={onImportSuccess} />);

      // 创建一个空CSV文件
      const file = new File([''], 'test.csv', { type: 'text/csv' });
      const input = document.querySelector('input[type="file"]') as HTMLInputElement;

      // 模拟文件选择
      Object.defineProperty(input, 'files', {
        value: [file],
        writable: false
      });

      // 触发change事件
      const event = new Event('change', { bubbles: true });
      input.dispatchEvent(event);

      // 等待错误提示出现
      await waitFor(() => {
        expect(screen.getByText(/文件内容为空/)).toBeInTheDocument();
      });

      // 确保回调没有被调用
      expect(onImportSuccess).not.toHaveBeenCalled();
    });

    it('应该在成功导入后显示成功信息', async () => {
      const onImportSuccess = vi.fn();
      render(<DataImport onImportSuccess={onImportSuccess} />);

      // 创建一个有效的CSV文件
      const validCSV = '2024001,2024-01-01,1,2,3,4,5,1,2\n2024002,2024-01-03,6,7,8,9,10,3,4';
      const file = new File([validCSV], 'test.csv', { type: 'text/csv' });
      const input = document.querySelector('input[type="file"]') as HTMLInputElement;

      // 模拟文件选择
      Object.defineProperty(input, 'files', {
        value: [file],
        writable: false
      });

      // 触发change事件
      const event = new Event('change', { bubbles: true });
      input.dispatchEvent(event);

      // 等待成功提示出现
      await waitFor(() => {
        expect(screen.getByText(/导入成功/)).toBeInTheDocument();
        expect(screen.getByText(/已导入/)).toBeInTheDocument();
        expect(screen.getByText('2')).toBeInTheDocument(); // 2条数据
      });

      // 确保回调被调用
      expect(onImportSuccess).toHaveBeenCalledTimes(1);
    });

    it('应该在拖放时显示视觉反馈', async () => {
      const onImportSuccess = vi.fn();
      const { container } = render(<DataImport onImportSuccess={onImportSuccess} />);

      const dropZone = container.querySelector('.border-dashed') as HTMLElement;

      // 模拟拖放进入
      fireEvent.dragEnter(dropZone);

      // 检查是否有高亮样式 - 使用实际的样式类
      await waitFor(() => {
        expect(dropZone.className).toContain('border-primary-500');
        expect(dropZone.className).toContain('bg-primary-50');
      });
    });
  });
});
