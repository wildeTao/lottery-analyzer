/**
 * ValidationService
 * 数据验证服务，负责验证开奖数据和CSV格式
 */

import { Drawing, ValidationResult } from '../types';

/**
 * 验证前区号码是否有效
 * @param num 要验证的号码
 * @returns 是否有效（1-35范围内）
 */
export function validateFrontZoneNumber(num: number): boolean {
  return Number.isInteger(num) && num >= 1 && num <= 35;
}

/**
 * 验证后区号码是否有效
 * @param num 要验证的号码
 * @returns 是否有效（1-12范围内）
 */
export function validateBackZoneNumber(num: number): boolean {
  return Number.isInteger(num) && num >= 1 && num <= 12;
}

/**
 * 验证期号格式是否有效
 * @param id 期号字符串
 * @returns 是否有效（YYYYNNN格式）
 */
function validateDrawingId(id: string): boolean {
  if (!id || typeof id !== 'string') return false;
  // 期号格式：YYYYNNN，例如 "2024001"
  const pattern = /^\d{7}$/;
  return pattern.test(id);
}

/**
 * 验证日期格式是否有效
 * @param date 日期字符串
 * @returns 是否有效（YYYY-MM-DD格式）
 */
function validateDate(date: string): boolean {
  if (!date || typeof date !== 'string') return false;
  // 日期格式：YYYY-MM-DD
  const pattern = /^\d{4}-\d{2}-\d{2}$/;
  if (!pattern.test(date)) return false;
  
  // 验证日期是否真实存在
  const dateObj = new Date(date);
  return dateObj instanceof Date && !isNaN(dateObj.getTime());
}

/**
 * 验证号码数组是否有重复
 * @param numbers 号码数组
 * @returns 是否有重复
 */
function hasDuplicates(numbers: number[]): boolean {
  return new Set(numbers).size !== numbers.length;
}

/**
 * 验证Drawing对象的所有字段
 * @param drawing 要验证的开奖数据对象
 * @returns 验证结果，包含是否有效和错误信息列表
 */
export function validateDrawing(drawing: Drawing): ValidationResult {
  const errors: string[] = [];

  // 验证期号
  if (!validateDrawingId(drawing.id)) {
    errors.push('期号格式无效，应为YYYYNNN格式');
  }

  // 验证日期
  if (!validateDate(drawing.date)) {
    errors.push('日期格式无效，应为YYYY-MM-DD格式');
  }

  // 验证前区号码数量
  if (!drawing.frontZone || !Array.isArray(drawing.frontZone)) {
    errors.push('前区号码必须是数组');
  } else if (drawing.frontZone.length !== 5) {
    errors.push('前区应包含5个号码');
  } else {
    // 验证前区号码范围
    const invalidFrontNumbers = drawing.frontZone.filter(
      num => !validateFrontZoneNumber(num)
    );
    if (invalidFrontNumbers.length > 0) {
      errors.push('前区号码应在1-35范围内');
    }

    // 验证前区号码是否重复
    if (hasDuplicates(drawing.frontZone)) {
      errors.push('前区号码不能重复');
    }
  }

  // 验证后区号码数量
  if (!drawing.backZone || !Array.isArray(drawing.backZone)) {
    errors.push('后区号码必须是数组');
  } else if (drawing.backZone.length !== 2) {
    errors.push('后区应包含2个号码');
  } else {
    // 验证后区号码范围
    const invalidBackNumbers = drawing.backZone.filter(
      num => !validateBackZoneNumber(num)
    );
    if (invalidBackNumbers.length > 0) {
      errors.push('后区号码应在1-12范围内');
    }

    // 验证后区号码是否重复
    if (hasDuplicates(drawing.backZone)) {
      errors.push('后区号码不能重复');
    }
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * 验证CSV文件格式
 * @param content CSV文件内容字符串
 * @returns 验证结果，包含是否有效和错误信息列表
 */
export function validateCSVFormat(content: string): ValidationResult {
  const errors: string[] = [];

  // 验证内容不为空
  if (!content || content.trim().length === 0) {
    errors.push('文件内容为空');
    return { isValid: false, errors };
  }

  // 按行分割
  const lines = content.trim().split('\n');
  
  // 验证至少有一行数据（不包括可能的标题行）
  if (lines.length === 0) {
    errors.push('文件内容为空');
    return { isValid: false, errors };
  }

  // 检查每一行的格式（跳过第一行表头）
  lines.forEach((line, index) => {
    // 跳过第一行（表头）
    if (index === 0) {
      return;
    }
    
    const lineNumber = index + 1;
    const trimmedLine = line.trim();
    
    if (trimmedLine.length === 0) {
      // 跳过空行
      return;
    }

    // CSV格式：期号,日期,前区1,前区2,前区3,前区4,前区5,后区1,后区2
    // 例如：2024001,2024-01-01,1,5,12,23,35,3,8
    const fields = trimmedLine.split(',').map(f => f.trim());

    // 验证字段数量
    if (fields.length !== 9) {
      errors.push(`第${lineNumber}行：字段数量错误，应为9个字段（期号,日期,前区5个号码,后区2个号码）`);
      return;
    }

    // 验证期号格式
    if (!validateDrawingId(fields[0])) {
      errors.push(`第${lineNumber}行：期号格式无效，应为YYYYNNN格式`);
    }

    // 验证日期格式
    if (!validateDate(fields[1])) {
      errors.push(`第${lineNumber}行：日期格式无效，应为YYYY-MM-DD格式`);
    }

    // 验证前区号码
    const frontZone = fields.slice(2, 7).map(f => parseInt(f, 10));
    if (frontZone.some(isNaN)) {
      errors.push(`第${lineNumber}行：前区号码必须是数字`);
    } else {
      const invalidFront = frontZone.filter(num => !validateFrontZoneNumber(num));
      if (invalidFront.length > 0) {
        errors.push(`第${lineNumber}行：前区号码应在1-35范围内`);
      }
      if (hasDuplicates(frontZone)) {
        errors.push(`第${lineNumber}行：前区号码不能重复`);
      }
    }

    // 验证后区号码
    const backZone = fields.slice(7, 9).map(f => parseInt(f, 10));
    if (backZone.some(isNaN)) {
      errors.push(`第${lineNumber}行：后区号码必须是数字`);
    } else {
      const invalidBack = backZone.filter(num => !validateBackZoneNumber(num));
      if (invalidBack.length > 0) {
        errors.push(`第${lineNumber}行：后区号码应在1-12范围内`);
      }
      if (hasDuplicates(backZone)) {
        errors.push(`第${lineNumber}行：后区号码不能重复`);
      }
    }
  });

  return {
    isValid: errors.length === 0,
    errors
  };
}
