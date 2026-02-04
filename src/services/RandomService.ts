/**
 * RandomService - 随机号码生成服务
 * 负责生成符合大乐透规则的随机号码
 */

import { LotteryNumber } from '../types';

/**
 * 生成指定范围内的不重复随机数数组
 * @param min 最小值（包含）
 * @param max 最大值（包含）
 * @param count 需要生成的数量
 * @returns 不重复的随机数数组，已排序
 */
function generateUniqueRandomNumbers(min: number, max: number, count: number): number[] {
  const numbers: number[] = [];
  const available = Array.from({ length: max - min + 1 }, (_, i) => min + i);
  
  for (let i = 0; i < count; i++) {
    const randomIndex = Math.floor(Math.random() * available.length);
    numbers.push(available[randomIndex]);
    available.splice(randomIndex, 1);
  }
  
  return numbers.sort((a, b) => a - b);
}

/**
 * 生成前区号码（5个不重复的1-35范围内的号码）
 * @returns 前区号码数组，已按升序排列
 */
export function generateFrontZone(): number[] {
  return generateUniqueRandomNumbers(1, 35, 5);
}

/**
 * 生成后区号码（2个不重复的1-12范围内的号码）
 * @returns 后区号码数组，已按升序排列
 */
export function generateBackZone(): number[] {
  return generateUniqueRandomNumbers(1, 12, 2);
}

/**
 * 生成完整的彩票号码（前区5个号码 + 后区2个号码）
 * @returns 完整的彩票号码对象
 */
export function generateLotteryNumber(): LotteryNumber {
  return {
    frontZone: generateFrontZone(),
    backZone: generateBackZone()
  };
}

/**
 * 批量生成多注彩票号码
 * @param count 要生成的注数
 * @returns 彩票号码数组
 */
export function generateMultiple(count: number): LotteryNumber[] {
  const results: LotteryNumber[] = [];
  
  for (let i = 0; i < count; i++) {
    results.push(generateLotteryNumber());
  }
  
  return results;
}
