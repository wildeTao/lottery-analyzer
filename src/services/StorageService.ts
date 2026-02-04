/**
 * StorageService - 数据持久化服务
 * 负责将开奖数据保存到浏览器的 LocalStorage 中
 */

import { Drawing } from '../types';

const STORAGE_KEY = 'lottery_analyzer_drawings';

/**
 * 检查 LocalStorage 是否可用
 * @returns 如果 LocalStorage 可用返回 true，否则返回 false
 */
export function isStorageAvailable(): boolean {
  try {
    const testKey = '__storage_test__';
    localStorage.setItem(testKey, 'test');
    localStorage.removeItem(testKey);
    return true;
  } catch (e) {
    return false;
  }
}

/**
 * 保存开奖数据到 LocalStorage
 * @param drawings - 要保存的开奖数据数组
 * @throws 如果存储空间不足或 LocalStorage 不可用
 */
export function saveDrawings(drawings: Drawing[]): void {
  if (!isStorageAvailable()) {
    throw new Error('浏览器不支持本地存储，数据将不会被保存');
  }

  try {
    const jsonData = JSON.stringify(drawings);
    localStorage.setItem(STORAGE_KEY, jsonData);
  } catch (e) {
    if (e instanceof Error && e.name === 'QuotaExceededError') {
      throw new Error('存储空间不足，请清除旧数据后重试');
    }
    throw e;
  }
}

/**
 * 从 LocalStorage 加载开奖数据
 * @returns 开奖数据数组，如果没有数据或数据损坏则返回 null
 */
export function loadDrawings(): Drawing[] | null {
  if (!isStorageAvailable()) {
    return null;
  }

  try {
    const jsonData = localStorage.getItem(STORAGE_KEY);
    if (!jsonData) {
      return null;
    }

    const drawings = JSON.parse(jsonData) as Drawing[];
    return drawings;
  } catch (e) {
    // 数据损坏，返回 null
    console.error('本地数据已损坏:', e);
    return null;
  }
}

/**
 * 清除所有开奖数据
 */
export function clearDrawings(): void {
  if (isStorageAvailable()) {
    localStorage.removeItem(STORAGE_KEY);
  }
}
