/**
 * DisclaimerModal 组件
 * 免责声明弹窗，首次访问时显示
 * 使用 React.memo 和 useCallback 优化性能
 */

import { useEffect, useState, useCallback } from 'react';

const DISCLAIMER_KEY = 'lottery-analyzer-disclaimer-accepted';

interface DisclaimerModalProps {
  onAccept: () => void;
}

/**
 * DisclaimerModal 组件
 * 显示免责声明，用户接受后记录到LocalStorage
 */
export function DisclaimerModal({ onAccept }: DisclaimerModalProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // 检查用户是否已经接受过免责声明
    const hasAccepted = localStorage.getItem(DISCLAIMER_KEY);
    if (!hasAccepted) {
      setIsVisible(true);
    } else {
      onAccept();
    }
  }, [onAccept]);

  const handleAccept = useCallback(() => {
    // 记录用户已接受
    localStorage.setItem(DISCLAIMER_KEY, 'true');
    setIsVisible(false);
    onAccept();
  }, [onAccept]);

  if (!isVisible) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto animate-fade-in" role="dialog" aria-modal="true" aria-labelledby="disclaimer-title" aria-describedby="disclaimer-description">
      {/* 背景遮罩 */}
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity" aria-hidden="true" />

      {/* 弹窗内容 */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative bg-white rounded-2xl shadow-strong max-w-3xl w-full p-6 md:p-8 animate-slide-up">
          {/* 标题 */}
          <div className="mb-6">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center shadow-md" aria-hidden="true">
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h2 id="disclaimer-title" className="text-2xl md:text-3xl font-bold text-gray-900">
                欢迎使用大乐透数据分析系统
              </h2>
            </div>
            <p id="disclaimer-description" className="text-gray-600 ml-0 md:ml-15">
              在使用本系统前，请仔细阅读以下重要声明
            </p>
          </div>

          {/* 免责声明内容 */}
          <div className="bg-gradient-to-br from-danger-50 to-danger-100 border-2 border-danger-300 rounded-xl p-5 md:p-6 mb-6 shadow-medium">
            <h3 className="text-lg md:text-xl font-bold text-danger-800 mb-4 flex items-center gap-2">
              <svg
                className="w-7 h-7"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              </svg>
              重要声明
            </h3>
            
            <div className="text-danger-800 space-y-3 text-sm md:text-base">
              <div className="flex items-start gap-2">
                <span className="font-bold text-lg mt-0.5">1.</span>
                <div>
                  <p className="font-semibold mb-1">本系统仅用于数据分析和教育目的</p>
                  <p className="text-danger-700">
                    彩票开奖是完全随机的独立事件。每期开奖结果互不影响，
                    历史数据无法预测未来结果。
                  </p>
                </div>
              </div>
              
              <div className="flex items-start gap-2">
                <span className="font-bold text-lg mt-0.5">2.</span>
                <div>
                  <p className="font-semibold mb-1">所有号码组合的中奖概率完全相等</p>
                  <p className="text-danger-700">
                    无论是"热号"还是"冷号"，每个号码在下一期出现的概率都是相同的。
                    统计分析不能提高中奖概率。
                  </p>
                </div>
              </div>
              
              <div className="flex items-start gap-2">
                <span className="font-bold text-lg mt-0.5">3.</span>
                <div>
                  <p className="font-semibold mb-1">请理性对待彩票</p>
                  <p className="text-danger-700">
                    彩票应该被视为一种娱乐方式，而不是投资或赚钱手段。
                    请量力而行，切勿沉迷。
                  </p>
                </div>
              </div>
              
              <div className="flex items-start gap-2">
                <span className="font-bold text-lg mt-0.5">4.</span>
                <div>
                  <p className="font-semibold mb-1">数据隐私</p>
                  <p className="text-danger-700">
                    所有数据仅存储在您的浏览器本地，不会向任何服务器发送。
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 教育性内容 */}
          <div className="bg-gradient-to-r from-primary-50 to-primary-100 border-l-4 border-primary-500 rounded-lg p-4 md:p-5 mb-6">
            <h4 className="text-sm md:text-base font-semibold text-primary-800 mb-2 flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
              概率知识
            </h4>
            <p className="text-sm md:text-base text-primary-800 leading-relaxed">
              大乐透一等奖的中奖概率约为 <span className="font-bold">1/21,425,712</span>。
              这意味着即使您购买大量彩票，中奖的可能性仍然极低。
              认为"某个号码很久没出现了，下次一定会出现"是一种常见的认知偏差，
              称为"赌徒谬误"。
            </p>
          </div>

          {/* 按钮 */}
          <div className="flex justify-end">
            <button
              onClick={handleAccept}
              className="btn-primary py-3 px-8 md:px-10 text-base md:text-lg"
              aria-label="我已阅读并理解免责声明"
            >
              我已阅读并理解
            </button>
          </div>

          {/* 底部提示 */}
          <p className="text-xs text-gray-500 text-center mt-4" role="note">
            点击按钮表示您已阅读并理解以上声明
          </p>
        </div>
      </div>
    </div>
  );
}

/**
 * 检查用户是否已接受免责声明
 */
export function hasAcceptedDisclaimer(): boolean {
  return localStorage.getItem(DISCLAIMER_KEY) === 'true';
}

/**
 * 重置免责声明状态（用于测试）
 */
export function resetDisclaimerStatus(): void {
  localStorage.removeItem(DISCLAIMER_KEY);
}
