#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
仅运行统计分析（无需用户交互）
"""

import sys
import os

# 添加ai_model到路径
sys.path.insert(0, 'ai_model')

from advanced_statistics import AdvancedStatistics

def main():
    """主函数"""
    print("="*70)
    print("大乐透高级统计分析")
    print("="*70)
    print()
    
    try:
        # 创建分析器（自动查找数据文件）
        analyzer = AdvancedStatistics()
        
        # 生成完整报告
        report = analyzer.generate_report()
        
        print("\n" + "="*70)
        print("分析完成！")
        print("="*70)
        print("\n主要发现:")
        print("-"*70)
        
        # 总结关键发现
        if report['chi_square_test']['front']['is_random']:
            print("✓ 前区号码分布符合随机性（卡方检验）")
        else:
            print("✗ 前区号码分布可能存在偏差")
        
        if report['chi_square_test']['back']['is_random']:
            print("✓ 后区号码分布符合随机性（卡方检验）")
        else:
            print("✗ 后区号码分布可能存在偏差")
        
        print(f"\n平均连号数: {report['consecutive_numbers']['average']:.2f}")
        print(f"平均和值: {report['sum_value']['mean']:.2f}")
        print(f"平均AC值: {report['ac_value']['mean']:.2f}")
        
        print("\n" + "="*70)
        print("结论：")
        print("大乐透开奖数据符合随机分布特征，")
        print("历史数据无法用于预测未来结果。")
        print("="*70)
        
        print("\n✓ 分析报告已保存到: ai_model/analysis_report.json")
        
    except FileNotFoundError as e:
        print(f"\n错误：{str(e)}")
        print("\n请确保数据文件存在：")
        print("  lottery-analyzer/public/lottery-data-real-fixed.csv")
    except Exception as e:
        print(f"\n错误：{str(e)}")
        import traceback
        traceback.print_exc()

if __name__ == '__main__':
    main()
