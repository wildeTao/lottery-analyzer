/**
 * Statistics 组件
 * 统计分析页面，显示号码频率统计和可视化图表
 * 使用 React.memo 和 useMemo 优化性能
 */

import { useState, useMemo, useCallback } from 'react';
import type { Drawing, StatisticsPeriod } from '../types';
import { calculateFrequency } from '../services/StatisticsService';
import { FrequencyChart } from './FrequencyChart';
import { TrendChart } from './TrendChart';
import { exportToCSV } from '../utils/CSVParser';

interface StatisticsProps {
  /** 开奖数据数组 */
  drawings: Drawing[];
}

/**
 * Statistics 组件
 * 提供统计周期选择、号码统计表格和可视化图表
 */
export function Statistics({ drawings }: StatisticsProps) {
  const [period, setPeriod] = useState<StatisticsPeriod>('last30');

  // 计算前区和后区的统计数据
  const frontZoneStats = useMemo(
    () => calculateFrequency(drawings, 'front', period),
    [drawings, period]
  );

  const backZoneStats = useMemo(
    () => calculateFrequency(drawings, 'back', period),
    [drawings, period]
  );

  // 获取热号用于趋势图展示（前5个）
  const topFrontNumbers = useMemo(
    () => frontZoneStats.slice(0, 5).map(stat => stat.number),
    [frontZoneStats]
  );

  const topBackNumbers = useMemo(
    () => backZoneStats.slice(0, 5).map(stat => stat.number),
    [backZoneStats]
  );

  // 使用 useCallback 缓存函数，避免子组件不必要的重新渲染
  const getCategoryColor = useCallback((category: 'hot' | 'warm' | 'cold'): string => {
    switch (category) {
      case 'hot':
        return 'badge-hot';
      case 'warm':
        return 'badge-warm';
      case 'cold':
        return 'badge-cold';
    }
  }, []);

  // 使用 useCallback 缓存函数
  const getCategoryLabel = useCallback((category: 'hot' | 'warm' | 'cold'): string => {
    switch (category) {
      case 'hot':
        return '热号';
      case 'warm':
        return '温号';
      case 'cold':
        return '冷号';
    }
  }, []);

  // 使用 useCallback 缓存函数
  const getPeriodLabel = useCallback((p: StatisticsPeriod): string => {
    switch (p) {
      case 'last30':
        return '最近30期';
      case 'last60':
        return '最近60期';
      case 'last90':
        return '最近90期';
      case 'all':
        return '全部';
    }
  }, []);

  // 使用 useCallback 缓存导出函数
  const handleExportFrontZone = useCallback(() => {
    const csv = exportToCSV(frontZoneStats, 'front');
    downloadCSV(csv, `前区统计_${getPeriodLabel(period)}_${new Date().toISOString().split('T')[0]}.csv`);
  }, [frontZoneStats, period, getPeriodLabel]);

  // 使用 useCallback 缓存导出函数
  const handleExportBackZone = useCallback(() => {
    const csv = exportToCSV(backZoneStats, 'back');
    downloadCSV(csv, `后区统计_${getPeriodLabel(period)}_${new Date().toISOString().split('T')[0]}.csv`);
  }, [backZoneStats, period, getPeriodLabel]);

  // 使用 useCallback 缓存下载函数
  const downloadCSV = useCallback((content: string, filename: string) => {
    // 添加BOM以支持中文
    const BOM = '\uFEFF';
    const blob = new Blob([BOM + content], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // 释放URL对象
    URL.revokeObjectURL(url);
  }, []);

  // 如果没有数据，显示提示
  if (drawings.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="card p-8 md:p-12 text-center max-w-2xl mx-auto">
          <div className="w-20 h-20 mx-auto mb-4 bg-warning-100 rounded-full flex items-center justify-center">
            <svg className="w-10 h-10 text-warning-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h3 className="text-xl font-semibold text-gray-800 mb-2">暂无数据</h3>
          <p className="text-gray-600">
            请先导入开奖数据后再查看统计分析
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6 md:py-8">
      {/* 教育性提示 */}
      <div className="bg-gradient-to-r from-primary-50 to-primary-100 border-l-4 border-primary-500 rounded-lg p-4 md:p-5 mb-6 shadow-soft">
        <div className="flex items-start gap-3">
          <svg className="w-6 h-6 text-primary-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
          </svg>
          <p className="text-primary-900 text-sm md:text-base leading-relaxed">
            <strong className="font-semibold">重要提示：</strong>历史数据不能预测未来结果。彩票开奖是完全随机的独立事件，每个号码组合的中奖概率相等。本统计仅用于数据分析和教育目的。
          </p>
        </div>
      </div>

      {/* 统计周期选择器 */}
      <div className="card p-5 md:p-6 mb-6">
        <label htmlFor="period-selector" className="block text-gray-800 font-semibold mb-3 text-base md:text-lg">
          统计周期
        </label>
        <div className="flex flex-wrap gap-2 md:gap-3" role="group" aria-label="统计周期选择" id="period-selector">
          {(['last30', 'last60', 'last90', 'all'] as StatisticsPeriod[]).map(p => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-4 md:px-6 py-2 md:py-2.5 rounded-lg font-medium transition-all duration-200 text-sm md:text-base ${
                period === p
                  ? 'btn-primary'
                  : 'btn-secondary'
              }`}
              aria-pressed={period === p}
              aria-label={`选择${getPeriodLabel(p)}统计周期`}
            >
              {getPeriodLabel(p)}
            </button>
          ))}
        </div>
        <div className="mt-4 flex items-center gap-2 text-sm text-gray-600">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <span>当前数据：共 <strong className="text-gray-800">{drawings.length}</strong> 期</span>
        </div>
      </div>

      {/* 前区统计 */}
      <div className="mb-8 md:mb-12">
        <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-6">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-800 flex items-center gap-2">
            <span className="w-2 h-8 bg-frontZone rounded"></span>
            前区号码统计（1-35）
          </h2>
          <button
            onClick={handleExportFrontZone}
            className="btn-success flex items-center gap-2 justify-center"
            aria-label="导出前区统计数据"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            <span>导出CSV</span>
          </button>
        </div>

        {/* 前区频率图表 */}
        <div className="card mb-6">
          <FrequencyChart
            data={frontZoneStats}
            title="前区号码出现频率"
            zone="front"
          />
        </div>

        {/* 前区统计表格 */}
        <div className="card overflow-hidden mb-6">
          <div className="overflow-x-auto scrollbar-thin">
            <table className="min-w-full divide-y divide-gray-200" role="table" aria-label="前区号码统计表">
              <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                <tr role="row">
                  <th scope="col" className="px-4 md:px-6 py-3 md:py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    号码
                  </th>
                  <th scope="col" className="px-4 md:px-6 py-3 md:py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    出现次数
                  </th>
                  <th scope="col" className="px-4 md:px-6 py-3 md:py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    出现率
                  </th>
                  <th scope="col" className="px-4 md:px-6 py-3 md:py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    分类
                  </th>
                  <th scope="col" className="px-4 md:px-6 py-3 md:py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    距上次出现
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {frontZoneStats.map((stat, index) => (
                  <tr key={stat.number} className="hover:bg-gray-50 transition-colors" role="row">
                    <td className="px-4 md:px-6 py-3 md:py-4 whitespace-nowrap" role="cell">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-500" aria-label={`排名第${index + 1}`}>#{index + 1}</span>
                        <span className="text-lg md:text-xl font-bold text-gray-900">
                          {stat.number.toString().padStart(2, '0')}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 md:px-6 py-3 md:py-4 whitespace-nowrap" role="cell">
                      <span className="text-gray-800 font-medium">{stat.count}</span>
                    </td>
                    <td className="px-4 md:px-6 py-3 md:py-4 whitespace-nowrap" role="cell">
                      <span className="text-gray-800 font-medium">{stat.rate.toFixed(2)}%</span>
                    </td>
                    <td className="px-4 md:px-6 py-3 md:py-4 whitespace-nowrap" role="cell">
                      <span className={getCategoryColor(stat.category)} aria-label={`分类：${getCategoryLabel(stat.category)}`}>
                        {getCategoryLabel(stat.category)}
                      </span>
                    </td>
                    <td className="px-4 md:px-6 py-3 md:py-4 whitespace-nowrap text-gray-700" role="cell">
                      {stat.lastAppearance} 期
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* 前区趋势图 */}
        {topFrontNumbers.length > 0 && (
          <div className="card">
            <TrendChart
              drawings={drawings}
              numbers={topFrontNumbers}
              zone="front"
            />
          </div>
        )}
      </div>

      {/* 后区统计 */}
      <div className="mb-8 md:mb-12">
        <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-6">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-800 flex items-center gap-2">
            <span className="w-2 h-8 bg-backZone rounded"></span>
            后区号码统计（1-12）
          </h2>
          <button
            onClick={handleExportBackZone}
            className="btn-success flex items-center gap-2 justify-center"
            aria-label="导出后区统计数据"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            <span>导出CSV</span>
          </button>
        </div>

        {/* 后区频率图表 */}
        <div className="card mb-6">
          <FrequencyChart
            data={backZoneStats}
            title="后区号码出现频率"
            zone="back"
          />
        </div>

        {/* 后区统计表格 */}
        <div className="card overflow-hidden mb-6">
          <div className="overflow-x-auto scrollbar-thin">
            <table className="min-w-full divide-y divide-gray-200" role="table" aria-label="后区号码统计表">
              <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                <tr role="row">
                  <th scope="col" className="px-4 md:px-6 py-3 md:py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    号码
                  </th>
                  <th scope="col" className="px-4 md:px-6 py-3 md:py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    出现次数
                  </th>
                  <th scope="col" className="px-4 md:px-6 py-3 md:py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    出现率
                  </th>
                  <th scope="col" className="px-4 md:px-6 py-3 md:py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    分类
                  </th>
                  <th scope="col" className="px-4 md:px-6 py-3 md:py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    距上次出现
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {backZoneStats.map((stat, index) => (
                  <tr key={stat.number} className="hover:bg-gray-50 transition-colors" role="row">
                    <td className="px-4 md:px-6 py-3 md:py-4 whitespace-nowrap" role="cell">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-500" aria-label={`排名第${index + 1}`}>#{index + 1}</span>
                        <span className="text-lg md:text-xl font-bold text-gray-900">
                          {stat.number.toString().padStart(2, '0')}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 md:px-6 py-3 md:py-4 whitespace-nowrap" role="cell">
                      <span className="text-gray-800 font-medium">{stat.count}</span>
                    </td>
                    <td className="px-4 md:px-6 py-3 md:py-4 whitespace-nowrap" role="cell">
                      <span className="text-gray-800 font-medium">{stat.rate.toFixed(2)}%</span>
                    </td>
                    <td className="px-4 md:px-6 py-3 md:py-4 whitespace-nowrap" role="cell">
                      <span className={getCategoryColor(stat.category)} aria-label={`分类：${getCategoryLabel(stat.category)}`}>
                        {getCategoryLabel(stat.category)}
                      </span>
                    </td>
                    <td className="px-4 md:px-6 py-3 md:py-4 whitespace-nowrap text-gray-700" role="cell">
                      {stat.lastAppearance} 期
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* 后区趋势图 */}
        {topBackNumbers.length > 0 && (
          <div className="card">
            <TrendChart
              drawings={drawings}
              numbers={topBackNumbers}
              zone="back"
            />
          </div>
        )}
      </div>

      {/* 图例说明 */}
      <div className="card p-5 md:p-6">
        <h3 className="text-lg md:text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <svg className="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
          </svg>
          分类说明
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-center gap-3 p-4 bg-danger-50 rounded-lg border border-danger-200">
            <span className="badge-hot">
              热号
            </span>
            <span className="text-sm text-gray-700">
              出现频率较高（前30%）
            </span>
          </div>
          <div className="flex items-center gap-3 p-4 bg-warning-50 rounded-lg border border-warning-200">
            <span className="badge-warm">
              温号
            </span>
            <span className="text-sm text-gray-700">
              出现频率中等（中间40%）
            </span>
          </div>
          <div className="flex items-center gap-3 p-4 bg-primary-50 rounded-lg border border-primary-200">
            <span className="badge-cold">
              冷号
            </span>
            <span className="text-sm text-gray-700">
              出现频率较低（后30%）
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
