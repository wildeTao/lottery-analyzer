/**
 * App 主组件
 * 大乐透数据分析系统的主应用组件
 * 负责路由管理、全局状态管理和页面布局
 * 使用 React.memo 和 useCallback 优化性能
 */

import { useState, useEffect, useCallback, useMemo } from 'react';
import type { Drawing } from './types';
import { loadDrawings } from './services/StorageService';
import { DataImport } from './components/DataImport';
import { Statistics } from './components/Statistics';
import { SmartNumberGeneratorComponent } from './components/SmartNumberGenerator';
import { AdvancedAnalysis } from './components/AdvancedAnalysis';
import { DisclaimerModal } from './components/DisclaimerModal';
import { GenerationHistory } from './components/GenerationHistory';
import './App.css';

// 页面类型定义
type Page = 'import' | 'statistics' | 'advanced' | 'random' | 'history' | 'about';

function App() {
  // 全局状态：当前页面
  const [currentPage, setCurrentPage] = useState<Page>('import');
  
  // 全局状态：开奖数据
  const [drawings, setDrawings] = useState<Drawing[]>([]);

  // 全局状态：是否已接受免责声明
  const [disclaimerAccepted, setDisclaimerAccepted] = useState(false);

  // 组件挂载时从LocalStorage加载数据
  useEffect(() => {
    const savedDrawings = loadDrawings();
    if (savedDrawings && savedDrawings.length > 0) {
      setDrawings(savedDrawings);
    }
  }, []);

  // 使用 useCallback 缓存处理函数
  const handleImportSuccess = useCallback((newDrawings: Drawing[]) => {
    setDrawings(newDrawings);
    // 导入成功后自动跳转到统计页面
    setCurrentPage('statistics');
  }, []);

  // 使用 useCallback 缓存处理函数
  const handleDisclaimerAccept = useCallback(() => {
    setDisclaimerAccepted(true);
  }, []);

  // 使用 useCallback 缓存导航样式函数
  const getNavItemClass = useCallback((page: Page): string => {
    const baseClass = 'px-4 py-2 rounded-lg font-medium transition-all duration-200 text-sm md:text-base';
    if (currentPage === page) {
      return `${baseClass} bg-primary-600 text-white shadow-md`;
    }
    return `${baseClass} text-gray-700 hover:bg-gray-100 hover:text-primary-600`;
  }, [currentPage]);

  // 使用 useMemo 缓存页面渲染，避免不必要的重新渲染
  const renderPage = useMemo(() => {
    switch (currentPage) {
      case 'import':
        return <DataImport onImportSuccess={handleImportSuccess} />;
      case 'statistics':
        return <Statistics drawings={drawings} />;
      case 'advanced':
        return <AdvancedAnalysis drawings={drawings} />;
      case 'random':
        return drawings.length > 0 ? (
          <SmartNumberGeneratorComponent data={drawings} />
        ) : (
          <div className="container mx-auto px-4">
            <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4">
              <p className="text-yellow-700">请先导入历史数据，才能使用智能号码生成功能</p>
            </div>
          </div>
        );
      case 'history':
        return <GenerationHistory />;
      case 'about':
        return <AboutPage />;
      default:
        return <DataImport onImportSuccess={handleImportSuccess} />;
    }
  }, [currentPage, drawings, handleImportSuccess]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex flex-col">
      {/* 免责声明弹窗 */}
      {!disclaimerAccepted && (
        <DisclaimerModal onAccept={handleDisclaimerAccept} />
      )}

      {/* 顶部导航栏 */}
      <nav className="bg-white/95 backdrop-blur-md shadow-md border-b border-gray-200">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16 md:h-20">
            {/* Logo和标题 */}
            <div className="flex items-center">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 md:w-10 md:h-10 bg-gradient-to-br from-primary-500 to-primary-600 rounded-lg flex items-center justify-center shadow-md">
                  <svg className="w-5 h-5 md:w-6 md:h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                <h1 className="text-lg md:text-2xl font-bold text-gradient">
                  大乐透数据分析
                </h1>
              </div>
            </div>

            {/* 导航菜单 */}
            <div className="flex space-x-1 md:space-x-2" role="navigation" aria-label="主导航">
              <button
                onClick={() => setCurrentPage('import')}
                className={getNavItemClass('import')}
                aria-label="数据导入页面"
                aria-current={currentPage === 'import' ? 'page' : undefined}
              >
                数据导入
              </button>
              <button
                onClick={() => setCurrentPage('statistics')}
                className={getNavItemClass('statistics')}
                aria-label="统计分析页面"
                aria-current={currentPage === 'statistics' ? 'page' : undefined}
              >
                统计分析
              </button>
              <button
                onClick={() => setCurrentPage('advanced')}
                className={getNavItemClass('advanced')}
                aria-label="高级分析页面"
                aria-current={currentPage === 'advanced' ? 'page' : undefined}
              >
                高级分析
              </button>
              <button
                onClick={() => setCurrentPage('random')}
                className={getNavItemClass('random')}
                aria-label="智能生成页面"
                aria-current={currentPage === 'random' ? 'page' : undefined}
              >
                智能生成
              </button>
              <button
                onClick={() => setCurrentPage('history')}
                className={getNavItemClass('history')}
                aria-label="生成历史页面"
                aria-current={currentPage === 'history' ? 'page' : undefined}
              >
                生成历史
              </button>
              <button
                onClick={() => setCurrentPage('about')}
                className={getNavItemClass('about')}
                aria-label="关于页面"
                aria-current={currentPage === 'about' ? 'page' : undefined}
              >
                关于
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* 主内容区域 */}
      <main className="flex-1 py-6 md:py-8" role="main" aria-label="主要内容">
        {renderPage}
      </main>

      {/* 页脚 - 固定在底部 */}
      <footer className="bg-white border-t border-gray-200" role="contentinfo">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-col items-center justify-center gap-2">
            {/* 版权信息 */}
            <p className="text-xs text-gray-500">
              © 2024 大乐透数据分析系统 · 仅供数据分析和教育目的使用
            </p>
            
            {/* 链接 */}
            <div className="flex items-center gap-3 text-xs text-gray-400">
              <a href="#" className="hover:text-primary-600 transition-colors">隐私政策</a>
              <span>·</span>
              <a href="#" className="hover:text-primary-600 transition-colors">使用条款</a>
              <span>·</span>
              <a href="#" className="hover:text-primary-600 transition-colors">关于我们</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

/**
 * 关于页面组件
 * 显示系统功能说明和教育性内容
 */
function AboutPage() {
  return (
    <div className="container mx-auto px-4 py-6 md:py-8 max-w-5xl">
      <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-6 md:mb-8 animate-fade-in">
        关于本系统
      </h1>

      {/* 系统简介 */}
      <div className="card p-6 md:p-8 mb-6 animate-slide-up">
        <h2 className="text-xl md:text-2xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          系统简介
        </h2>
        <p className="text-gray-700 leading-relaxed mb-4">
          大乐透数据分析系统是一个用于统计和可视化历史开奖数据的网页应用。
          本系统提供数据导入、统计分析、可视化展示和随机号码生成功能，
          帮助用户了解号码分布规律和统计特征。
        </p>
        <p className="text-gray-700 leading-relaxed">
          所有数据处理和存储都在浏览器本地完成，不会向任何服务器发送数据，
          保证您的数据隐私和安全。
        </p>
      </div>

      {/* 重要声明 */}
      <div className="bg-gradient-to-br from-danger-50 to-danger-100 border-2 border-danger-300 rounded-xl p-6 md:p-8 mb-6 shadow-medium animate-slide-up animation-delay-100">
        <h2 className="text-xl md:text-2xl font-semibold text-danger-800 mb-4 flex items-center gap-2">
          <svg className="w-7 h-7" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          重要声明
        </h2>
        <div className="text-danger-800 space-y-3">
          <p className="font-semibold text-lg">
            本系统仅用于数据分析和教育目的。
          </p>
          <p className="leading-relaxed">
            彩票开奖是完全随机的独立事件，每期开奖结果互不影响。
            历史数据无法预测未来结果，所有号码组合的中奖概率完全相等。
          </p>
          <p className="leading-relaxed">
            统计分析只能帮助您了解历史数据的分布特征，
            但不能提高中奖概率或预测未来开奖号码。
          </p>
          <p className="font-semibold text-lg mt-4">
            请理性对待彩票，量力而行，切勿沉迷。
          </p>
        </div>
      </div>

      {/* 概率和统计学知识 */}
      <div className="card p-6 md:p-8 mb-6 animate-slide-up animation-delay-200">
        <h2 className="text-xl md:text-2xl font-semibold text-gray-800 mb-6 flex items-center gap-2">
          <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
          概率和统计学知识
        </h2>
        
        <div className="space-y-6">
          <div className="border-l-4 border-primary-500 pl-4">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">
              1. 独立事件
            </h3>
            <p className="text-gray-600 leading-relaxed">
              每期彩票开奖都是独立事件，不受之前任何开奖结果的影响。
              即使某个号码连续多期未出现，它在下一期出现的概率仍然与其他号码相同。
            </p>
          </div>

          <div className="border-l-4 border-primary-500 pl-4">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">
              2. 大数定律
            </h3>
            <p className="text-gray-600 leading-relaxed">
              在大量重复试验中，每个号码出现的频率会趋向于其理论概率。
              但这需要非常大的样本量，而且只是整体趋势，不能用于预测单次结果。
            </p>
          </div>

          <div className="border-l-4 border-primary-500 pl-4">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">
              3. 赌徒谬误
            </h3>
            <p className="text-gray-600 leading-relaxed">
              认为"某个号码很久没出现了，下次一定会出现"是一种常见的认知偏差，
              称为赌徒谬误。实际上，每次开奖都是独立的，过去的结果不影响未来。
            </p>
          </div>

          <div className="border-l-4 border-primary-500 pl-4">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">
              4. 中奖概率
            </h3>
            <p className="text-gray-600 leading-relaxed">
              大乐透一等奖的中奖概率约为 <span className="font-bold text-danger-600">1/21,425,712</span>。
              这意味着即使您购买大量彩票，中奖的可能性仍然极低。
              彩票应该被视为一种娱乐方式，而不是投资或赚钱手段。
            </p>
          </div>
        </div>
      </div>

      {/* 系统功能 */}
      <div className="card p-6 md:p-8 mb-6 animate-slide-up animation-delay-300">
        <h2 className="text-xl md:text-2xl font-semibold text-gray-800 mb-6 flex items-center gap-2">
          <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          系统功能
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
            <div className="flex-shrink-0 w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
            </div>
            <div>
              <span className="font-semibold text-gray-800 block mb-1">数据导入</span>
              <span className="text-sm text-gray-600">
                支持CSV格式的历史开奖数据导入，数据保存在浏览器本地
              </span>
            </div>
          </div>
          
          <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
            <div className="flex-shrink-0 w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <div>
              <span className="font-semibold text-gray-800 block mb-1">统计分析</span>
              <span className="text-sm text-gray-600">
                计算号码出现频率，支持多种统计周期，提供热号、温号、冷号分类
              </span>
            </div>
          </div>
          
          <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
            <div className="flex-shrink-0 w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
              </svg>
            </div>
            <div>
              <span className="font-semibold text-gray-800 block mb-1">数据可视化</span>
              <span className="text-sm text-gray-600">
                提供频率柱状图和遗漏值趋势图，直观展示数据分布
              </span>
            </div>
          </div>
          
          <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
            <div className="flex-shrink-0 w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </div>
            <div>
              <span className="font-semibold text-gray-800 block mb-1">随机生成</span>
              <span className="text-sm text-gray-600">
                生成符合规则的随机号码，支持单注和批量生成
              </span>
            </div>
          </div>
          
          <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors md:col-span-2">
            <div className="flex-shrink-0 w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div>
              <span className="font-semibold text-gray-800 block mb-1">数据导出</span>
              <span className="text-sm text-gray-600">
                支持将统计结果导出为CSV文件，方便保存和分享
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 技术信息 */}
      <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-6 md:p-8 border border-gray-200">
        <h2 className="text-xl md:text-2xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
          </svg>
          技术信息
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-gray-700">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-primary-500 rounded-full"></span>
            <span>前端框架：React 18 + TypeScript</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-primary-500 rounded-full"></span>
            <span>构建工具：Vite</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-primary-500 rounded-full"></span>
            <span>样式框架：Tailwind CSS</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-primary-500 rounded-full"></span>
            <span>图表库：Chart.js</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-primary-500 rounded-full"></span>
            <span>数据存储：LocalStorage API</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
