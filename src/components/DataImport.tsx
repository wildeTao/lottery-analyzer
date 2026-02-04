/**
 * DataImport 组件
 * 数据导入组件，处理CSV文件上传和解析
 * 使用 React.memo 和 useCallback 优化性能
 */

import { useState, useRef, useCallback } from 'react';
import type { DragEvent, ChangeEvent } from 'react';
import type { Drawing } from '../types';
import { parseCSV } from '../utils/CSVParser';
import { saveDrawings } from '../services/StorageService';

interface DataImportProps {
  onImportSuccess: (drawings: Drawing[]) => void;
}

export function DataImport({ onImportSuccess }: DataImportProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<{
    count: number;
    dateRange: { start: string; end: string };
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 使用 useCallback 缓存文件处理函数
  const handleFileSelect = useCallback((file: File) => {
    // 验证文件类型
    if (!file.name.endsWith('.csv')) {
      setError('请上传CSV格式的文件');
      return;
    }

    setIsProcessing(true);
    setError(null);
    setSuccess(null);

    // 读取文件内容
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        
        // 解析CSV
        const drawings = parseCSV(content);
        
        if (drawings.length === 0) {
          setError('文件内容为空');
          setIsProcessing(false);
          return;
        }

        // 保存到LocalStorage
        try {
          saveDrawings(drawings);
        } catch (storageError) {
          if (storageError instanceof Error) {
            setError(storageError.message);
          } else {
            setError('保存数据失败');
          }
          setIsProcessing(false);
          return;
        }

        // 计算日期范围
        const dates = drawings.map(d => d.date).sort();
        const dateRange = {
          start: dates[0],
          end: dates[dates.length - 1]
        };

        // 显示成功信息
        setSuccess({
          count: drawings.length,
          dateRange
        });
        setIsProcessing(false);

        // 延迟通知父组件，让成功消息有时间显示
        setTimeout(() => {
          onImportSuccess(drawings);
        }, 2000);
      } catch (parseError) {
        if (parseError instanceof Error) {
          setError(parseError.message);
        } else {
          setError('解析文件失败');
        }
        setIsProcessing(false);
      }
    };

    reader.onerror = () => {
      setError('读取文件失败');
      setIsProcessing(false);
    };

    reader.readAsText(file);
  }, [onImportSuccess]);

  // 使用 useCallback 缓存事件处理函数
  const handleFileInputChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  }, [handleFileSelect]);

  // 使用 useCallback 缓存拖放事件处理函数
  const handleDragEnter = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDragOver = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileSelect(file);
    }
  }, [handleFileSelect]);

  const handleClickUpload = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  return (
    <div className="max-w-3xl mx-auto p-4 md:p-6">
      <div className="mb-6 md:mb-8">
        <h2 className="text-2xl md:text-3xl font-bold mb-2 text-gray-800">数据导入</h2>
        <p className="text-gray-600">上传CSV格式的历史开奖数据文件</p>
      </div>

      {/* 文件上传区域 */}
      <div
        className={`
          border-2 border-dashed rounded-xl p-8 md:p-12 text-center cursor-pointer
          transition-all duration-300
          ${isDragging 
            ? 'border-primary-500 bg-primary-50 scale-[1.02]' 
            : 'border-gray-300 hover:border-primary-400 bg-white hover:bg-gray-50'
          }
          ${isProcessing ? 'opacity-50 pointer-events-none' : ''}
          shadow-soft hover:shadow-medium
        `}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onClick={handleClickUpload}
        role="button"
        tabIndex={0}
        aria-label="上传CSV文件"
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv"
          onChange={handleFileInputChange}
          className="hidden"
          aria-label="选择文件"
        />

        <div className="space-y-4">
          {/* 上传图标 */}
          <div className={`mx-auto w-16 h-16 md:w-20 md:h-20 rounded-full flex items-center justify-center transition-all duration-300 ${
            isDragging ? 'bg-primary-100 scale-110' : 'bg-gray-100'
          }`}>
            <svg
              className={`h-8 w-8 md:h-10 md:w-10 transition-colors ${
                isDragging ? 'text-primary-600' : 'text-gray-400'
              }`}
              stroke="currentColor"
              fill="none"
              viewBox="0 0 48 48"
              aria-hidden="true"
            >
              <path
                d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <div className="text-gray-600">
            <p className="text-lg md:text-xl font-medium">
              {isProcessing ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5 text-primary-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  正在处理...
                </span>
              ) : (
                '拖放CSV文件到此处'
              )}
            </p>
            <p className="text-sm mt-2">
              或 <span className="text-primary-600 hover:text-primary-700 font-medium">点击选择文件</span>
            </p>
          </div>

          <p className="text-xs text-gray-500">
            支持CSV格式 · 文件格式：期号,日期,前区1-5,后区1-2
          </p>
        </div>
      </div>

      {/* 错误提示 */}
      {error && (
        <div className="mt-6 p-4 md:p-5 bg-danger-50 border-l-4 border-danger-500 rounded-lg shadow-soft animate-slide-up">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0">
              <svg
                className="h-6 w-6 text-danger-500"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div className="flex-1">
              <h3 className="text-sm font-semibold text-danger-800 mb-1">导入失败</h3>
              <div className="text-sm text-danger-700 whitespace-pre-line leading-relaxed">
                {error}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 成功提示 */}
      {success && (
        <div className="mt-6 p-4 md:p-5 bg-success-50 border-l-4 border-success-500 rounded-lg shadow-soft animate-slide-up">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0">
              <svg
                className="h-6 w-6 text-success-500"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div className="flex-1">
              <h3 className="text-sm font-semibold text-success-800 mb-2">导入成功</h3>
              <div className="text-sm text-success-700 space-y-1">
                <p className="flex items-center gap-2">
                  <span>已导入</span>
                  <span className="font-bold text-lg text-success-800">{success.count}</span>
                  <span>条开奖数据</span>
                </p>
                <p className="text-xs">
                  日期范围：{success.dateRange.start} 至 {success.dateRange.end}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 使用说明 */}
      <div className="mt-6 md:mt-8 card p-5 md:p-6">
        <h3 className="text-base md:text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <svg className="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          CSV文件格式说明
        </h3>
        <div className="text-sm text-gray-700 space-y-2">
          <div className="flex items-start gap-2">
            <span className="text-primary-600 mt-1">•</span>
            <p>每行一条开奖记录，共9个字段，用逗号分隔</p>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-primary-600 mt-1">•</span>
            <p>格式：期号,日期,前区1,前区2,前区3,前区4,前区5,后区1,后区2</p>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-primary-600 mt-1">•</span>
            <p>期号格式：YYYYNNN（如 2024001）</p>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-primary-600 mt-1">•</span>
            <p>日期格式：YYYY-MM-DD（如 2024-01-01）</p>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-primary-600 mt-1">•</span>
            <p>前区号码：1-35，后区号码：1-12</p>
          </div>
          
          <div className="mt-4 pt-4 border-t border-gray-200">
            <p className="font-medium text-gray-800 mb-2">示例：</p>
            <div className="bg-gray-50 p-3 rounded-lg border border-gray-200">
              <code className="text-xs md:text-sm text-gray-700 font-mono">
                2024001,2024-01-01,5,12,18,23,35,3,8
              </code>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
