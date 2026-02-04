/**
 * 核心数据类型和接口定义
 * 大乐透数据分析系统
 */

/**
 * 开奖数据
 * 包含期号、开奖日期、前区号码和后区号码
 */
export interface Drawing {
  /** 期号，格式如 "2024001" */
  id: string;
  /** 开奖日期，ISO格式 "2024-01-01" */
  date: string;
  /** 前区号码，5个数字，范围1-35 */
  frontZone: number[];
  /** 后区号码，2个数字，范围1-12 */
  backZone: number[];
}

/**
 * 号码统计信息
 * 包含号码的出现频率、分类等统计数据
 */
export interface NumberStats {
  /** 号码 */
  number: number;
  /** 出现次数 */
  count: number;
  /** 出现率（百分比） */
  rate: number;
  /** 分类：热号、温号、冷号 */
  category: 'hot' | 'warm' | 'cold';
  /** 距上次出现的期数 */
  lastAppearance: number;
}

/**
 * 彩票号码
 * 包含前区和后区的完整号码组合
 */
export interface LotteryNumber {
  /** 前区5个号码，已排序 */
  frontZone: number[];
  /** 后区2个号码，已排序 */
  backZone: number[];
}

/**
 * 统计周期类型
 * 定义可选的统计时间范围
 */
export type StatisticsPeriod = 'last30' | 'last60' | 'last90' | 'all';

/**
 * 验证结果
 * 包含验证是否通过和错误信息列表
 */
export interface ValidationResult {
  /** 是否验证通过 */
  isValid: boolean;
  /** 错误信息列表 */
  errors: string[];
}
