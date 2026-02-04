# AI模型使用指南

## 📋 模型概览

本项目包含4个深度学习模型，用于教育目的展示AI在彩票预测中的局限性：

| 模型 | 特点 | 训练时间 | 推荐度 |
|------|------|----------|--------|
| **LSTM** | 经典时序模型 | ~3分钟 | ⭐⭐ |
| **GRU** | 更快的LSTM变体 | ~2分钟 | ⭐⭐ |
| **Attention-LSTM** | 可解释性强 | ~3分钟 | ⭐⭐⭐ |
| **Ensemble** | 集成3个模型 | ~8分钟 | ⭐⭐⭐⭐ |

---

## 🚀 快速开始

### 方法1：在PyCharm中运行（推荐）

1. 打开PyCharm
2. 确保已安装TensorFlow：`pip install tensorflow`
3. 右键点击以下任一文件，选择"Run"：
   - `run_attention_lstm.py` - 运行Attention-LSTM
   - `run_ensemble.py` - 运行集成模型
   - `ai_model/ultimate_comparison.py` - 对比所有模型

### 方法2：命令行运行

```bash
# 确保在正确的Python环境中
cd lottery-analyzer

# 运行Attention-LSTM
python run_attention_lstm.py

# 运行集成模型
python run_ensemble.py

# 终极对比
python ai_model/ultimate_comparison.py
```

---

## 📊 各模型详细说明

### 1. LSTM（长短期记忆网络）

**文件：** `ai_model/lottery_predictor.py`

**特点：**
- 经典的时序预测模型
- 3层LSTM + 2层全连接
- 适合学习深度学习基础

**运行：**
```python
# 在PyCharm中运行
python ai_model/lottery_predictor.py
```

**输出：**
- 训练过程（50轮）
- 模型准确率评估
- 5组预测号码
- 保存模型到 `ai_model/saved_models/`

---

### 2. Attention-LSTM（注意力机制）⭐推荐

**文件：** `run_attention_lstm.py`

**特点：**
- 带注意力机制，可以看到模型关注哪些历史期号
- 提供可解释性
- 注意力权重可视化

**运行：**
```python
# 在PyCharm中右键运行此文件
python run_attention_lstm.py
```

**输出示例：**
```
注意力权重可视化
期号 2026010 (2026-01-25): 0.0856 ████
期号 2026011 (2026-01-27): 0.1234 ██████
期号 2026012 (2026-01-29): 0.1523 ███████
...
```

**优势：**
- 能看到模型的"思考过程"
- 理解哪些历史数据对预测影响大
- 教育价值最高

---

### 3. 集成模型（Ensemble）⭐⭐推荐

**文件：** `run_ensemble.py`

**特点：**
- 同时训练LSTM、GRU、Attention-LSTM三个模型
- 使用投票法集成预测结果
- 理论上比单一模型更稳定

**运行：**
```python
# 在PyCharm中右键运行此文件
python run_ensemble.py
```

**输出示例：**
```
【各模型预测详情】
LSTM预测:
  前区: 05 12 18 23 31
  后区: 03 09

GRU预测:
  前区: 07 12 19 23 28
  后区: 03 11

Attention-LSTM预测:
  前区: 05 12 19 25 31
  后区: 03 09

集成结果（投票法）:
  前区: 05 12 19 23 31  ← 选择出现次数最多的号码
  后区: 03 09

投票详情:
  前区号码出现次数:
    05: 2/3 ██
    12: 3/3 ███
    18: 1/3 █
    19: 2/3 ██
    23: 2/3 ██
    ...
```

**优势：**
- 结合多个模型的优势
- 降低单一模型的偶然性
- 可以看到模型之间的差异

---

### 4. 终极对比实验 🏆

**文件：** `ai_model/ultimate_comparison.py`

**特点：**
- 训练集成模型（包含3个子模型）
- 全面对比所有4个模型
- 生成详细报告和可视化图表

**运行：**
```python
# 在PyCharm中右键运行此文件
python ai_model/ultimate_comparison.py
```

**输出：**
1. **训练过程**：显示3个模型的训练进度
2. **对比表格**：
   ```
   模型                前区准确率    前区提升    后区准确率    后区提升
   ------------------------------------------------------------------
   LSTM                14.52%       +0.23%      16.89%       +0.22%
   GRU                 14.48%       +0.19%      16.95%       +0.28%
   Attention-LSTM      14.61%       +0.32%      17.01%       +0.34%
   Ensemble            14.67%       +0.38%      17.12%       +0.45%
   随机猜测            14.29%       -           16.67%       -
   ```

3. **可视化图表**：保存为 `ai_model/model_comparison_chart.png`
4. **综合分析**：哪个模型最好，集成是否有效
5. **预测示例**：展示集成模型的预测过程

**优势：**
- 一次性看到所有模型的表现
- 科学对比，有理有据
- 适合做研究报告

---

## 📁 输出文件说明

运行模型后会生成以下文件：

### 模型文件（.h5）
```
ai_model/saved_models/
├── lottery_front.h5              # LSTM前区模型
├── lottery_back.h5               # LSTM后区模型
├── attention_lottery_front.h5    # Attention-LSTM前区模型
├── attention_lottery_back.h5     # Attention-LSTM后区模型
├── ensemble_lstm_front.h5        # 集成模型-LSTM前区
├── ensemble_gru_front.h5         # 集成模型-GRU前区
└── ensemble_attention_front.h5   # 集成模型-Attention前区
```

### 结果文件（.json）
```
ai_model/
├── analysis_report.json          # 统计分析报告
├── attention_lstm_results.json   # Attention-LSTM评估结果
├── ensemble_results.json         # 集成模型评估结果
└── ultimate_comparison.json      # 终极对比结果
```

### 可视化文件（.png）
```
ai_model/
└── model_comparison_chart.png    # 模型对比图表
```

---

## ⚙️ 训练参数说明

所有模型使用相同的训练参数：

```python
sequence_length = 10      # 使用最近10期数据预测
epochs = 50              # 训练50轮
batch_size = 32          # 批次大小32
validation_split = 0.2   # 20%数据用于验证
learning_rate = 0.001    # 学习率
```

如需修改参数，编辑对应的Python文件。

---

## 🎯 使用建议

### 初学者
1. 先运行 `run_attention_lstm.py`
2. 观察注意力权重，理解模型如何"思考"
3. 看准确率接近随机猜测，理解AI的局限性

### 进阶用户
1. 运行 `run_ensemble.py`
2. 观察3个模型的预测差异
3. 理解集成学习的思想

### 研究者
1. 运行 `ai_model/ultimate_comparison.py`
2. 获取完整的对比数据
3. 分析为什么所有模型都接近随机猜测

---

## ❓ 常见问题

### Q1: 训练需要多长时间？
**A:** 
- 单个模型：2-3分钟（CPU）
- 集成模型：8-10分钟（CPU）
- 终极对比：10-15分钟（CPU）
- 如果有GPU会快很多

### Q2: 为什么准确率这么低？
**A:** 这是正常的！彩票是完全随机的，AI无法预测。准确率接近随机猜测（14-17%）正好证明了这一点。

### Q3: 哪个模型最好？
**A:** 从教育角度：
- **Attention-LSTM**：可解释性最强
- **Ensemble**：展示集成学习思想
- 从准确率角度：都差不多，因为彩票无法预测

### Q4: 可以用这些预测买彩票吗？
**A:** **绝对不可以！** 这些模型仅用于教育目的，准确率不会高于随机猜测。请理性购彩，量力而行。

### Q5: 如何在PyCharm中运行？
**A:** 
1. 打开PyCharm
2. 打开项目文件夹 `lottery-analyzer`
3. 右键点击 `run_ensemble.py`
4. 选择 "Run 'run_ensemble'"
5. 在底部控制台查看输出

### Q6: 出现"ModuleNotFoundError: No module named 'tensorflow'"怎么办？
**A:** 在PyCharm的Terminal中运行：
```bash
pip install tensorflow
```

---

## 🎓 学习价值

通过这个项目，你可以学到：

1. **深度学习技术**
   - LSTM/GRU网络结构
   - 注意力机制原理
   - 集成学习方法

2. **时间序列预测**
   - 序列数据处理
   - 特征工程
   - 模型评估

3. **科学思维**
   - 如何验证假设
   - 理解随机性
   - 识别AI的局限性

4. **Python编程**
   - TensorFlow/Keras使用
   - NumPy数据处理
   - 模型保存和加载

---

## ⚠️ 重要声明

1. **本项目仅用于教育目的**
2. **彩票是完全随机的，AI无法预测**
3. **所有模型的准确率都接近随机猜测**
4. **不要用于实际购彩决策**
5. **理性购彩，量力而行**

---

## 📞 技术支持

如有问题：
1. 查看 `ai_model/README.md` 详细文档
2. 检查Python环境和依赖安装
3. 确保数据文件 `public/lottery-data-real-fixed.csv` 存在

---

**记住：彩票是娱乐，不是投资！AI也有局限性！**
