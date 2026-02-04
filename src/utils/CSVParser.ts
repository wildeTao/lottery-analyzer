/**
 * CSVParser
 * CSV文件解析和导出工具
 */

import { Drawing, NumberStats } from '../types';
import { validateCSVFormat } from '../services/ValidationService';

/**
 * 解析CSV文件内容为Drawing数组
 * @param content CSV文件内容字符串
 * @returns Drawing数组，如果解析失败则抛出错误
 * @throws Error 当CSV格式无效时
 */
export function parseCSV(content: string): Drawing[] {
  // 首先验证CSV格式
  const validation = validateCSVFormat(content);
  if (!validation.isValid) {
    throw new Error(`CSV格式错误：\n${validation.errors.join('\n')}`);
  }

  const drawings: Drawing[] = [];
  const lines = content.trim().split('\n');

  for (let i = 0; i < lines.length; i++) {
    // 跳过第一行（表头）
    if (i === 0) {
      continue;
    }
    
    const trimmedLine = lines[i].trim();
    
    // 跳过空行
    if (trimmedLine.length === 0) {
      continue;
    }

    // CSV格式：期号,日期,前区1,前区2,前区3,前区4,前区5,后区1,后区2
    const fields = trimmedLine.split(',').map(f => f.trim());

    // 解析数据
    const drawing: Drawing = {
      id: fields[0],
      date: fields[1],
      frontZone: fields.slice(2, 7).map(f => parseInt(f, 10)),
      backZone: fields.slice(7, 9).map(f => parseInt(f, 10))
    };

    drawings.push(drawing);
  }

  return drawings;
}

/**
 * 将统计结果导出为CSV格式
 * @param stats NumberStats数组
 * @param zone 区域类型（'front' 或 'back'）
 * @returns CSV格式的字符串
 */
export function exportToCSV(stats: NumberStats[], _zone: 'front' | 'back'): string {
  // CSV标题行
  const header = '号码,出现次数,出现率(%),分类,距上次出现期数';
  
  // 数据行
  const rows = stats.map(stat => {
    const category = stat.category === 'hot' ? '热号' : 
                     stat.category === 'warm' ? '温号' : '冷号';
    return `${stat.number},${stat.count},${stat.rate.toFixed(2)},${category},${stat.lastAppearance}`;
  });

  // 组合标题和数据
  return [header, ...rows].join('\n');
}

