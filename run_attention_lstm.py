#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
快速运行Attention-LSTM模型
"""

import sys
import os

# 添加当前目录到路径
sys.path.insert(0, os.path.dirname(__file__))

from ai_model.attention_lstm_predictor import main

if __name__ == '__main__':
    try:
        main()
    except KeyboardInterrupt:
        print("\n\n用户中断")
    except Exception as e:
        print(f"\n错误: {e}")
        import traceback
        traceback.print_exc()
    
    print("\n按回车键退出...")
    input()
