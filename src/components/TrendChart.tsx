/**
 * TrendChart 组件
 * 显示号码遗漏值趋势的折线图
 */

import React, { useMemo } from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ChartOptions,
} from 'chart.js';
import { Drawing } from '../types';
import { calculateMissingValues } from '../services/StatisticsService';

// 注册 Chart.js 组件
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

interface TrendChartProps {
  /** 开奖数据数组 */
  drawings: Drawing[];
  /** 要显示趋势的号码数组 */
  numbers: number[];
  /** 区域类型：前区或后区 */
  zone: 'front' | 'back';
}

/**
 * TrendChart 组件
 * 使用 Chart.js 创建折线图，显示号码遗漏值趋势
 * 使用 React.memo 优化性能，避免不必要的重新渲染
 */
export const TrendChart = React.memo(function TrendChart({ drawings, numbers, zone }: TrendChartProps) {
  // 生成颜色数组
  const colors = [
    'rgba(239, 68, 68, 1)',    // 红色
    'rgba(59, 130, 246, 1)',   // 蓝色
    'rgba(34, 197, 94, 1)',    // 绿色
    'rgba(251, 191, 36, 1)',   // 黄色
    'rgba(168, 85, 247, 1)',   // 紫色
    'rgba(236, 72, 153, 1)',   // 粉色
    'rgba(20, 184, 166, 1)',   // 青色
    'rgba(249, 115, 22, 1)',   // 橙色
  ];

  // 使用 useMemo 缓存数据集，避免每次渲染都重新计算
  const datasets = useMemo(() => numbers.map((number, index) => {
    const missingValues = calculateMissingValues(drawings, number, zone);
    const color = colors[index % colors.length];
    
    return {
      label: `号码 ${number}`,
      data: missingValues,
      borderColor: color,
      backgroundColor: color.replace('1)', '0.1)'),
      borderWidth: 2,
      pointRadius: 2,
      pointHoverRadius: 4,
      tension: 0.1, // 平滑曲线
    };
  }), [drawings, numbers, zone]);

  // 使用 useMemo 缓存图表数据
  const chartData = useMemo(() => ({
    labels: drawings.map((drawing, index) => {
      // 每隔一定期数显示期号，避免标签过密
      const showEvery = Math.ceil(drawings.length / 10);
      return index % showEvery === 0 ? drawing.id : '';
    }),
    datasets,
  }), [drawings, datasets]);

  // 使用 useMemo 缓存图表配置选项
  const options: ChartOptions<'line'> = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index',
      intersect: false,
    },
    plugins: {
      legend: {
        display: true,
        position: 'top',
        labels: {
          boxWidth: 12,
          padding: 10,
          font: {
            size: 11,
          },
        },
      },
      title: {
        display: true,
        text: `${zone === 'front' ? '前区' : '后区'}号码遗漏值趋势`,
        font: {
          size: 16,
          weight: 'bold',
        },
        padding: {
          top: 10,
          bottom: 20,
        },
      },
      tooltip: {
        callbacks: {
          title: (context) => {
            const index = context[0].dataIndex;
            const drawing = drawings[index];
            return `期号: ${drawing.id} (${drawing.date})`;
          },
          label: (context) => {
            return `${context.dataset.label}: 遗漏 ${context.parsed.y} 期`;
          },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          precision: 0,
        },
        title: {
          display: true,
          text: '遗漏期数',
        },
      },
      x: {
        title: {
          display: true,
          text: '期号',
        },
        ticks: {
          maxRotation: 45,
          minRotation: 45,
          autoSkip: true,
          maxTicksLimit: 15,
        },
      },
    },
  }), [drawings, zone]);

  return (
    <div className="w-full h-96 p-4">
      <Line data={chartData} options={options} />
    </div>
  );
});
