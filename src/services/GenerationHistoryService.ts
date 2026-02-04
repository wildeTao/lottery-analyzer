/**
 * 生成历史记录服务
 * 管理用户生成的号码历史记录
 */

import type { GeneratedNumber } from './SmartNumberGenerator';

export interface GenerationRecord {
  id: string;
  timestamp: number;
  date: string;
  time: string;
  numbers: GeneratedNumber[];
  generationType: 'smart' | 'random';
  period?: string;
  count: number;
}

const STORAGE_KEY = 'lottery_generation_history';
const MAX_RECORDS = 100; // 最多保存100条记录

/**
 * 保存生成记录
 */
export function saveGenerationRecord(
  numbers: GeneratedNumber[],
  generationType: 'smart' | 'random',
  period?: string
): GenerationRecord {
  const now = new Date();
  const record: GenerationRecord = {
    id: `gen_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    timestamp: now.getTime(),
    date: now.toLocaleDateString('zh-CN'),
    time: now.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
    numbers,
    generationType,
    period,
    count: numbers.length
  };

  const history = loadGenerationHistory();
  history.unshift(record); // 添加到开头

  // 限制记录数量
  if (history.length > MAX_RECORDS) {
    history.splice(MAX_RECORDS);
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  return record;
}

/**
 * 加载生成历史
 */
export function loadGenerationHistory(): GenerationRecord[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return [];
    return JSON.parse(data);
  } catch (error) {
    console.error('加载生成历史失败:', error);
    return [];
  }
}

/**
 * 删除单条记录
 */
export function deleteGenerationRecord(id: string): void {
  const history = loadGenerationHistory();
  const filtered = history.filter(record => record.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
}

/**
 * 清空所有记录
 */
export function clearGenerationHistory(): void {
  localStorage.removeItem(STORAGE_KEY);
}

/**
 * 获取统计信息
 */
export function getGenerationStats() {
  const history = loadGenerationHistory();
  
  const totalRecords = history.length;
  const totalNumbers = history.reduce((sum, record) => sum + record.count, 0);
  const smartCount = history.filter(r => r.generationType === 'smart').length;
  const randomCount = history.filter(r => r.generationType === 'random').length;
  
  return {
    totalRecords,
    totalNumbers,
    smartCount,
    randomCount
  };
}

/**
 * 导出历史记录为CSV
 */
export function exportHistoryToCSV(): string {
  const history = loadGenerationHistory();
  
  let csv = '生成时间,生成类型,期数,注数,前区号码,后区号码,策略\n';
  
  history.forEach(record => {
    record.numbers.forEach(num => {
      const row = [
        `${record.date} ${record.time}`,
        record.generationType === 'smart' ? '智能生成' : '随机生成',
        record.period || '全部',
        record.count,
        num.front.map(n => n.toString().padStart(2, '0')).join(' '),
        num.back.map(n => n.toString().padStart(2, '0')).join(' '),
        num.strategy || '-'
      ];
      csv += row.join(',') + '\n';
    });
  });
  
  return csv;
}

/**
 * 下载CSV文件
 */
export function downloadHistoryCSV(): void {
  const csv = exportHistoryToCSV();
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', `生成历史_${new Date().toLocaleDateString('zh-CN')}.csv`);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
