/**
 * RandomGenerator 组件测试
 * 测试随机号码生成功能
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { RandomGenerator } from './RandomGenerator';
import * as RandomService from '../services/RandomService';

// 模拟 RandomService
vi.mock('../services/RandomService', () => ({
  generateLotteryNumber: vi.fn(),
  generateMultiple: vi.fn()
}));

describe('RandomGenerator Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // 单元测试
  describe('Unit Tests', () => {
    it('应该渲染组件的基本元素', () => {
      render(<RandomGenerator />);

      // 检查标题
      expect(screen.getByText('随机号码生成')).toBeInTheDocument();

      // 检查教育性提示
      expect(screen.getByText(/所有号码组合的中奖概率相等/)).toBeInTheDocument();

      // 检查生成按钮
      expect(screen.getByText('生成一注')).toBeInTheDocument();
      expect(screen.getByText('批量生成')).toBeInTheDocument();

      // 检查空状态提示
      expect(screen.getByText('点击上方按钮生成随机号码')).toBeInTheDocument();
    });

    it('应该在点击"生成一注"按钮时生成单注号码', () => {
      // 模拟生成的号码
      const mockNumber = {
        frontZone: [1, 5, 10, 20, 35],
        backZone: [3, 11]
      };

      vi.mocked(RandomService.generateLotteryNumber).mockReturnValue(mockNumber);

      render(<RandomGenerator />);

      // 点击生成按钮
      const generateButton = screen.getByText('生成一注');
      fireEvent.click(generateButton);

      // 验证服务被调用
      expect(RandomService.generateLotteryNumber).toHaveBeenCalledTimes(1);

      // 验证显示生成结果
      expect(screen.getByText('生成结果')).toBeInTheDocument();
      expect(screen.getByText('共 1 注')).toBeInTheDocument();
      expect(screen.getByText('第 1 注')).toBeInTheDocument();

      // 验证号码显示（检查格式化后的号码）
      expect(screen.getByText('01')).toBeInTheDocument();
      expect(screen.getByText('05')).toBeInTheDocument();
      expect(screen.getByText('10')).toBeInTheDocument();
      expect(screen.getByText('20')).toBeInTheDocument();
      expect(screen.getByText('35')).toBeInTheDocument();
      expect(screen.getByText('03')).toBeInTheDocument();
      expect(screen.getByText('11')).toBeInTheDocument();
    });

    it('应该在点击"批量生成"按钮时生成多注号码', () => {
      // 模拟生成的号码
      const mockNumbers = [
        { frontZone: [1, 2, 3, 4, 5], backZone: [1, 2] },
        { frontZone: [6, 7, 8, 9, 10], backZone: [3, 4] },
        { frontZone: [11, 12, 13, 14, 15], backZone: [5, 6] },
        { frontZone: [16, 17, 18, 19, 20], backZone: [7, 8] },
        { frontZone: [21, 22, 23, 24, 25], backZone: [9, 10] }
      ];

      vi.mocked(RandomService.generateMultiple).mockReturnValue(mockNumbers);

      render(<RandomGenerator />);

      // 点击批量生成按钮
      const batchButton = screen.getByText('批量生成');
      fireEvent.click(batchButton);

      // 验证服务被调用，默认生成5注
      expect(RandomService.generateMultiple).toHaveBeenCalledWith(5);

      // 验证显示生成结果
      expect(screen.getByText('生成结果')).toBeInTheDocument();
      expect(screen.getByText('共 5 注')).toBeInTheDocument();

      // 验证所有注数都显示
      expect(screen.getByText('第 1 注')).toBeInTheDocument();
      expect(screen.getByText('第 2 注')).toBeInTheDocument();
      expect(screen.getByText('第 3 注')).toBeInTheDocument();
      expect(screen.getByText('第 4 注')).toBeInTheDocument();
      expect(screen.getByText('第 5 注')).toBeInTheDocument();
    });

    it('应该允许用户修改批量生成的数量', () => {
      const mockNumbers = [
        { frontZone: [1, 2, 3, 4, 5], backZone: [1, 2] },
        { frontZone: [6, 7, 8, 9, 10], backZone: [3, 4] },
        { frontZone: [11, 12, 13, 14, 15], backZone: [5, 6] }
      ];

      vi.mocked(RandomService.generateMultiple).mockReturnValue(mockNumbers);

      render(<RandomGenerator />);

      // 找到数量输入框
      const input = screen.getByRole('spinbutton') as HTMLInputElement;

      // 修改数量为3
      fireEvent.change(input, { target: { value: '3' } });
      expect(input.value).toBe('3');

      // 点击批量生成
      const batchButton = screen.getByText('批量生成');
      fireEvent.click(batchButton);

      // 验证服务被调用时使用了正确的数量
      expect(RandomService.generateMultiple).toHaveBeenCalledWith(3);
    });

    it('应该限制批量生成数量在1-20之间', () => {
      render(<RandomGenerator />);

      const input = screen.getByRole('spinbutton') as HTMLInputElement;

      // 尝试设置为0（应该被限制为1）
      fireEvent.change(input, { target: { value: '0' } });
      expect(input.value).toBe('1');

      // 尝试设置为25（应该被限制为20）
      fireEvent.change(input, { target: { value: '25' } });
      expect(input.value).toBe('20');

      // 设置为有效值
      fireEvent.change(input, { target: { value: '10' } });
      expect(input.value).toBe('10');
    });

    it('应该在生成号码后显示清除按钮', () => {
      const mockNumber = {
        frontZone: [1, 5, 10, 20, 35],
        backZone: [3, 11]
      };

      vi.mocked(RandomService.generateLotteryNumber).mockReturnValue(mockNumber);

      render(<RandomGenerator />);

      // 初始状态不应该有清除按钮
      expect(screen.queryByText('清除')).not.toBeInTheDocument();

      // 生成号码
      const generateButton = screen.getByText('生成一注');
      fireEvent.click(generateButton);

      // 现在应该有清除按钮
      expect(screen.getByText('清除')).toBeInTheDocument();
    });

    it('应该在点击清除按钮后清空生成的号码', () => {
      const mockNumber = {
        frontZone: [1, 5, 10, 20, 35],
        backZone: [3, 11]
      };

      vi.mocked(RandomService.generateLotteryNumber).mockReturnValue(mockNumber);

      render(<RandomGenerator />);

      // 生成号码
      const generateButton = screen.getByText('生成一注');
      fireEvent.click(generateButton);

      // 验证号码已显示
      expect(screen.getByText('生成结果')).toBeInTheDocument();

      // 点击清除按钮
      const clearButton = screen.getByText('清除');
      fireEvent.click(clearButton);

      // 验证号码已清除
      expect(screen.queryByText('生成结果')).not.toBeInTheDocument();
      expect(screen.getByText('点击上方按钮生成随机号码')).toBeInTheDocument();
    });

    it('应该正确显示前区和后区的标签', () => {
      const mockNumber = {
        frontZone: [1, 5, 10, 20, 35],
        backZone: [3, 11]
      };

      vi.mocked(RandomService.generateLotteryNumber).mockReturnValue(mockNumber);

      render(<RandomGenerator />);

      // 生成号码
      const generateButton = screen.getByText('生成一注');
      fireEvent.click(generateButton);

      // 验证前区和后区标签（使用 getAllByText 因为页面中有多个相同文本）
      const frontLabels = screen.getAllByText('前区：');
      const backLabels = screen.getAllByText('后区：');
      
      // 至少应该有一个前区和后区标签
      expect(frontLabels.length).toBeGreaterThan(0);
      expect(backLabels.length).toBeGreaterThan(0);
    });

    it('应该显示规则说明', () => {
      render(<RandomGenerator />);

      // 检查规则说明
      expect(screen.getByText('大乐透规则说明')).toBeInTheDocument();
      expect(screen.getByText(/从 01-35 中选择 5 个不重复的号码/)).toBeInTheDocument();
      expect(screen.getByText(/从 01-12 中选择 2 个不重复的号码/)).toBeInTheDocument();
    });

    it('应该在生成新号码时替换之前的单注号码', () => {
      const mockNumber1 = {
        frontZone: [1, 2, 3, 4, 5],
        backZone: [1, 2]
      };

      const mockNumber2 = {
        frontZone: [10, 11, 12, 13, 14],
        backZone: [5, 6]
      };

      vi.mocked(RandomService.generateLotteryNumber)
        .mockReturnValueOnce(mockNumber1)
        .mockReturnValueOnce(mockNumber2);

      render(<RandomGenerator />);

      // 第一次生成
      const generateButton = screen.getByText('生成一注');
      fireEvent.click(generateButton);

      // 验证显示1注
      expect(screen.getByText('共 1 注')).toBeInTheDocument();

      // 第二次生成
      fireEvent.click(generateButton);

      // 仍然应该只显示1注（新的替换了旧的）
      expect(screen.getByText('共 1 注')).toBeInTheDocument();
      expect(RandomService.generateLotteryNumber).toHaveBeenCalledTimes(2);
    });
  });
});
