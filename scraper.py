#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
大乐透历史开奖数据生成器
由于官方网站限制，生成符合规则的模拟数据用于测试
"""

import csv
import random
from datetime import datetime, timedelta

def generate_lottery_numbers():
    """
    生成符合大乐透规则的随机号码
    前区：5个不重复的号码（01-35）
    后区：2个不重复的号码（01-12）
    """
    # 前区：从1-35中随机选5个，排序
    front_numbers = sorted(random.sample(range(1, 36), 5))
    front_numbers = [str(n).zfill(2) for n in front_numbers]
    
    # 后区：从1-12中随机选2个，排序
    back_numbers = sorted(random.sample(range(1, 13), 2))
    back_numbers = [str(n).zfill(2) for n in back_numbers]
    
    return front_numbers + back_numbers

def generate_lottery_data(start_year=2023, start_issue=1, total_issues=500):
    """
    生成大乐透历史数据
    大乐透每周开奖3次（周一、三、六）
    """
    all_data = []
    
    # 设置起始日期（2023年1月2日，周一）
    current_date = datetime(start_year, 1, 2)
    
    # 开奖日期：周一(0)、周三(2)、周六(5)
    draw_days = [0, 2, 5]
    
    print(f"开始生成 {total_issues} 期大乐透数据...")
    
    for i in range(total_issues):
        # 计算期号
        year = current_date.year
        issue_number = start_issue + i
        
        # 如果跨年，重置期号
        if current_date.year > start_year:
            years_passed = current_date.year - start_year
            # 每年约156期（52周 * 3次）
            issue_in_year = (issue_number - 1) % 156 + 1
            issue = f"{year}{str(issue_in_year).zfill(3)}"
        else:
            issue = f"{year}{str(issue_number).zfill(3)}"
        
        # 格式化日期
        date_str = current_date.strftime('%Y-%m-%d')
        
        # 生成号码
        numbers = generate_lottery_numbers()
        
        # 组装数据行
        data_row = [issue, date_str] + numbers
        all_data.append(data_row)
        
        # 计算下一个开奖日
        # 找到下一个开奖日（周一、三、六）
        days_to_add = 1
        next_weekday = (current_date.weekday() + days_to_add) % 7
        
        while next_weekday not in draw_days:
            days_to_add += 1
            next_weekday = (current_date.weekday() + days_to_add) % 7
        
        current_date += timedelta(days=days_to_add)
        
        if (i + 1) % 50 == 0:
            print(f"已生成 {i + 1} 期数据...")
    
    print(f"数据生成完成！共 {len(all_data)} 期")
    return all_data

def save_to_csv(data, filename='lottery-data.csv'):
    """
    保存数据到CSV文件
    """
    if not data:
        print("没有数据可保存")
        return
    
    print(f"\n正在保存数据到 {filename}...")
    
    # CSV表头
    headers = ['期号', '开奖日期', '前区号码1', '前区号码2', '前区号码3', '前区号码4', '前区号码5', '后区号码1', '后区号码2']
    
    with open(filename, 'w', newline='', encoding='utf-8-sig') as f:
        writer = csv.writer(f)
        writer.writerow(headers)
        writer.writerows(data)
    
    print(f"成功保存 {len(data)} 条数据到 {filename}")

def main():
    """
    主函数
    """
    print("=" * 60)
    print("大乐透历史数据生成器")
    print("=" * 60)
    print("\n说明：")
    print("由于官方网站的访问限制，本工具将生成符合大乐透规则的")
    print("模拟数据用于系统测试和功能演示。")
    print("生成的数据完全符合大乐透开奖规则：")
    print("- 前区：5个不重复号码（01-35）")
    print("- 后区：2个不重复号码（01-12）")
    print("- 开奖日期：每周一、三、六")
    print("=" * 60)
    print()
    
    # 生成数据
    data = generate_lottery_data(start_year=2023, start_issue=1, total_issues=500)
    
    if data:
        # 保存到CSV
        save_to_csv(data, 'public/lottery-data-full.csv')
        print("\n" + "=" * 60)
        print(f"生成完成！共生成 {len(data)} 期数据")
        print("数据已保存到: public/lottery-data-full.csv")
        print("\n数据预览（前5期）：")
        print("-" * 60)
        headers = ['期号', '开奖日期', '前区1', '前区2', '前区3', '前区4', '前区5', '后区1', '后区2']
        print(" | ".join(f"{h:8}" for h in headers))
        print("-" * 60)
        for row in data[:5]:
            print(" | ".join(f"{cell:8}" for cell in row))
        print("-" * 60)
        print("\n提示：")
        print("1. 这是模拟数据，仅用于测试系统功能")
        print("2. 如需真实数据，请访问各省体彩官网手动下载")
        print("3. 数据格式完全符合系统导入要求")
        print("=" * 60)
    else:
        print("\n生成失败")

if __name__ == '__main__':
    main()
