#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
修复期号格式
将5位期号（如26014）转换为7位期号（如2026014）
"""

import csv

def fix_issue_format(input_file, output_file):
    """
    修复期号格式
    """
    print(f"读取文件: {input_file}")
    
    with open(input_file, 'r', encoding='utf-8-sig') as f:
        reader = csv.reader(f)
        headers = next(reader)
        data = list(reader)
    
    print(f"共读取 {len(data)} 行数据")
    print("正在修复期号格式...")
    
    fixed_data = []
    for row in data:
        if len(row) >= 9:
            issue = row[0]
            
            # 如果期号是5位数，转换为7位数
            if len(issue) == 5:
                # 26014 -> 2026014
                year = '20' + issue[:2]
                number = issue[2:]
                new_issue = year + number
                row[0] = new_issue
            
            fixed_data.append(row)
    
    print(f"修复完成，保存到: {output_file}")
    
    with open(output_file, 'w', newline='', encoding='utf-8-sig') as f:
        writer = csv.writer(f)
        writer.writerow(headers)
        writer.writerows(fixed_data)
    
    print(f"✓ 成功保存 {len(fixed_data)} 行数据")
    
    # 显示前5行预览
    print("\n数据预览（前5行）：")
    print("-" * 80)
    print(" | ".join(f"{h:10}" for h in headers))
    print("-" * 80)
    for row in fixed_data[:5]:
        print(" | ".join(f"{cell:10}" for cell in row))
    print("-" * 80)

if __name__ == '__main__':
    fix_issue_format('public/lottery-data-real.csv', 'public/lottery-data-real-fixed.csv')
    print("\n✓ 修复完成！")
    print("新文件：public/lottery-data-real-fixed.csv")
