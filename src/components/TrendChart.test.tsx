/**
 * TrendChart 组件单元测试
 * 测试图表数据绑定和更新逻辑
 */

import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { TrendChart } from './TrendChart';
import { Drawing } from '../types';

describe('TrendChart', () => {
  const mockDrawings: Drawing[] = [
    {
      id: '2024001',
      date: '2024-01-01',
      frontZone: [1, 5, 12, 23, 35],
      backZone: [3, 8],
    },
    {
      id: '2024002',
      date: '2024-01-03',
      frontZone: [2, 5, 15, 20, 30],
      backZone: [1, 8],
    },
    {
      id: '2024003',
      date: '2024-01-05',
      frontZone: [3, 10, 12, 25, 33],
      backZone: [2, 8],
    },
  ];

  it('应该渲染图表容器', () => {
    const { container } = render(
      <TrendChart drawings={mockDrawings} numbers={[5, 12]} zone="front" />
    );
    
    // 检查容器是否存在
    const chartContainer = container.querySelector('.w-full.h-96.p-4');
    expect(chartContainer).toBeTruthy();
  });

  it('应该渲染 canvas 元素', () => {
    const { container } = render(
      <TrendChart drawings={mockDrawings} numbers={[5, 12]} zone="front" />
    );
    
    // Chart.js 会创建 canvas 元素
    const canvas = container.querySelector('canvas');
    expect(canvas).toBeTruthy();
  });

  it('应该处理空开奖数据', () => {
    const { container } = render(
      <TrendChart drawings={[]} numbers={[5]} zone="front" />
    );
    
    // 即使数据为空，图表容器也应该存在
    const chartContainer = container.querySelector('.w-full.h-96.p-4');
    expect(chartContainer).toBeTruthy();
  });

  it('应该处理空号码数组', () => {
    const { container } = render(
      <TrendChart drawings={mockDrawings} numbers={[]} zone="front" />
    );
    
    const canvas = container.querySelector('canvas');
    expect(canvas).toBeTruthy();
  });

  it('应该正确处理前区数据', () => {
    const { container } = render(
      <TrendChart drawings={mockDrawings} numbers={[5, 12, 23]} zone="front" />
    );
    
    const canvas = container.querySelector('canvas');
    expect(canvas).toBeTruthy();
  });

  it('应该正确处理后区数据', () => {
    const { container } = render(
      <TrendChart drawings={mockDrawings} numbers={[3, 8]} zone="back" />
    );
    
    const canvas = container.querySelector('canvas');
    expect(canvas).toBeTruthy();
  });

  it('应该在数据更新时重新渲染', () => {
    const { container, unmount } = render(
      <TrendChart drawings={mockDrawings} numbers={[5]} zone="front" />
    );
    
    const initialCanvas = container.querySelector('canvas');
    expect(initialCanvas).toBeTruthy();

    // 卸载组件
    unmount();

    // 更新号码并重新渲染
    const { container: newContainer } = render(
      <TrendChart drawings={mockDrawings} numbers={[12, 23]} zone="front" />
    );

    const updatedCanvas = newContainer.querySelector('canvas');
    expect(updatedCanvas).toBeTruthy();
  });

  it('应该处理多个号码', () => {
    const { container } = render(
      <TrendChart 
        drawings={mockDrawings} 
        numbers={[1, 5, 12, 23, 35]} 
        zone="front" 
      />
    );
    
    const canvas = container.querySelector('canvas');
    expect(canvas).toBeTruthy();
  });
});
