/**
 * App 组件测试
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import App from './App';

describe('App Component', () => {
  beforeEach(() => {
    // 清除 localStorage
    localStorage.clear();
    // 设置免责声明已接受，避免弹窗干扰测试
    localStorage.setItem('lottery-analyzer-disclaimer-accepted', 'true');
  });

  it('应该渲染主应用标题', () => {
    render(<App />);
    expect(screen.getByText('大乐透数据分析系统')).toBeInTheDocument();
  });

  it('应该显示所有导航按钮', () => {
    render(<App />);
    expect(screen.getByText('数据导入')).toBeInTheDocument();
    expect(screen.getByText('统计分析')).toBeInTheDocument();
    expect(screen.getByText('随机生成')).toBeInTheDocument();
    expect(screen.getByText('关于')).toBeInTheDocument();
  });

  it('应该默认显示数据导入页面', () => {
    render(<App />);
    expect(screen.getByText('数据导入')).toHaveClass('bg-primary-600');
    expect(screen.getByText(/拖放CSV文件到此处/)).toBeInTheDocument();
  });

  it('应该能够切换到统计分析页面', () => {
    render(<App />);
    
    const statisticsButton = screen.getByText('统计分析');
    fireEvent.click(statisticsButton);
    
    expect(statisticsButton).toHaveClass('bg-primary-600');
    expect(screen.getByText(/暂无数据，请先导入开奖数据/)).toBeInTheDocument();
  });

  it('应该能够切换到随机生成页面', () => {
    render(<App />);
    
    const randomButton = screen.getByText('随机生成');
    fireEvent.click(randomButton);
    
    expect(randomButton).toHaveClass('bg-primary-600');
    expect(screen.getByText('随机号码生成')).toBeInTheDocument();
  });

  it('应该能够切换到关于页面', () => {
    render(<App />);
    
    const aboutButton = screen.getByText('关于');
    fireEvent.click(aboutButton);
    
    expect(aboutButton).toHaveClass('bg-primary-600');
    expect(screen.getByText('关于本系统')).toBeInTheDocument();
    expect(screen.getByText('系统简介')).toBeInTheDocument();
  });

  it('应该显示页脚信息', () => {
    render(<App />);
    expect(screen.getByText(/© 2024 大乐透数据分析系统/)).toBeInTheDocument();
  });

  it('关于页面应该包含教育性内容', () => {
    render(<App />);
    
    const aboutButton = screen.getByText('关于');
    fireEvent.click(aboutButton);
    
    expect(screen.getByText('概率和统计学知识')).toBeInTheDocument();
    expect(screen.getByText('独立事件')).toBeInTheDocument();
    expect(screen.getByText('大数定律')).toBeInTheDocument();
    expect(screen.getByText('赌徒谬误')).toBeInTheDocument();
  });

  it('关于页面应该显示系统功能列表', () => {
    render(<App />);
    
    const aboutButton = screen.getByText('关于');
    fireEvent.click(aboutButton);
    
    expect(screen.getByText('系统功能')).toBeInTheDocument();
    // 使用更灵活的文本匹配，因为文本可能被分割成多个元素
    expect(screen.getByText((content, element) => {
      return element?.textContent?.includes('数据导入') || false;
    })).toBeInTheDocument();
  });
});
