import React, { useState } from 'react';
import { SmartNumberGenerator, GeneratedNumber } from '../services/SmartNumberGenerator';
import type { Drawing } from '../types';
import { LotteryMachine } from './LotteryMachine';
import { saveGenerationRecord } from '../services/GenerationHistoryService';

interface SmartNumberGeneratorProps {
  data: Drawing[];
}

export const SmartNumberGeneratorComponent: React.FC<SmartNumberGeneratorProps> = ({ data }) => {
  const [generatedNumbers, setGeneratedNumbers] = useState<GeneratedNumber[]>([]);
  const [count, setCount] = useState(5);
  const [period, setPeriod] = useState<'last30' | 'last60' | 'last90' | 'all'>('all');
  const [generationType, setGenerationType] = useState<'smart' | 'random'>('smart');
  const [isGenerating, setIsGenerating] = useState(false);
  const [showDetails, setShowDetails] = useState(true);
  
  // 真实摇奖机状态
  const [showLotteryMachine, setShowLotteryMachine] = useState(false);
  const [currentLotteryNumbers, setCurrentLotteryNumbers] = useState<{front: number[], back: number[]}>({front: [], back: []});
  const [showInlineMachine, setShowInlineMachine] = useState(false); // 页面内摇奖机

  const generator = new SmartNumberGenerator();

  // 根据选择的期数过滤数据
  const getFilteredData = () => {
    if (period === 'all') return data;
    
    const periodMap = {
      'last30': 30,
      'last60': 60,
      'last90': 90,
    };
    
    const count = periodMap[period];
    return data.slice(-count);
  };

  // 摇奖机完成回调
  const handleLotteryComplete = () => {
    setShowLotteryMachine(false);
    setShowInlineMachine(false);
    setIsGenerating(false);
  };

  // 快速摇奖1注
  const handleQuickDraw = () => {
    setIsGenerating(true);
    setShowInlineMachine(false);
    setGeneratedNumbers([]);
    
    setTimeout(() => {
      const filteredData = getFilteredData();
      const results = generationType === 'smart' 
        ? generator.generateSmart(filteredData, 1)
        : generator.generateRandom(1);
      
      // 保存到历史记录
      const periodText = generationType === 'smart' 
        ? (period === 'all' ? '全部数据' : period === 'last30' ? '最近30期' : period === 'last60' ? '最近60期' : '最近90期')
        : undefined;
      
      saveGenerationRecord(results, generationType, periodText);
      
      // 显示页面内摇奖机
      setCurrentLotteryNumbers({ 
        front: results[0].front, 
        back: results[0].back 
      });
      setGeneratedNumbers(results);
      setShowInlineMachine(true);
    }, 300);
  };

  const handleGenerate = () => {
    setIsGenerating(true);
    setShowInlineMachine(false);
    
    setTimeout(() => {
      const filteredData = getFilteredData();
      const results = generationType === 'smart' 
        ? generator.generateSmart(filteredData, count)
        : generator.generateRandom(count);
      
      // 保存到历史记录
      const periodText = generationType === 'smart' 
        ? (period === 'all' ? '全部数据' : period === 'last30' ? '最近30期' : period === 'last60' ? '最近60期' : '最近90期')
        : undefined;
      
      saveGenerationRecord(results, generationType, periodText);
      
      // 批量生成直接显示结果
      setGeneratedNumbers(results);
      setIsGenerating(false);
    }, 300);
  };

  const handleClear = () => {
    setGeneratedNumbers([]);
  };

  const renderStaticNumberBall = (number: number, zone: 'front' | 'back') => {
    const bgColor = zone === 'front' ? 'bg-frontZone' : 'bg-backZone';
    return (
      <div
        key={number}
        className={`${bgColor} text-white rounded-full w-10 h-10 flex items-center justify-center font-bold text-base shadow-md`}
      >
        {number.toString().padStart(2, '0')}
      </div>
    );
  };

  return (
    <div className="container mx-auto px-4 py-6 md:py-8">
      {/* 全屏摇奖机（保留，暂时不用） */}
      {showLotteryMachine && (
        <LotteryMachine
          finalNumbers={currentLotteryNumbers}
          onComplete={handleLotteryComplete}
          generationType={generationType}
        />
      )}

      {/* 教育性提示 */}
      <div className="bg-gradient-to-r from-warning-50 to-warning-100 border-l-4 border-warning-500 rounded-lg p-4 mb-6 shadow-soft">
        <div className="flex items-start gap-3">
          <svg className="w-6 h-6 text-warning-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
          </svg>
          <p className="text-warning-900 text-sm md:text-base leading-relaxed">
            <strong className="font-semibold">重要提示：</strong>所有号码生成仅供参考，基于历史数据统计分析。彩票开奖是完全随机的独立事件，历史数据对未来没有预测价值。请理性购彩，量力而行。
          </p>
        </div>
      </div>

      {/* 标题 */}
      <div className="mb-6">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-2 flex items-center gap-3">
          <div className="w-10 h-10 md:w-12 md:h-12 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center shadow-md">
            <svg className="w-6 h-6 md:w-7 md:h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
            </svg>
          </div>
          {generationType === 'smart' ? '智能号码生成' : '随机号码生成'}
        </h1>
        <p className="text-gray-600 ml-0 md:ml-15 text-sm md:text-base">
          {generationType === 'smart' 
            ? '基于历史数据统计分析生成号码' 
            : '完全随机生成号码，不考虑历史数据'}
        </p>
      </div>

      {/* 操作按钮区域 */}
      <div className="card p-5 md:p-6 mb-6">
        {/* 第一行：生成类型和期数选择 */}
        <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center mb-4">
          {/* 生成类型切换 */}
          <div className="flex bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setGenerationType('smart')}
              className={`px-4 py-2 rounded-md text-sm md:text-base font-medium transition-colors ${
                generationType === 'smart'
                  ? 'bg-white text-primary-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              智能生成
            </button>
            <button
              onClick={() => setGenerationType('random')}
              className={`px-4 py-2 rounded-md text-sm md:text-base font-medium transition-colors ${
                generationType === 'random'
                  ? 'bg-white text-primary-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              完全随机
            </button>
          </div>

          {/* 期数选择（仅智能模式显示） */}
          {generationType === 'smart' && (
            <div className="flex items-center gap-3 flex-wrap">
              <label className="text-gray-700 font-medium text-sm md:text-base">分析期数:</label>
              <select
                value={period}
                onChange={(e) => setPeriod(e.target.value as any)}
                className="input w-32 text-sm md:text-base"
              >
                <option value="last30">最近30期</option>
                <option value="last60">最近60期</option>
                <option value="last90">最近90期</option>
                <option value="all">全部数据</option>
              </select>
              <span className="text-sm text-gray-500">
                ({period === 'all' ? data.length : period === 'last30' ? 30 : period === 'last60' ? 60 : 90}期)
              </span>
            </div>
          )}
        </div>

        {/* 第二行：快速摇奖和批量生成 */}
        <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center">
          {/* 快速摇奖1注按钮 */}
          <button
            onClick={handleQuickDraw}
            disabled={isGenerating}
            className="btn-primary py-3 px-6 text-lg font-bold disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isGenerating && showInlineMachine ? (
              <>
                <svg className="animate-spin h-5 w-5 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                摇奖中...
              </>
            ) : (
              <>
                <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                🎰 摇奖1注
              </>
            )}
          </button>

          <div className="flex items-center gap-2 text-gray-400">
            <div className="hidden lg:block w-px h-8 bg-gray-300"></div>
            <span className="text-sm">或</span>
            <div className="hidden lg:block w-px h-8 bg-gray-300"></div>
          </div>

          {/* 批量生成区域 */}
          <div className="flex items-center gap-3 flex-wrap">
            <label className="text-gray-700 font-medium text-sm md:text-base">批量生成:</label>
            <input
              type="number"
              min="1"
              max="20"
              value={count}
              onChange={(e) => setCount(Math.max(1, Math.min(20, parseInt(e.target.value) || 1)))}
              className="input w-20 text-center text-sm md:text-base"
            />
            <span className="text-gray-600 text-sm md:text-base">注</span>
            <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="btn-success py-2.5 px-5 md:px-6 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isGenerating && !showInlineMachine ? (
                <>
                  <svg className="animate-spin h-5 w-5 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  生成中...
                </>
              ) : (
                <>
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  批量生成
                </>
              )}
            </button>
          </div>

          {/* 清除和显示详情按钮 */}
          {generatedNumbers.length > 0 && !showInlineMachine && (
            <>
              {generationType === 'smart' && (
                <button
                  onClick={() => setShowDetails(!showDetails)}
                  className="btn-secondary py-2.5 px-5"
                >
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {showDetails ? '隐藏详情' : '显示详情'}
                </button>
              )}
              <button
                onClick={handleClear}
                className="btn-secondary py-2.5 px-5 lg:ml-auto"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                清除
              </button>
            </>
          )}
        </div>

        <div className="mt-4 flex items-center gap-2 text-sm md:text-base text-gray-600">
          <svg className="w-4 h-4 md:w-5 md:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>
            {generationType === 'smart' 
              ? '提示：点击"摇奖1注"观看真实摇奖机动画，批量生成直接显示结果' 
              : '提示：点击"摇奖1注"观看摇奖动画，批量生成最多支持 20 注'}
          </span>
        </div>
      </div>

      {/* 页面内摇奖机 */}
      {showInlineMachine && (
        <div className="mb-6">
          <LotteryMachine
            finalNumbers={currentLotteryNumbers}
            onComplete={handleLotteryComplete}
            generationType={generationType}
          />
        </div>
      )}

      {/* 生成结果显示区域 */}
      {generatedNumbers.length > 0 && (
        <div className="card p-5 md:p-6 animate-slide-up">
          <div className="flex justify-between items-center mb-5">
            <h2 className="text-xl md:text-2xl font-bold text-gray-800 flex items-center gap-2">
              <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              生成结果
            </h2>
            <div className="flex items-center gap-2">
              {generationType === 'smart' && (
                <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs md:text-sm font-medium">
                  基于{period === 'all' ? '全部' : period === 'last30' ? '最近30期' : period === 'last60' ? '最近60期' : '最近90期'}数据
                </span>
              )}
              <span className="px-3 py-1 bg-primary-100 text-primary-700 rounded-full text-sm md:text-base font-medium">
                共 {generatedNumbers.length} 注
              </span>
            </div>
          </div>

          <div className="space-y-3">
            {generatedNumbers.map((number, index) => (
              <div
                key={index}
                className="border-2 border-gray-200 rounded-xl p-4 hover:border-primary-300 hover:bg-gray-50 transition-all duration-200"
              >
                <div className="flex flex-col md:flex-row md:items-center gap-3">
                  {/* 序号 */}
                  <div className="flex items-center gap-2 md:min-w-[4rem]">
                    <span className="px-2.5 py-1 bg-gray-100 text-gray-700 rounded-lg text-sm md:text-base font-semibold">
                      第 {index + 1} 注
                    </span>
                  </div>

                  {/* 前区号码 */}
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm md:text-base text-gray-600 font-medium">前区：</span>
                    <div className="flex gap-2">
                      {number.front.map((num) => renderStaticNumberBall(num, 'front'))}
                    </div>
                  </div>

                  {/* 分隔符 */}
                  <div className="hidden md:block text-gray-400 text-2xl font-bold">+</div>

                  {/* 后区号码 */}
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm md:text-base text-gray-600 font-medium">后区：</span>
                    <div className="flex gap-2">
                      {number.back.map((num) => renderStaticNumberBall(num, 'back'))}
                    </div>
                  </div>

                  {/* 策略标签 */}
                  {generationType === 'smart' && (
                    <div className="md:ml-auto">
                      <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs md:text-sm font-medium">
                        {number.strategy}
                      </span>
                    </div>
                  )}
                </div>

                {/* 详细信息（可折叠） */}
                {generationType === 'smart' && showDetails && number.reasoning.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-gray-200">
                    <p className="text-xs md:text-sm font-medium text-gray-600 mb-1">生成依据:</p>
                    <ul className="space-y-1">
                      {number.reasoning.map((reason, i) => (
                        <li key={i} className="text-xs md:text-sm text-gray-600 flex items-start">
                          <span className="text-primary-500 mr-2">•</span>
                          <span>{reason}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 空状态提示 */}
      {generatedNumbers.length === 0 && (
        <div className="card p-12 md:p-16 text-center">
          <div className="w-24 h-24 md:w-32 md:h-32 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
            <svg className="w-12 h-12 md:w-16 md:h-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
          </div>
          <p className="text-gray-500 text-lg md:text-xl mb-2">
            点击上方按钮生成号码
          </p>
          <p className="text-gray-400 text-sm">
            支持智能生成和完全随机两种模式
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
              <p className="font-semibold text-gray-800 mb-1">前区号码</p>
              <p className="text-sm text-gray-600">从 01-35 中选择 5 个不重复的号码</p>
            </div>
          </div>
          <div className="flex items-start gap-3 p-4 bg-primary-50 rounded-lg border border-primary-200">
            <div className="flex-shrink-0 w-10 h-10 bg-backZone rounded-lg flex items-center justify-center shadow-md">
              <span className="text-white font-bold text-sm">后</span>
            </div>
            <div>
              <p className="font-semibold text-gray-800 mb-1">后区号码</p>
              <p className="text-sm text-gray-600">从 01-12 中选择 2 个不重复的号码</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
