/**
 * LoadingSpinner 组件
 * 通用加载动画组件
 * 使用 React.memo 优化性能
 */

import React from 'react';

interface LoadingSpinnerProps {
  /** 加载文本 */
  text?: string;
  /** 尺寸 */
  size?: 'sm' | 'md' | 'lg';
  /** 是否全屏显示 */
  fullScreen?: boolean;
}

/**
 * LoadingSpinner 组件
 * 显示加载动画和可选的加载文本
 */
export const LoadingSpinner = React.memo(function LoadingSpinner({ 
  text = '加载中...', 
  size = 'md',
  fullScreen = false 
}: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: 'w-6 h-6',
    md: 'w-10 h-10',
    lg: 'w-16 h-16'
  };

  const textSizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg'
  };

  const spinner = (
    <div className="flex flex-col items-center justify-center gap-4">
      {/* 旋转动画 */}
      <div className="relative">
        <div className={`${sizeClasses[size]} border-4 border-gray-200 rounded-full`}></div>
        <div className={`${sizeClasses[size]} border-4 border-primary-600 border-t-transparent rounded-full animate-spin absolute top-0 left-0`}></div>
      </div>
      
      {/* 加载文本 */}
      {text && (
        <p className={`${textSizeClasses[size]} text-gray-600 font-medium animate-pulse`}>
          {text}
        </p>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-50">
        {spinner}
      </div>
    );
  }

  return spinner;
});
