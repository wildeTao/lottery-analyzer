#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
大乐透历史开奖数据爬虫 - API版本
尝试直接请求数据接口
"""

import requests
import json
import csv
import time
import re

def try_api_method_1():
    """
    尝试方法1：直接请求可能的API接口
    """
    print("尝试方法1：请求API接口...")
    
    headers = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'application/json, text/javascript, */*; q=0.01',
        'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
        'Referer': 'https://www.lottery.gov.cn/kj/kjlb.html?dlt',
        'X-Requested-With': 'XMLHttpRequest'
    }
    
    all_data = []
    
    # 使用成功的API，爬取多页数据
    base_url = 'https://webapi.sporttery.cn/gateway/lottery/getHistoryPageListV1.qry?gameNo=85&provinceId=0&pageSize=100&isVerify=1&pageNo='
    
    for page in range(1, 100):  # 尝试爬取100页，看看实际有多少
        try:
            url = base_url + str(page)
            print(f"  正在爬取第 {page} 页...")
            
            response = requests.get(url, headers=headers, timeout=15)
            
            if response.status_code == 200:
                data = response.json()
                
                if data.get('success') and data.get('value'):
                    draws = data['value'].get('list', [])
                    
                    if not draws:
                        print(f"  第 {page} 页没有数据，停止爬取")
                        break
                    
                    print(f"  ✓ 获取到 {len(draws)} 期数据")
                    
                    for draw in draws:
                        # 解析数据
                        issue = draw.get('lotteryDrawNum', '')  # 期号
                        date_time = draw.get('lotteryDrawTime', '')  # 开奖时间
                        result = draw.get('lotteryDrawResult', '')  # 开奖结果
                        
                        # 提取日期（格式：2024-01-01 21:25:00）
                        date = date_time.split(' ')[0] if ' ' in date_time else date_time
                        
                        # 解析号码（格式："16 18 23 34 35 01 06"）
                        numbers = result.split()
                        
                        if len(numbers) >= 7:
                            # 前5个是前区，后2个是后区
                            front = [n.zfill(2) for n in numbers[:5]]
                            back = [n.zfill(2) for n in numbers[5:7]]
                            
                            data_row = [issue, date] + front + back
                            all_data.append(data_row)
                    
                    # 避免请求过快
                    time.sleep(0.5)
                else:
                    print(f"  第 {page} 页返回数据格式异常")
                    break
            else:
                print(f"  第 {page} 页请求失败，状态码: {response.status_code}")
                break
                
        except Exception as e:
            print(f"  第 {page} 页请求失败: {str(e)}")
            break
    
    return all_data, 'parsed'

def try_api_method_2():
    """
    尝试方法2：模拟AJAX请求
    """
    print("\n尝试方法2：模拟AJAX请求...")
    
    session = requests.Session()
    
    # 先访问主页面获取cookie
    try:
        print("  访问主页面...")
        main_url = 'https://www.lottery.gov.cn/kj/kjlb.html?dlt'
        response = session.get(main_url, timeout=10)
        print(f"  主页面状态码: {response.status_code}")
        
        # 查找页面中的数据接口
        if 'ajax' in response.text.lower() or 'api' in response.text.lower():
            print("  ✓ 页面包含AJAX/API调用")
            
            # 尝试提取API URL
            api_pattern = r'(https?://[^\s"\']+(?:api|ajax)[^\s"\']*)'
            apis = re.findall(api_pattern, response.text)
            
            if apis:
                print(f"  找到 {len(apis)} 个可能的API接口")
                for api in apis[:3]:  # 只尝试前3个
                    print(f"  尝试: {api}")
                    try:
                        api_response = session.get(api, timeout=10)
                        if api_response.status_code == 200:
                            print(f"  ✓ 成功！")
                            return api_response.text, 'unknown'
                    except:
                        continue
    except Exception as e:
        print(f"  ✗ 失败: {str(e)}")
    
    return None, None

def try_api_method_3():
    """
    尝试方法3：使用requests-html处理JavaScript
    """
    print("\n尝试方法3：使用requests-html...")
    
    try:
        from requests_html import HTMLSession
        
        session = HTMLSession()
        url = 'https://www.lottery.gov.cn/kj/kjlb.html?dlt'
        
        print(f"  访问: {url}")
        response = session.get(url, timeout=15)
        
        print("  渲染JavaScript...")
        response.html.render(timeout=20, sleep=3)
        
        print("  查找表格数据...")
        tables = response.html.find('table')
        
        if tables:
            print(f"  ✓ 找到 {len(tables)} 个表格")
            return response.html.html, 'html'
        else:
            print("  ✗ 未找到表格")
            
    except ImportError:
        print("  ✗ 未安装 requests-html")
        print("  提示：pip install requests-html")
    except Exception as e:
        print(f"  ✗ 失败: {str(e)}")
    
    return None, None

def parse_html_table(html_content):
    """
    解析HTML表格数据
    """
    from bs4 import BeautifulSoup
    
    print("\n解析HTML表格...")
    soup = BeautifulSoup(html_content, 'html.parser')
    
    # 查找表格
    tables = soup.find_all('table')
    print(f"找到 {len(tables)} 个表格")
    
    all_data = []
    
    for table_idx, table in enumerate(tables):
        print(f"\n处理表格 {table_idx + 1}...")
        
        tbody = table.find('tbody')
        if not tbody:
            tbody = table
        
        rows = tbody.find_all('tr')
        print(f"  找到 {len(rows)} 行")
        
        for row_idx, row in enumerate(rows):
            cols = row.find_all(['td', 'th'])
            
            if len(cols) >= 9:
                try:
                    # 提取数据
                    issue = cols[0].get_text().strip()
                    date = cols[1].get_text().strip()
                    
                    # 前区号码
                    front = [cols[i].get_text().strip().zfill(2) for i in range(2, 7)]
                    
                    # 后区号码
                    back = [cols[i].get_text().strip().zfill(2) for i in range(7, 9)]
                    
                    data_row = [issue, date] + front + back
                    all_data.append(data_row)
                    
                except Exception as e:
                    print(f"  行 {row_idx + 1} 解析失败: {str(e)}")
                    continue
    
    return all_data

def save_to_csv(data, filename='lottery-data.csv'):
    """
    保存数据到CSV文件
    """
    if not data:
        print("没有数据可保存")
        return False
    
    print(f"\n保存数据到 {filename}...")
    
    headers = ['期号', '开奖日期', '前区号码1', '前区号码2', '前区号码3', '前区号码4', '前区号码5', '后区号码1', '后区号码2']
    
    with open(filename, 'w', newline='', encoding='utf-8-sig') as f:
        writer = csv.writer(f)
        writer.writerow(headers)
        writer.writerows(data)
    
    print(f"✓ 成功保存 {len(data)} 条数据")
    return True

def main():
    """
    主函数
    """
    print("=" * 70)
    print("大乐透历史开奖数据爬虫 - API版本")
    print("=" * 70)
    print()
    
    # 使用API方法爬取数据
    all_data, data_type = try_api_method_1()
    
    # 保存数据
    if all_data and data_type == 'parsed':
        if save_to_csv(all_data, 'public/lottery-data-real.csv'):
            print("\n" + "=" * 70)
            print(f"✓ 爬取成功！共获取 {len(all_data)} 期真实数据")
            print("数据已保存到: public/lottery-data-real.csv")
            print("\n数据预览（最新5期）：")
            print("-" * 70)
            headers = ['期号', '日期', '前1', '前2', '前3', '前4', '前5', '后1', '后2']
            print(" | ".join(f"{h:8}" for h in headers))
            print("-" * 70)
            for row in all_data[:5]:
                print(" | ".join(f"{cell:8}" for cell in row))
            print("-" * 70)
            print(f"\n数据范围：{all_data[-1][0]} 至 {all_data[0][0]}")
            print("=" * 70)
    else:
        print("\n" + "=" * 70)
        print("✗ 爬取失败")
        print("\n建议：")
        print("1. 检查网络连接")
        print("2. 使用已生成的模拟数据: public/lottery-data-full.csv")
        print("=" * 70)

if __name__ == '__main__':
    main()
