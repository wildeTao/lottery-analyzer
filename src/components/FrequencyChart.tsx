/**
 * FrequencyChart 组件
 * 显示号码出现频率的柱状图
 */

import React, { useMemo } from 'react';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ChartOptions,
} from 'chart.js';
import { NumberStats } from '../types';

// 注册 Chart.js 组件
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

interface FrequencyChartProps {
  /** 号码统计数据 */
  data: NumberStats[];
  /** 图表标题 */
  title: string;
  /** 区域类型：前区或后区 */
  zone: 'front' | 'back';
}

/**
 * FrequencyChart 组件
 * 使用 Chart.js 创建柱状图，显示号码出现频率
 * 使用 React.memo 优化性能，避免不必要的重新渲染
 */
export const FrequencyChart = React.memo(function FrequencyChart({ data, title, zone }: FrequencyChartProps) {
  // 根据分类获取颜色
  const getColor = (category: 'hot' | 'warm' | 'cold'): string => {
    switch (category) {
      case 'hot':
        return 'rgba(239, 68, 68, 0.8)'; // 红色 - 热号
      case 'warm':
        return 'rgba(251, 191, 36, 0.8)'; // 黄色 - 温号
      case 'cold':
        return 'rgba(59, 130, 246, 0.8)'; // 蓝色 - 冷号
    }
  };

  // 使用 useMemo 缓存图表数据，避免每次渲染都重新计算
  const chartData = useMemo(() => ({
    labels: data.map(item => item.number.toString()),
    datasets: [
      {
        label: '出现次数',
        data: data.map(item => item.count),
        backgroundColor: data.map(item => getColor(item.category)),
        borderColor: data.map(item => getColor(item.category).replace('0.8', '1')),
        borderWidth: 1,
      },
    ],
  }), [data]);

  // 使用 useMemo 缓存图表配置选项
  const options: ChartOptions<'bar'> = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      title: {
        display: true,
        text: title,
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
          label: (context) => {
            const stats = data[context.dataIndex];
            return [
              `出现次数: ${stats.count}`,
              `出现率: ${stats.rate.toFixed(2)}%`,
              `分类: ${stats.category === 'hot' ? '热号' : stats.category === 'warm' ? '温号' : '冷号'}`,
              `距上次出现: ${stats.lastAppearance} 期`,
            ];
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
          text: '出现次数',
        },
      },
      x: {
        title: {
          display: true,
          text: zone === 'front' ? '前区号码' : '后区号码',
        },
      },
    },
  }), [data, title, zone]);

  return (
    <div className="w-full h-96 p-4">
      <Bar data={chartData} options={options} />
    </div>
  );
});
