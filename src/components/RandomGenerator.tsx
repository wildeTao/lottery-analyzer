/**
 * RandomGenerator 组件
 * 随机号码生成页面，提供单注和批量生成功能
 * 使用 React.memo 和 useCallback 优化性能
 */

import { useState, useCallback } from 'react';
import type { LotteryNumber } from '../types';
import { generateLotteryNumber, generateMultiple } from '../services/RandomService';

/**
 * RandomGenerator 组件
 * 提供随机号码生成功能，包含单注生成和批量生成
 */
export function RandomGenerator() {
  const [generatedNumbers, setGeneratedNumbers] = useState<LotteryNumber[]>([]);
  const [batchCount, setBatchCount] = useState<number>(5);

  // 使用 useCallback 缓存生成函数
  const handleGenerate = useCallback(() => {
    const number = generateLotteryNumber();
    setGeneratedNumbers([number]);
  }, []);

  // 使用 useCallback 缓存批量生成函数
  const handleBatchGenerate = useCallback(() => {
    const numbers = generateMultiple(batchCount);
    setGeneratedNumbers(numbers);
  }, [batchCount]);

  // 使用 useCallback 缓存清除函数
  const handleClear = useCallback(() => {
    setGeneratedNumbers([]);
  }, []);

  // 使用 useCallback 缓存渲染函数
  const renderNumberBall = useCallback((number: number, zone: 'front' | 'back') => {
    const bgColor = zone === 'front' ? 'bg-frontZone shadow-danger-200' : 'bg-backZone shadow-primary-200';
    const zoneLabel = zone === 'front' ? '前区' : '后区';
    return (
      <div
        key={number}
        className={`${bgColor} text-white rounded-full w-10 h-10 md:w-12 md:h-12 flex items-center justify-center font-bold text-base md:text-lg shadow-lg transform hover:scale-110 transition-transform duration-200`}
        role="img"
        aria-label={`${zoneLabel}号码${number}`}
      >
        {number.toString().padStart(2, '0')}
      </div>
    );
  }, []);

  return (
    <div className="container mx-auto px-4 py-6 md:py-8">
      {/* 教育性提示 */}
      <div className="bg-gradient-to-r from-warning-50 to-warning-100 border-l-4 border-warning-500 rounded-lg p-4 md:p-5 mb-6 shadow-soft">
        <div className="flex items-start gap-3">
          <svg className="w-6 h-6 text-warning-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
          </svg>
          <p className="text-warning-900 text-sm md:text-base leading-relaxed">
            <strong className="font-semibold">重要提示：</strong>所有号码组合的中奖概率相等。随机生成的号码与精心挑选的号码具有相同的中奖机会。彩票是一种娱乐方式，请理性购彩。
          </p>
        </div>
      </div>

      {/* 标题 */}
      <div className="mb-6 md:mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-2 flex items-center gap-3">
          <div className="w-10 h-10 md:w-12 md:h-12 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center shadow-md">
            <svg className="w-6 h-6 md:w-7 md:h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </div>
          随机号码生成
        </h1>
        <p className="text-gray-600 ml-0 md:ml-15 text-sm md:text-base">
          生成符合大乐透规则的随机号码组合
        </p>
      </div>

      {/* 操作按钮区域 */}
      <div className="card p-5 md:p-6 mb-6">
        <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center">
          {/* 单注生成按钮 */}
          <button
            onClick={handleGenerate}
            className="btn-primary py-3 px-6 md:px-8 text-base md:text-lg"
            aria-label="生成一注号码"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            生成一注
          </button>

          {/* 批量生成区域 */}
          <div className="flex items-center gap-3 flex-wrap">
            <label htmlFor="batch-count" className="text-gray-700 font-medium text-sm md:text-base">
              批量生成：
            </label>
            <input
              id="batch-count"
              type="number"
              min="1"
              max="20"
              value={batchCount}
              onChange={(e) => setBatchCount(Math.max(1, Math.min(20, parseInt(e.target.value) || 1)))}
              className="input w-20 md:w-24 text-center text-sm md:text-base"
              aria-label="批量生成数量"
              aria-describedby="batch-count-hint"
            />
            <span className="text-gray-600 text-sm md:text-base" id="batch-count-hint">注</span>
            <button
              onClick={handleBatchGenerate}
              className="btn-success py-2.5 px-5 md:px-6"
              aria-label="批量生成号码"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              批量生成
            </button>
          </div>

          {/* 清除按钮 */}
          {generatedNumbers.length > 0 && (
            <button
              onClick={handleClear}
              className="btn-secondary py-2.5 px-5 md:px-6 lg:ml-auto"
              aria-label="清除所有生成的号码"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              清除
            </button>
          )}
        </div>

        <div className="mt-4 flex items-center gap-2 text-sm md:text-base text-gray-600">
          <svg className="w-4 h-4 md:w-5 md:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>提示：批量生成最多支持 20 注号码</span>
        </div>
      </div>

      {/* 生成结果显示区域 */}
      {generatedNumbers.length > 0 && (
        <div className="card p-5 md:p-6 animate-slide-up" role="region" aria-label="生成的号码结果">
          <div className="flex justify-between items-center mb-5">
            <h2 className="text-xl md:text-2xl font-bold text-gray-800 flex items-center gap-2">
              <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              生成结果
            </h2>
            <span className="px-3 py-1 bg-primary-100 text-primary-700 rounded-full text-sm md:text-base font-medium" aria-live="polite">
              共 {generatedNumbers.length} 注
            </span>
          </div>

          <div className="space-y-3 md:space-y-4" role="list" aria-label="生成的号码列表">
            {generatedNumbers.map((number, index) => (
              <div
                key={index}
                className="border-2 border-gray-200 rounded-xl p-4 md:p-5 hover:border-primary-300 hover:bg-gray-50 transition-all duration-200"
                role="listitem"
                aria-label={`第${index + 1}注号码`}
              >
                <div className="flex flex-col md:flex-row md:items-center gap-4">
                  {/* 序号 */}
                  <div className="flex items-center gap-2 md:min-w-[4rem]">
                    <span className="px-2.5 py-1 bg-gray-100 text-gray-700 rounded-lg text-sm md:text-base font-semibold">
                      第 {index + 1} 注
                    </span>
                  </div>

                  {/* 前区号码 */}
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm md:text-base text-gray-600 font-medium" id={`front-zone-${index}`}>
                      前区：
                    </span>
                    <div className="flex gap-2" role="group" aria-labelledby={`front-zone-${index}`}>
                      {number.frontZone.map((num) => renderNumberBall(num, 'front'))}
                    </div>
                  </div>

                  {/* 分隔符 */}
                  <div className="hidden md:block text-gray-400 text-2xl font-bold" aria-hidden="true">
                    +
                  </div>

                  {/* 后区号码 */}
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm md:text-base text-gray-600 font-medium" id={`back-zone-${index}`}>
                      后区：
                    </span>
                    <div className="flex gap-2" role="group" aria-labelledby={`back-zone-${index}`}>
                      {number.backZone.map((num) => renderNumberBall(num, 'back'))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 空状态提示 */}
      {generatedNumbers.length === 0 && (
        <div className="card p-12 md:p-16 text-center">
          <div className="w-24 h-24 md:w-32 md:h-32 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
            <svg
              className="w-12 h-12 md:w-16 md:h-16 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 6v6m0 0v6m0-6h6m-6 0H6"
              />
            </svg>
          </div>
          <p className="text-gray-500 text-lg md:text-xl mb-2">
            点击上方按钮生成随机号码
          </p>
          <p className="text-gray-400 text-sm md:text-base">
            支持单注生成和批量生成
          </p>
        </div>
      )}

      {/* 规则说明 */}
      <div className="card p-5 md:p-6 mt-6">
        <h3 className="text-lg md:text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <svg className="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          大乐透规则说明
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-start gap-3 p-4 bg-danger-50 rounded-lg border border-danger-200">
            <div className="flex-shrink-0 w-10 h-10 bg-frontZone rounded-lg flex items-center justify-center shadow-md">
              <span className="text-white font-bold text-sm">前</span>
            </div>
            <div>
              <p className="font-semibold text-gray-800 mb-1 text-sm md:text-base">前区号码</p>
              <p className="text-sm md:text-base text-gray-600">
                从 01-35 中选择 5 个不重复的号码
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 p-4 bg-primary-50 rounded-lg border border-primary-200">
            <div className="flex-shrink-0 w-10 h-10 bg-backZone rounded-lg flex items-center justify-center shadow-md">
              <span className="text-white font-bold text-sm">后</span>
            </div>
            <div>
              <p className="font-semibold text-gray-800 mb-1 text-sm md:text-base">后区号码</p>
              <p className="text-sm md:text-base text-gray-600">
                从 01-12 中选择 2 个不重复的号码
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
