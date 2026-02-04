#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
系统测试脚本
快速验证系统是否正常工作
"""

import os
import sys

def test_dependencies():
    """测试依赖是否安装"""
    print("="*70)
    print("测试1：检查依赖")
    print("="*70)
    
    required = {
        'numpy': False,
        'pandas': False,
        'scipy': False
    }
    
    optional = {
        'tensorflow': False
    }
    
    # 测试必需依赖
    for package in required:
        try:
            __import__(package)
            required[package] = True
            print(f"✓ {package:15} 已安装")
        except ImportError:
            print(f"✗ {package:15} 未安装")
    
    # 测试可选依赖
    for package in optional:
        try:
            __import__(package)
            optional[package] = True
            print(f"✓ {package:15} 已安装（可选）")
        except ImportError:
            print(f"○ {package:15} 未安装（可选，用于AI模型）")
    
    all_required = all(required.values())
    
    if all_required:
        print("\n✓ 所有必需依赖已安装")
    else:
        print("\n✗ 缺少必需依赖，请运行：pip install numpy pandas scipy")
    
    return all_required, optional['tensorflow']

def test_data_file():
    """测试数据文件是否存在"""
    print("\n" + "="*70)
    print("测试2：检查数据文件")
    print("="*70)
    
    data_file = 'public/lottery-data-real-fixed.csv'
    
    if os.path.exists(data_file):
        # 检查文件大小
        size = os.path.getsize(data_file)
        print(f"✓ 数据文件存在: {data_file}")
        print(f"  文件大小: {size:,} 字节")
        
        # 读取前几行
        try:
            with open(data_file, 'r', encoding='utf-8-sig') as f:
                lines = f.readlines()
                print(f"  数据行数: {len(lines):,} 行")
                print(f"  表头: {lines[0].strip()}")
                if len(lines) > 1:
                    print(f"  第一行数据: {lines[1].strip()}")
            return True
        except Exception as e:
            print(f"✗ 读取文件失败: {str(e)}")
            return False
    else:
        print(f"✗ 数据文件不存在: {data_file}")
        print("  请先运行爬虫获取数据：python scraper_api.py")
        return False

def test_statistics_module():
    """测试统计分析模块"""
    print("\n" + "="*70)
    print("测试3：测试统计分析模块")
    print("="*70)
    
    try:
        sys.path.insert(0, 'ai_model')
        from advanced_statistics import AdvancedStatistics
        
        print("✓ 统计分析模块导入成功")
        
        # 尝试创建分析器
        analyzer = AdvancedStatistics('public/lottery-data-real-fixed.csv')
        print("✓ 分析器创建成功")
        print(f"  数据量: {len(analyzer.df)} 期")
        
        return True
    except Exception as e:
        print(f"✗ 统计分析模块测试失败: {str(e)}")
        return False

def test_ai_module(has_tensorflow):
    """测试AI模块"""
    print("\n" + "="*70)
    print("测试4：测试AI预测模块")
    print("="*70)
    
    if not has_tensorflow:
        print("○ 跳过AI模块测试（未安装TensorFlow）")
        print("  如需测试AI功能，请运行：pip install tensorflow")
        return True
    
    try:
        sys.path.insert(0, 'ai_model')
        from lottery_predictor import LotteryPredictor
        
        print("✓ AI预测模块导入成功")
        
        # 尝试创建预测器
        predictor = LotteryPredictor(sequence_length=5)
        print("✓ 预测器创建成功")
        
        # 加载数据
        predictor.load_data('public/lottery-data-real-fixed.csv')
        print("✓ 数据加载成功")
        
        return True
    except Exception as e:
        print(f"✗ AI模块测试失败: {str(e)}")
        return False

def test_file_structure():
    """测试文件结构"""
    print("\n" + "="*70)
    print("测试5：检查文件结构")
    print("="*70)
    
    required_files = [
        'ai_model/advanced_statistics.py',
        'ai_model/lottery_predictor.py',
        'ai_model/run_analysis.py',
        'ai_model/README.md',
        'ai_model/requirements.txt',
        'AI_ANALYSIS_GUIDE.md',
        'AI_SYSTEM_SUMMARY.md'
    ]
    
    all_exist = True
    for file in required_files:
        if os.path.exists(file):
            print(f"✓ {file}")
        else:
            print(f"✗ {file} 不存在")
            all_exist = False
    
    return all_exist

def main():
    """主函数"""
    print("="*70)
    print("大乐透AI分析系统 - 系统测试")
    print("="*70)
    print("\n开始测试系统...\n")
    
    results = []
    
    # 测试1：依赖
    has_required, has_tensorflow = test_dependencies()
    results.append(("依赖检查", has_required))
    
    # 测试2：数据文件
    has_data = test_data_file()
    results.append(("数据文件", has_data))
    
    # 测试3：统计模块
    if has_required and has_data:
        stats_ok = test_statistics_module()
        results.append(("统计模块", stats_ok))
    else:
        print("\n○ 跳过统计模块测试（缺少依赖或数据）")
        results.append(("统计模块", False))
    
    # 测试4：AI模块
    if has_required and has_data:
        ai_ok = test_ai_module(has_tensorflow)
        results.append(("AI模块", ai_ok))
    else:
        print("\n○ 跳过AI模块测试（缺少依赖或数据）")
        results.append(("AI模块", False))
    
    # 测试5：文件结构
    files_ok = test_file_structure()
    results.append(("文件结构", files_ok))
    
    # 总结
    print("\n" + "="*70)
    print("测试总结")
    print("="*70)
    
    for name, result in results:
        status = "✓ 通过" if result else "✗ 失败"
        print(f"{name:15} {status}")
    
    passed = sum(1 for _, r in results if r)
    total = len(results)
    
    print(f"\n通过率: {passed}/{total} ({passed/total*100:.1f}%)")
    
    if passed == total:
        print("\n✓ 所有测试通过！系统可以正常使用。")
        print("\n下一步：")
        print("  运行完整分析：python ai_model/run_analysis.py")
    elif has_required and has_data:
        print("\n○ 基本功能可用，但部分测试未通过。")
        print("  可以运行统计分析：python ai_model/advanced_statistics.py")
    else:
        print("\n✗ 系统未就绪，请先：")
        if not has_required:
            print("  1. 安装依赖：pip install numpy pandas scipy")
        if not has_data:
            print("  2. 获取数据：python scraper_api.py")
    
    print("\n" + "="*70)

if __name__ == '__main__':
    try:
        main()
    except KeyboardInterrupt:
        print("\n\n用户中断测试")
    except Exception as e:
        print(f"\n\n测试出错：{str(e)}")
        import traceback
        traceback.print_exc()
