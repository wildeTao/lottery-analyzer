/**
 * 生成历史记录组件
 * 显示和管理用户的号码生成历史
 */

import React, { useState, useEffect } from 'react';
import {
  loadGenerationHistory,
  deleteGenerationRecord,
  clearGenerationHistory,
  getGenerationStats,
  downloadHistoryCSV,
  type GenerationRecord
} from '../services/GenerationHistoryService';

export const GenerationHistory: React.FC = () => {
  const [history, setHistory] = useState<GenerationRecord[]>([]);
  const [stats, setStats] = useState({ totalRecords: 0, totalNumbers: 0, smartCount: 0, randomCount: 0 });
  const [showConfirmClear, setShowConfirmClear] = useState(false);

  // 加载历史记录
  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = () => {
    const records = loadGenerationHistory();
    setHistory(records);
    setStats(getGenerationStats());
  };

  const handleDelete = (id: string) => {
    if (confirm('确定要删除这条记录吗？')) {
      deleteGenerationRecord(id);
      loadHistory();
    }
  };

  const handleClearAll = () => {
    clearGenerationHistory();
    setHistory([]);
    setStats({ totalRecords: 0, totalNumbers: 0, smartCount: 0, randomCount: 0 });
    setShowConfirmClear(false);
  };

  const handleExport = () => {
    downloadHistoryCSV();
  };

  const renderNumberBall = (number: number, zone: 'front' | 'back') => {
    const bgColor = zone === 'front' ? 'bg-frontZone' : 'bg-backZone';
    return (
      <div
        key={number}
        className={`${bgColor} text-white rounded-full w-8 h-8 flex items-center justify-center font-bold text-xs shadow-md`}
      >
        {number.toString().padStart(2, '0')}
      </div>
    );
  };

  return (
    <div className="container mx-auto px-4 py-6 md:py-8">
      {/* 标题 */}
      <div className="mb-6">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-2 flex items-center gap-3">
          <div className="w-10 h-10 md:w-12 md:h-12 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center shadow-md">
            <svg className="w-6 h-6 md:w-7 md:h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          生成历史记录
        </h1>
        <p className="text-gray-600 ml-0 md:ml-15 text-sm md:text-base">
          查看和管理你的号码生成历史
        </p>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="card p-4">
          <div className="text-sm text-gray-600 mb-1">总记录数</div>
          <div className="text-2xl font-bold text-primary-600">{stats.totalRecords}</div>
        </div>
        <div className="card p-4">
          <div className="text-sm text-gray-600 mb-1">总注数</div>
          <div className="text-2xl font-bold text-primary-600">{stats.totalNumbers}</div>
        </div>
        <div className="card p-4">
          <div className="text-sm text-gray-600 mb-1">智能生成</div>
          <div className="text-2xl font-bold text-blue-600">{stats.smartCount}</div>
        </div>
        <div className="card p-4">
          <div className="text-sm text-gray-600 mb-1">随机生成</div>
          <div className="text-2xl font-bold text-green-600">{stats.randomCount}</div>
        </div>
      </div>

      {/* 操作按钮 */}
      {history.length > 0 && (
        <div className="card p-4 mb-6">
          <div className="flex flex-wrap gap-3">
            <button
              onClick={handleExport}
              className="btn-primary py-2 px-4"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              导出CSV
            </button>
            <button
              onClick={() => setShowConfirmClear(true)}
              className="btn-secondary py-2 px-4 text-danger-600 hover:bg-danger-50"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              清空所有记录
            </button>
          </div>
        </div>
      )}

      {/* 确认清空对话框 */}
      {showConfirmClear && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-md mx-4 shadow-2xl">
            <h3 className="text-xl font-bold text-gray-800 mb-4">确认清空</h3>
            <p className="text-gray-600 mb-6">
              确定要清空所有生成记录吗？此操作无法撤销。
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowConfirmClear(false)}
                className="btn-secondary py-2 px-4"
              >
                取消
              </button>
              <button
                onClick={handleClearAll}
                className="bg-danger-600 hover:bg-danger-700 text-white py-2 px-4 rounded-lg font-medium transition-colors"
              >
                确认清空
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 历史记录列表 */}
      {history.length === 0 ? (
        <div className="card p-12 md:p-16 text-center">
          <div className="w-24 h-24 md:w-32 md:h-32 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
            <svg className="w-12 h-12 md:w-16 md:h-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <p className="text-gray-500 text-lg md:text-xl mb-2">
            暂无生成记录
          </p>
          <p className="text-gray-400 text-sm">
            去智能生成页面生成一些号码吧
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {history.map((record) => (
            <div key={record.id} className="card p-5 hover:shadow-lg transition-shadow">
              {/* 记录头部 */}
              <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4 pb-3 border-b border-gray-200">
                <div className="flex items-center gap-3 mb-2 md:mb-0">
                  <div className="flex items-center gap-2">
                    <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span className="text-gray-700 font-medium">{record.date} {record.time}</span>
                  </div>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    record.generationType === 'smart' 
                      ? 'bg-blue-100 text-blue-700' 
                      : 'bg-green-100 text-green-700'
                  }`}>
                    {record.generationType === 'smart' ? '智能生成' : '随机生成'}
                  </span>
                  {record.period && (
                    <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
                      {record.period}
                    </span>
                  )}
                  <span className="px-2 py-1 bg-primary-100 text-primary-700 rounded text-xs font-medium">
                    {record.count} 注
                  </span>
                </div>
                <button
                  onClick={() => handleDelete(record.id)}
                  className="text-danger-600 hover:text-danger-700 text-sm font-medium flex items-center gap-1"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                  删除
                </button>
              </div>

              {/* 号码列表 */}
              <div className="space-y-3">
                {record.numbers.map((number, index) => (
                  <div key={index} className="flex flex-col md:flex-row md:items-center gap-2 p-3 bg-gray-50 rounded-lg">
                    <span className="text-sm text-gray-600 font-medium md:min-w-[4rem]">第 {index + 1} 注</span>
                    
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs text-gray-500">前区：</span>
                      <div className="flex gap-1">
                        {number.front.map((num) => renderNumberBall(num, 'front'))}
                      </div>
                    </div>

                    <span className="hidden md:block text-gray-400">+</span>

                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs text-gray-500">后区：</span>
                      <div className="flex gap-1">
                        {number.back.map((num) => renderNumberBall(num, 'back'))}
                      </div>
                    </div>

                    {number.strategy && (
                      <span className="ml-auto px-2 py-1 bg-blue-50 text-blue-600 rounded text-xs">
                        {number.strategy}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
