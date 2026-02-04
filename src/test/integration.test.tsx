/**
 * 集成测试
 * 测试完整的数据导入流程、统计计算和可视化流程、数据持久化流程
 * 验证需求: 所有需求
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';
import type { Drawing } from '../types';

// 模拟 LocalStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};

  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value.toString();
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    },
  };
})();

// 创建测试用的CSV数据
const createTestCSV = (drawings: Drawing[]): string => {
  const header = '期号,开奖日期,前区1,前区2,前区3,前区4,前区5,后区1,后区2';
  const rows = drawings.map(d => 
    `${d.id},${d.date},${d.frontZone.join(',')},${d.backZone.join(',')}`
  );
  return [header, ...rows].join('\n');
};

// 创建测试用的开奖数据
const createTestDrawings = (count: number): Drawing[] => {
  const drawings: Drawing[] = [];
  for (let i = 0; i < count; i++) {
    const id = `2024${String(i + 1).padStart(3, '0')}`;
    const date = new Date(2024, 0, i + 1).toISOString().split('T')[0];
    const frontZone = [1 + i % 35, 2 + i % 35, 3 + i % 35, 4 + i % 35, 5 + i % 35]
      .map(n => ((n - 1) % 35) + 1)
      .sort((a, b) => a - b);
    const backZone = [1 + i % 12, 2 + i % 12]
      .map(n => ((n - 1) % 12) + 1)
      .sort((a, b) => a - b);
    
    drawings.push({ id, date, frontZone, backZone });
  }
  return drawings;
};

describe('集成测试 - 完整流程', () => {
  beforeEach(() => {
    // 设置 LocalStorage mock
    Object.defineProperty(window, 'localStorage', {
      value: localStorageMock,
      writable: true,
    });
    localStorageMock.clear();
    
    // 模拟 URL.createObjectURL
    (global as any).URL.createObjectURL = vi.fn(() => 'mock-url');
    (global as any).URL.revokeObjectURL = vi.fn();
  });

  afterEach(() => {
    localStorageMock.clear();
    vi.clearAllMocks();
  });

  describe('数据导入流程', () => {
    it('应该完成完整的数据导入流程', async () => {
      const user = userEvent.setup();
      
      // 1. 渲染应用
      render(<App />);
      
      // 2. 接受免责声明
      const acceptButton = screen.getByRole('button', { name: /我已阅读并理解/i });
      await user.click(acceptButton);
      
      // 3. 确认在数据导入页面
      expect(screen.getByText(/数据导入/i)).toBeInTheDocument();
      
      // 4. 创建测试数据
      const testDrawings = createTestDrawings(50);
      const csvContent = createTestCSV(testDrawings);
      const file = new File([csvContent], 'test.csv', { type: 'text/csv' });
      
      // 5. 上传文件
      const fileInput = screen.getByLabelText(/选择文件/i) as HTMLInputElement;
      await user.upload(fileInput, file);
      
      // 6. 等待导入完成
      await waitFor(() => {
        expect(screen.getByText(/导入成功/i)).toBeInTheDocument();
      }, { timeout: 5000 });
      
      // 7. 验证导入统计信息
      expect(screen.getByText(/50/)).toBeInTheDocument(); // 数据条数
      
      // 8. 验证数据已保存到 LocalStorage
      const savedData = localStorageMock.getItem('lottery_drawings');
      expect(savedData).toBeTruthy();
      const parsedData = JSON.parse(savedData!);
      expect(parsedData).toHaveLength(50);
    });

    it('应该拒绝无效的CSV格式', async () => {
      const user = userEvent.setup();
      
      render(<App />);
      
      // 接受免责声明
      const acceptButton = screen.getByRole('button', { name: /我已阅读并理解/i });
      await user.click(acceptButton);
      
      // 创建无效的CSV
      const invalidCSV = '无效的,CSV,内容\n1,2,3';
      const file = new File([invalidCSV], 'invalid.csv', { type: 'text/csv' });
      
      // 上传文件
      const fileInput = screen.getByLabelText(/选择文件/i) as HTMLInputElement;
      await user.upload(fileInput, file);
      
      // 验证显示错误信息
      await waitFor(() => {
        expect(screen.getByText(/格式错误/i)).toBeInTheDocument();
      });
    });
  });

  describe('统计计算和可视化流程', () => {
    it('应该正确计算和显示统计结果', async () => {
      const user = userEvent.setup();
      
      // 1. 准备测试数据
      const testDrawings = createTestDrawings(60);
      const csvContent = createTestCSV(testDrawings);
      const file = new File([csvContent], 'test.csv', { type: 'text/csv' });
      
      // 2. 渲染应用并导入数据
      render(<App />);
      
      const acceptButton = screen.getByRole('button', { name: /我已阅读并理解/i });
      await user.click(acceptButton);
      
      const fileInputA = screen.getByLabelText(/选择文件/i) as HTMLInputElement;
      await user.upload(fileInputA, file);
      
      // 3. 等待导入完成并自动跳转到统计页面
      await waitFor(() => {
        expect(screen.getByText(/统计分析/i)).toBeInTheDocument();
      }, { timeout: 5000 });
      
      // 4. 验证统计结果显示
      await waitFor(() => {
        expect(screen.getByText(/前区号码统计/i)).toBeInTheDocument();
        expect(screen.getByText(/后区号码统计/i)).toBeInTheDocument();
      });
      
      // 5. 切换统计周期
      const periodSelect = screen.getByRole('combobox', { name: /统计周期/i });
      await user.selectOptions(periodSelect, 'last30');
      
      // 6. 验证统计结果更新
      await waitFor(() => {
        // 统计结果应该基于最近30期数据
        const stats = screen.getAllByText(/次/);
        expect(stats.length).toBeGreaterThan(0);
      });
    });

    it('应该在不同统计周期间正确切换', async () => {
      const user = userEvent.setup();
      
      const testDrawings = createTestDrawings(100);
      const csvContent = createTestCSV(testDrawings);
      const file = new File([csvContent], 'test.csv', { type: 'text/csv' });
      
      render(<App />);
      
      const acceptButton = screen.getByRole('button', { name: /我已阅读并理解/i });
      await user.click(acceptButton);
      
      const fileInputE = screen.getByLabelText(/选择文件/i) as HTMLInputElement;
      await user.upload(fileInputE, file);
      
      await waitFor(() => {
        expect(screen.getByText(/统计分析/i)).toBeInTheDocument();
      }, { timeout: 5000 });
      
      // 测试不同周期
      const periodSelect = screen.getByRole('combobox', { name: /统计周期/i });
      
      // 切换到最近30期
      await user.selectOptions(periodSelect, 'last30');
      await waitFor(() => {
        expect(screen.getByText(/前区号码统计/i)).toBeInTheDocument();
      });
      
      // 切换到最近60期
      await user.selectOptions(periodSelect, 'last60');
      await waitFor(() => {
        expect(screen.getByText(/前区号码统计/i)).toBeInTheDocument();
      });
      
      // 切换到全部
      await user.selectOptions(periodSelect, 'all');
      await waitFor(() => {
        expect(screen.getByText(/前区号码统计/i)).toBeInTheDocument();
      });
    });
  });

  describe('数据持久化流程', () => {
    it('应该在重新加载后恢复数据', async () => {
      const user = userEvent.setup();
      
      // 1. 第一次渲染：导入数据
      const testDrawings = createTestDrawings(30);
      const csvContent = createTestCSV(testDrawings);
      const file = new File([csvContent], 'test.csv', { type: 'text/csv' });
      
      const { unmount } = render(<App />);
      
      const acceptButton = screen.getByRole('button', { name: /我已阅读并理解/i });
      await user.click(acceptButton);
      
      const fileInputF = screen.getByLabelText(/选择文件/i) as HTMLInputElement;
      await user.upload(fileInputF, file);
      
      await waitFor(() => {
        expect(screen.getByText(/导入成功/i)).toBeInTheDocument();
      }, { timeout: 3000 });
      
      // 2. 卸载组件（模拟页面关闭）
      unmount();
      
      // 3. 第二次渲染：应该自动加载数据
      render(<App />);
      
      const acceptButton2 = screen.getByRole('button', { name: /我已阅读并理解/i });
      await user.click(acceptButton2);
      
      // 4. 切换到统计页面
      const statsButton = screen.getByRole('button', { name: /统计分析/i });
      await user.click(statsButton);
      
      // 5. 验证数据已恢复
      await waitFor(() => {
        expect(screen.getByText(/前区号码统计/i)).toBeInTheDocument();
      });
    });

    it('应该正确清除数据', async () => {
      const user = userEvent.setup();
      
      // 1. 导入数据
      const testDrawings = createTestDrawings(20);
      const csvContent = createTestCSV(testDrawings);
      const file = new File([csvContent], 'test.csv', { type: 'text/csv' });
      
      render(<App />);
      
      const acceptButton = screen.getByRole('button', { name: /我已阅读并理解/i });
      await user.click(acceptButton);
      
      const fileInput = screen.getByLabelText(/选择文件/i) as HTMLInputElement;
      await user.upload(fileInput, file);
      
      await waitFor(() => {
        expect(screen.getByText(/导入成功/i)).toBeInTheDocument();
      }, { timeout: 5000 });
      
      // 2. 验证数据已保存
      expect(localStorageMock.getItem('lottery_drawings')).toBeTruthy();
      
      // 3. 清除数据
      const clearButton = screen.getByRole('button', { name: /清除数据/i });
      await user.click(clearButton);
      
      // 4. 确认清除
      const confirmButton = await screen.findByRole('button', { name: /确认/i });
      await user.click(confirmButton);
      
      // 5. 验证数据已清除
      await waitFor(() => {
        expect(localStorageMock.getItem('lottery_drawings')).toBeNull();
      });
    });
  });

  describe('随机号码生成流程', () => {
    it('应该生成有效的随机号码', async () => {
      const user = userEvent.setup();
      
      render(<App />);
      
      const acceptButton = screen.getByRole('button', { name: /我已阅读并理解/i });
      await user.click(acceptButton);
      
      // 切换到随机生成页面
      const randomButton = screen.getByRole('button', { name: /随机生成/i });
      await user.click(randomButton);
      
      // 点击生成按钮
      const generateButton = screen.getByRole('button', { name: /生成一注/i });
      await user.click(generateButton);
      
      // 验证生成的号码显示
      await waitFor(() => {
        expect(screen.getByText(/前区号码/i)).toBeInTheDocument();
        expect(screen.getByText(/后区号码/i)).toBeInTheDocument();
      });
    });

    it('应该批量生成多注号码', async () => {
      const user = userEvent.setup();
      
      render(<App />);
      
      const acceptButton = screen.getByRole('button', { name: /我已阅读并理解/i });
      await user.click(acceptButton);
      
      // 切换到随机生成页面
      const randomButton = screen.getByRole('button', { name: /随机生成/i });
      await user.click(randomButton);
      
      // 点击批量生成按钮
      const batchButton = screen.getByRole('button', { name: /批量生成/i });
      await user.click(batchButton);
      
      // 验证生成了5注号码
      await waitFor(() => {
        const numberGroups = screen.getAllByText(/前区号码/i);
        expect(numberGroups.length).toBe(5);
      });
    });
  });

  describe('完整用户流程', () => {
    it('应该完成从导入到分析到生成的完整流程', async () => {
      const user = userEvent.setup();
      
      // 1. 启动应用
      render(<App />);
      
      // 2. 接受免责声明
      const acceptButton = screen.getByRole('button', { name: /我已阅读并理解/i });
      await user.click(acceptButton);
      
      // 3. 导入数据
      const testDrawings = createTestDrawings(50);
      const csvContent = createTestCSV(testDrawings);
      const file = new File([csvContent], 'test.csv', { type: 'text/csv' });
      
      const fileInput4 = screen.getByLabelText(/选择文件/i) as HTMLInputElement;
      await user.upload(fileInput4, file);
      
      await waitFor(() => {
        expect(screen.getByText(/导入成功/i)).toBeInTheDocument();
      }, { timeout: 5000 });
      
      // 4. 自动跳转到统计页面，查看统计结果
      await waitFor(() => {
        expect(screen.getByText(/前区号码统计/i)).toBeInTheDocument();
      });
      
      // 5. 切换统计周期
      const periodSelect = screen.getByRole('combobox', { name: /统计周期/i });
      await user.selectOptions(periodSelect, 'last30');
      
      await waitFor(() => {
        expect(screen.getByText(/前区号码统计/i)).toBeInTheDocument();
      });
      
      // 6. 切换到随机生成页面
      const randomButton = screen.getByRole('button', { name: /随机生成/i });
      await user.click(randomButton);
      
      // 7. 生成随机号码
      const generateButton = screen.getByRole('button', { name: /生成一注/i });
      await user.click(generateButton);
      
      await waitFor(() => {
        expect(screen.getByText(/前区号码/i)).toBeInTheDocument();
      });
      
      // 8. 切换到关于页面
      const aboutButton = screen.getByRole('button', { name: /关于/i });
      await user.click(aboutButton);
      
      await waitFor(() => {
        expect(screen.getByText(/系统简介/i)).toBeInTheDocument();
      });
      
      // 9. 返回统计页面
      const statsButton = screen.getByRole('button', { name: /统计分析/i });
      await user.click(statsButton);
      
      await waitFor(() => {
        expect(screen.getByText(/前区号码统计/i)).toBeInTheDocument();
      });
    });
  });
});
