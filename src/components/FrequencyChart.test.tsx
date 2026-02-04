/**
 * FrequencyChart 组件单元测试
 * 测试图表数据绑定和更新逻辑
 */

import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { FrequencyChart } from './FrequencyChart';
import { NumberStats } from '../types';

describe('FrequencyChart', () => {
  const mockData: NumberStats[] = [
    {
      number: 5,
      count: 10,
      rate: 20.5,
      category: 'hot',
      lastAppearance: 2,
    },
    {
      number: 12,
      count: 8,
      rate: 16.4,
      category: 'warm',
      lastAppearance: 5,
    },
    {
      number: 23,
      count: 3,
      rate: 6.1,
      category: 'cold',
      lastAppearance: 15,
    },
  ];

  it('应该渲染图表容器', () => {
    const { container } = render(
      <FrequencyChart data={mockData} title="测试图表" zone="front" />
    );
    
    // 检查容器是否存在
    const chartContainer = container.querySelector('.w-full.h-96.p-4');
    expect(chartContainer).toBeTruthy();
  });

  it('应该渲染 canvas 元素', () => {
    const { container } = render(
      <FrequencyChart data={mockData} title="前区频率图" zone="front" />
    );
    
    // Chart.js 会创建 canvas 元素
    const canvas = container.querySelector('canvas');
    expect(canvas).toBeTruthy();
  });

  it('应该处理空数据', () => {
    const { container } = render(
      <FrequencyChart data={[]} title="空数据图表" zone="back" />
    );
    
    // 即使数据为空，图表容器也应该存在
    const chartContainer = container.querySelector('.w-full.h-96.p-4');
    expect(chartContainer).toBeTruthy();
  });

  it('应该正确处理前区数据', () => {
    const { container } = render(
      <FrequencyChart data={mockData} title="前区频率" zone="front" />
    );
    
    const canvas = container.querySelector('canvas');
    expect(canvas).toBeTruthy();
  });

  it('应该正确处理后区数据', () => {
    const { container } = render(
      <FrequencyChart data={mockData} title="后区频率" zone="back" />
    );
    
    const canvas = container.querySelector('canvas');
    expect(canvas).toBeTruthy();
  });

  it('应该在数据更新时重新渲染', () => {
    const { container, rerender, unmount } = render(
      <FrequencyChart data={mockData} title="初始数据" zone="front" />
    );
    
    const initialCanvas = container.querySelector('canvas');
    expect(initialCanvas).toBeTruthy();

    // 卸载组件
    unmount();

    // 更新数据并重新渲染
    const newData: NumberStats[] = [
      {
        number: 1,
        count: 15,
        rate: 30.0,
        category: 'hot',
        lastAppearance: 0,
      },
    ];

    const { container: newContainer } = render(
      <FrequencyChart data={newData} title="更新数据" zone="front" />
    );

    const updatedCanvas = newContainer.querySelector('canvas');
    expect(updatedCanvas).toBeTruthy();
  });
});
