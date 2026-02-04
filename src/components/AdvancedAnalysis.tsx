/**
 * AdvancedAnalysis 组件
 * 高级统计分析组件
 */

import { useMemo } from 'react';
import type { Drawing } from '../types';
import { generateAnalysisReport } from '../services/AdvancedAnalysisService';

interface AdvancedAnalysisProps {
  drawings: Drawing[];
}

export function AdvancedAnalysis({ drawings }: AdvancedAnalysisProps) {
  // 生成分析报告
  const report = useMemo(() => {
    if (drawings.length === 0) return null;
    return generateAnalysisReport(drawings);
  }, [drawings]);

  if (drawings.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="card p-8 text-center">
          <svg className="w-16 h-16 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
          <h2 className="text-xl font-semibold text-gray-700 mb-2">暂无数据</h2>
          <p className="text-gray-500">请先导入开奖数据</p>
        </div>
      </div>
    );
  }

  if (!report) return null;

  return (
    <div className="container mx-auto px-4 py-6 md:py-8 max-w-7xl">
      <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-6 md:mb-8 animate-fade-in">
        高级统计分析
      </h1>

      {/* 数据概览 */}
      <div className="card p-6 mb-6 animate-slide-up">
        <div className="flex items-center gap-3 mb-4">
          <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <h2 className="text-xl font-semibold text-gray-800">数据概览</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="text-sm md:text-base text-gray-600 mb-1">总期数</div>
            <div className="text-2xl font-bold text-primary-600">{drawings.length}</div>
          </div>
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="text-sm md:text-base text-gray-600 mb-1">前区样本</div>
            <div className="text-2xl font-bold text-primary-600">{drawings.length * 5}</div>
          </div>
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="text-sm md:text-base text-gray-600 mb-1">后区样本</div>
            <div className="text-2xl font-bold text-primary-600">{drawings.length * 2}</div>
          </div>
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="text-sm md:text-base text-gray-600 mb-1">时间跨度</div>
            <div className="text-sm md:text-base font-semibold text-gray-700">
              {drawings[drawings.length - 1]?.date} 至 {drawings[0]?.date}
            </div>
          </div>
        </div>
      </div>

      {/* 1. 卡方检验 */}
      <div className="card p-6 mb-6 animate-slide-up animation-delay-100">
        <div className="flex items-center gap-3 mb-4">
          <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <h2 className="text-xl font-semibold text-gray-800">1. 卡方检验（随机性验证）</h2>
        </div>
        <p className="text-sm md:text-base text-gray-600 mb-4">验证号码分布是否符合均匀分布（P值 &gt; 0.05 表示随机）</p>
        
        <div className="grid md:grid-cols-2 gap-4">
          {/* 前区 */}
          <div className={`border-2 rounded-lg p-4 ${report.chiSquareTest.front.isRandom ? 'border-success-300 bg-success-50' : 'border-warning-300 bg-warning-50'}`}>
            <h3 className="font-semibold text-gray-800 mb-3">前区号码</h3>
            <div className="space-y-2 text-sm md:text-base">
              <div className="flex justify-between">
                <span className="text-gray-600">卡方统计量：</span>
                <span className="font-semibold">{report.chiSquareTest.front.chi2.toFixed(4)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">P值：</span>
                <span className="font-semibold">{report.chiSquareTest.front.pValue.toFixed(4)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">样本数：</span>
                <span className="font-semibold">{report.chiSquareTest.front.sampleSize}</span>
              </div>
              <div className="pt-2 border-t">
                <div className="flex items-center gap-2">
                  {report.chiSquareTest.front.isRandom ? (
                    <>
                      <svg className="w-5 h-5 text-success-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      <span className="text-success-700 font-semibold">符合随机分布</span>
                    </>
                  ) : (
                    <>
                      <svg className="w-5 h-5 text-warning-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                      </svg>
                      <span className="text-warning-700 font-semibold">可能存在偏差</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* 后区 */}
          <div className={`border-2 rounded-lg p-4 ${report.chiSquareTest.back.isRandom ? 'border-success-300 bg-success-50' : 'border-warning-300 bg-warning-50'}`}>
            <h3 className="font-semibold text-gray-800 mb-3">后区号码</h3>
            <div className="space-y-2 text-sm md:text-base">
              <div className="flex justify-between">
                <span className="text-gray-600">卡方统计量：</span>
                <span className="font-semibold">{report.chiSquareTest.back.chi2.toFixed(4)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">P值：</span>
                <span className="font-semibold">{report.chiSquareTest.back.pValue.toFixed(4)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">样本数：</span>
                <span className="font-semibold">{report.chiSquareTest.back.sampleSize}</span>
              </div>
              <div className="pt-2 border-t">
                <div className="flex items-center gap-2">
                  {report.chiSquareTest.back.isRandom ? (
                    <>
                      <svg className="w-5 h-5 text-success-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      <span className="text-success-700 font-semibold">符合随机分布</span>
                    </>
                  ) : (
                    <>
                      <svg className="w-5 h-5 text-warning-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                      </svg>
                      <span className="text-warning-700 font-semibold">可能存在偏差</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. 连号分析 */}
      <div className="card p-6 mb-6 animate-slide-up animation-delay-200">
        <div className="flex items-center gap-3 mb-4">
          <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
          <h2 className="text-xl font-semibold text-gray-800">2. 连号分析</h2>
        </div>
        <p className="text-sm md:text-base text-gray-600 mb-4">统计连续号码（如12-13）出现的频率</p>
        
        <div className="mb-4">
          <div className="text-sm md:text-base text-gray-600 mb-2">平均连号数：<span className="font-bold text-primary-600 text-lg">{report.consecutiveNumbers.average.toFixed(2)}</span> 组</div>
        </div>
        
        <div className="space-y-2">
          {Object.entries(report.consecutiveNumbers.distribution)
            .sort((a, b) => parseInt(a[0]) - parseInt(b[0]))
            .map(([count, freq]) => {
            const percentage = (freq / report.consecutiveNumbers.totalDraws) * 100;
            return (
              <div key={count} className="flex items-center gap-3">
                <div className="w-20 text-sm md:text-base text-gray-700 font-medium">{count}组连号</div>
                <div className="flex-1">
                  <div className="bg-gray-200 rounded-full h-6 overflow-hidden">
                    <div 
                      className="bg-primary-500 h-full flex items-center justify-end pr-2 text-white text-xs md:text-sm font-semibold transition-all duration-500"
                      style={{ width: `${percentage}%` }}
                    >
                      {percentage > 10 && `${percentage.toFixed(1)}%`}
                    </div>
                  </div>
                </div>
                <div className="w-32 text-sm md:text-base text-gray-600 text-right">
                  {freq} 期 ({percentage.toFixed(2)}%)
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. 奇偶比例分析 */}
      <div className="card p-6 mb-6 animate-slide-up animation-delay-300">
        <div className="flex items-center gap-3 mb-4">
          <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
          </svg>
          <h2 className="text-xl font-semibold text-gray-800">3. 奇偶比例分析</h2>
        </div>
        <p className="text-sm md:text-base text-gray-600 mb-4">分析奇数和偶数号码的分布</p>
        
        <div className="space-y-2">
          {Object.entries(report.oddEvenRatio.distribution)
            .sort((a, b) => b[1] - a[1])
            .map(([ratio, freq]) => {
            const percentage = (freq / report.oddEvenRatio.totalDraws) * 100;
            return (
              <div key={ratio} className="flex items-center gap-3">
                <div className="w-24 text-sm md:text-base text-gray-700 font-medium">{ratio} (奇:偶)</div>
                <div className="flex-1">
                  <div className="bg-gray-200 rounded-full h-6 overflow-hidden">
                    <div 
                      className="bg-gradient-to-r from-primary-500 to-primary-600 h-full flex items-center justify-end pr-2 text-white text-xs md:text-sm font-semibold transition-all duration-500"
                      style={{ width: `${percentage}%` }}
                    >
                      {percentage > 10 && `${percentage.toFixed(1)}%`}
                    </div>
                  </div>
                </div>
                <div className="w-32 text-sm md:text-base text-gray-600 text-right">
                  {freq} 期 ({percentage.toFixed(2)}%)
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. 大小号分析 */}
      <div className="card p-6 mb-6 animate-slide-up animation-delay-400">
        <div className="flex items-center gap-3 mb-4">
          <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3" />
          </svg>
          <h2 className="text-xl font-semibold text-gray-800">4. 大小号分析</h2>
        </div>
        <p className="text-sm md:text-base text-gray-600 mb-4">分析大号(18-35)和小号(1-17)的分布</p>
        
        <div className="space-y-2">
          {Object.entries(report.sizeRatio.distribution)
            .sort((a, b) => b[1] - a[1])
            .map(([ratio, freq]) => {
            const percentage = (freq / report.sizeRatio.totalDraws) * 100;
            return (
              <div key={ratio} className="flex items-center gap-3">
                <div className="w-24 text-sm md:text-base text-gray-700 font-medium">{ratio} (小:大)</div>
                <div className="flex-1">
                  <div className="bg-gray-200 rounded-full h-6 overflow-hidden">
                    <div 
                      className="bg-gradient-to-r from-success-500 to-success-600 h-full flex items-center justify-end pr-2 text-white text-xs md:text-sm font-semibold transition-all duration-500"
                      style={{ width: `${percentage}%` }}
                    >
                      {percentage > 10 && `${percentage.toFixed(1)}%`}
                    </div>
                  </div>
                </div>
                <div className="w-32 text-sm md:text-base text-gray-600 text-right">
                  {freq} 期 ({percentage.toFixed(2)}%)
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 5. 和值分析 */}
      <div className="card p-6 mb-6 animate-slide-up animation-delay-500">
        <div className="flex items-center gap-3 mb-4">
          <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
          </svg>
          <h2 className="text-xl font-semibold text-gray-800">5. 和值分析</h2>
        </div>
        <p className="text-sm md:text-base text-gray-600 mb-4">分析前区5个号码的和值分布</p>
        
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-4">
          <div className="bg-gray-50 rounded-lg p-3">
            <div className="text-xs md:text-sm text-gray-600 mb-1">最小值</div>
            <div className="text-xl font-bold text-gray-800">{report.sumValue.min}</div>
          </div>
          <div className="bg-gray-50 rounded-lg p-3">
            <div className="text-xs md:text-sm text-gray-600 mb-1">最大值</div>
            <div className="text-xl font-bold text-gray-800">{report.sumValue.max}</div>
          </div>
          <div className="bg-primary-50 rounded-lg p-3">
            <div className="text-xs md:text-sm text-gray-600 mb-1">平均值</div>
            <div className="text-xl font-bold text-primary-600">{report.sumValue.mean.toFixed(2)}</div>
          </div>
          <div className="bg-gray-50 rounded-lg p-3">
            <div className="text-xs md:text-sm text-gray-600 mb-1">中位数</div>
            <div className="text-xl font-bold text-gray-800">{report.sumValue.median.toFixed(2)}</div>
          </div>
          <div className="bg-gray-50 rounded-lg p-3">
            <div className="text-xs md:text-sm text-gray-600 mb-1">理论值</div>
            <div className="text-xl font-bold text-gray-800">{report.sumValue.theoreticalMean.toFixed(2)}</div>
          </div>
        </div>
        
        <div className="space-y-2">
          {Object.entries(report.sumValue.distribution).map(([range, freq]) => {
            const percentage = (freq / drawings.length) * 100;
            return (
              <div key={range} className="flex items-center gap-3">
                <div className="w-24 text-sm md:text-base text-gray-700 font-medium">{range}</div>
                <div className="flex-1">
                  <div className="bg-gray-200 rounded-full h-6 overflow-hidden">
                    <div 
                      className="bg-gradient-to-r from-warning-500 to-warning-600 h-full flex items-center justify-end pr-2 text-white text-xs md:text-sm font-semibold transition-all duration-500"
                      style={{ width: `${percentage}%` }}
                    >
                      {percentage > 10 && `${percentage.toFixed(1)}%`}
                    </div>
                  </div>
                </div>
                <div className="w-32 text-sm md:text-base text-gray-600 text-right">
                  {freq} 期 ({percentage.toFixed(2)}%)
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 6. AC值分析 */}
      <div className="card p-6 mb-6 animate-slide-up animation-delay-600">
        <div className="flex items-center gap-3 mb-4">
          <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
          </svg>
          <h2 className="text-xl font-semibold text-gray-800">6. AC值分析（离散度）</h2>
        </div>
        <p className="text-sm md:text-base text-gray-600 mb-4">AC值越大，号码分布越分散；AC值越小，号码分布越集中</p>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          <div className="bg-gray-50 rounded-lg p-3">
            <div className="text-xs md:text-sm text-gray-600 mb-1">最小值</div>
            <div className="text-xl font-bold text-gray-800">{report.acValue.min}</div>
          </div>
          <div className="bg-gray-50 rounded-lg p-3">
            <div className="text-xs md:text-sm text-gray-600 mb-1">最大值</div>
            <div className="text-xl font-bold text-gray-800">{report.acValue.max}</div>
          </div>
          <div className="bg-primary-50 rounded-lg p-3">
            <div className="text-xs md:text-sm text-gray-600 mb-1">平均值</div>
            <div className="text-xl font-bold text-primary-600">{report.acValue.mean.toFixed(2)}</div>
          </div>
          <div className="bg-gray-50 rounded-lg p-3">
            <div className="text-xs md:text-sm text-gray-600 mb-1">中位数</div>
            <div className="text-xl font-bold text-gray-800">{report.acValue.median.toFixed(2)}</div>
          </div>
        </div>
        
        <div className="space-y-2">
          {Object.entries(report.acValue.distribution)
            .sort((a, b) => parseInt(a[0]) - parseInt(b[0]))
            .map(([ac, freq]) => {
            const percentage = (freq / drawings.length) * 100;
            return (
              <div key={ac} className="flex items-center gap-3">
                <div className="w-20 text-sm md:text-base text-gray-700 font-medium">AC = {ac}</div>
                <div className="flex-1">
                  <div className="bg-gray-200 rounded-full h-6 overflow-hidden">
                    <div 
                      className="bg-gradient-to-r from-danger-500 to-danger-600 h-full flex items-center justify-end pr-2 text-white text-xs md:text-sm font-semibold transition-all duration-500"
                      style={{ width: `${percentage}%` }}
                    >
                      {percentage > 10 && `${percentage.toFixed(1)}%`}
                    </div>
                  </div>
                </div>
                <div className="w-32 text-sm md:text-base text-gray-600 text-right">
                  {freq} 期 ({percentage.toFixed(2)}%)
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
