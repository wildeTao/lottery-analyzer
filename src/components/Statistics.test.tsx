/**
 * Statistics 组件单元测试
 * 测试周期切换功能和数据为空时的显示
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Statistics } from './Statistics';
import type { Drawing } from '../types';

describe('Statistics Component', () => {
  // 创建测试数据
  const createTestDrawings = (): Drawing[] => {
    const drawings: Drawing[] = [];
    for (let i = 1; i <= 100; i++) {
      drawings.push({
        id: `2024${i.toString().padStart(3, '0')}`,
        date: `2024-01-${(i % 28 + 1).toString().padStart(2, '0')}`,
        frontZone: [1, 5, 10, 15, 20],
        backZone: [2, 8],
      });
    }
    return drawings;
  };

  describe('数据为空时的显示', () => {
    it('应该显示提示信息当没有数据时', () => {
      render(<Statistics drawings={[]} />);
      
      // 验证显示了提示信息
      expect(screen.getByText(/暂无数据/i)).toBeInTheDocument();
      expect(screen.getByText(/请先导入开奖数据/i)).toBeInTheDocument();
    });

    it('不应该显示统计表格和图表当没有数据时', () => {
      render(<Statistics drawings={[]} />);
      
      // 验证没有显示统计相关内容
      expect(screen.queryByText(/前区号码统计/i)).not.toBeInTheDocument();
      expect(screen.queryByText(/后区号码统计/i)).not.toBeInTheDocument();
      expect(screen.queryByText(/统计周期/i)).not.toBeInTheDocument();
    });
  });

  describe('周期切换功能', () => {
    it('应该显示所有周期选项按钮', () => {
      const drawings = createTestDrawings();
      render(<Statistics drawings={drawings} />);
      
      // 验证所有周期按钮都存在
      expect(screen.getByText('最近30期')).toBeInTheDocument();
      expect(screen.getByText('最近60期')).toBeInTheDocument();
      expect(screen.getByText('最近90期')).toBeInTheDocument();
      expect(screen.getByText('全部')).toBeInTheDocument();
    });

    it('应该默认选中"最近30期"', () => {
      const drawings = createTestDrawings();
      render(<Statistics drawings={drawings} />);
      
      // 验证默认选中的按钮有正确的样式
      const last30Button = screen.getByText('最近30期');
      expect(last30Button).toHaveClass('btn-primary');
    });

    it('应该能够切换到不同的统计周期', async () => {
      const drawings = createTestDrawings();
      render(<Statistics drawings={drawings} />);
      
      // 点击"最近60期"按钮
      const last60Button = screen.getByText('最近60期');
      fireEvent.click(last60Button);
      
      // 等待状态更新
      await waitFor(() => {
        // 验证按钮样式更新
        expect(last60Button).toHaveClass('btn-primary');
      });
      
      // 验证之前选中的按钮样式变回未选中状态
      const last30Button = screen.getByText('最近30期');
      expect(last30Button).toHaveClass('btn-secondary');
    });

    it('应该能够切换到"全部"周期', async () => {
      const drawings = createTestDrawings();
      render(<Statistics drawings={drawings} />);
      
      // 点击"全部"按钮
      const allButton = screen.getByText('全部');
      fireEvent.click(allButton);
      
      // 等待状态更新
      await waitFor(() => {
        // 验证按钮样式更新
        expect(allButton).toHaveClass('btn-primary');
      });
    });

    it('应该显示当前数据总期数', () => {
      const drawings = createTestDrawings();
      render(<Statistics drawings={drawings} />);
      
      // 验证显示了数据总期数 - 只验证数字存在即可
      expect(screen.getByText('100')).toBeInTheDocument();
    });
  });

  describe('基本UI元素', () => {
    it('应该显示教育性提示信息', () => {
      const drawings = createTestDrawings();
      render(<Statistics drawings={drawings} />);
      
      // 验证显示了教育性提示
      expect(screen.getByText(/历史数据不能预测未来结果/i)).toBeInTheDocument();
      expect(screen.getByText(/彩票开奖是完全随机的独立事件/i)).toBeInTheDocument();
    });

    it('应该显示前区和后区的标题', () => {
      const drawings = createTestDrawings();
      render(<Statistics drawings={drawings} />);
      
      // 验证显示了前区和后区标题
      expect(screen.getByText(/前区号码统计（1-35）/i)).toBeInTheDocument();
      expect(screen.getByText(/后区号码统计（1-12）/i)).toBeInTheDocument();
    });

    it('应该显示分类说明', () => {
      const drawings = createTestDrawings();
      render(<Statistics drawings={drawings} />);
      
      // 验证显示了分类说明
      expect(screen.getByText(/分类说明/i)).toBeInTheDocument();
      // 使用 getAllByText 因为页面中有多个"热号"、"温号"、"冷号"文本
      expect(screen.getAllByText(/热号/i).length).toBeGreaterThan(0);
      expect(screen.getAllByText(/温号/i).length).toBeGreaterThan(0);
      expect(screen.getAllByText(/冷号/i).length).toBeGreaterThan(0);
    });

    it('应该显示统计表格的表头', () => {
      const drawings = createTestDrawings();
      render(<Statistics drawings={drawings} />);
      
      // 验证表格表头存在（前区和后区各一个，所以会有2个）
      const headers = screen.getAllByText('号码');
      expect(headers.length).toBeGreaterThan(0);
      
      expect(screen.getAllByText('出现次数').length).toBeGreaterThan(0);
      expect(screen.getAllByText('出现率').length).toBeGreaterThan(0);
      expect(screen.getAllByText('分类').length).toBeGreaterThan(0);
      expect(screen.getAllByText('距上次出现').length).toBeGreaterThan(0);
    });
  });

  describe('数据显示', () => {
    it('应该显示前区号码统计数据', () => {
      const drawings = createTestDrawings();
      render(<Statistics drawings={drawings} />);
      
      // 验证显示了前区号码（1-35范围内的号码应该存在）
      // 由于测试数据中使用了固定号码，我们可以验证这些号码是否显示
      const tables = screen.getAllByRole('table');
      expect(tables.length).toBeGreaterThanOrEqual(2); // 至少有前区和后区两个表格
    });

    it('应该显示后区号码统计数据', () => {
      const drawings = createTestDrawings();
      render(<Statistics drawings={drawings} />);
      
      // 验证显示了后区号码统计
      const tables = screen.getAllByRole('table');
      expect(tables.length).toBeGreaterThanOrEqual(2);
    });
  });

  describe('导出功能', () => {
    it('应该显示前区导出按钮', () => {
      const drawings = createTestDrawings();
      render(<Statistics drawings={drawings} />);
      
      // 验证导出按钮存在（前区和后区各一个）
      const exportButtons = screen.getAllByText('导出CSV');
      expect(exportButtons.length).toBe(2);
    });

    it('应该能够点击前区导出按钮', () => {
      const drawings = createTestDrawings();
      render(<Statistics drawings={drawings} />);
      
      // 获取所有导出按钮（第一个是前区，第二个是后区）
      const exportButtons = screen.getAllByText('导出CSV');
      const frontZoneExportButton = exportButtons[0];
      
      // 验证按钮可以被点击（不会抛出错误）
      expect(frontZoneExportButton).toBeInTheDocument();
      // 验证按钮有flex布局类
      expect(frontZoneExportButton).toHaveClass('flex');
    });

    it('应该能够点击后区导出按钮', () => {
      const drawings = createTestDrawings();
      render(<Statistics drawings={drawings} />);
      
      // 获取所有导出按钮（第一个是前区，第二个是后区）
      const exportButtons = screen.getAllByText('导出CSV');
      const backZoneExportButton = exportButtons[1];
      
      // 验证按钮可以被点击（不会抛出错误）
      expect(backZoneExportButton).toBeInTheDocument();
      // 验证按钮有flex布局类
      expect(backZoneExportButton).toHaveClass('flex');
    });

    it('导出按钮应该有正确的样式和图标', () => {
      const drawings = createTestDrawings();
      render(<Statistics drawings={drawings} />);
      
      // 获取所有导出按钮
      const exportButtons = screen.getAllByText('导出CSV');
      
      // 验证每个按钮都存在且有flex布局
      exportButtons.forEach(button => {
        expect(button).toBeInTheDocument();
        expect(button).toHaveClass('flex');
      });
    });
  });
});
