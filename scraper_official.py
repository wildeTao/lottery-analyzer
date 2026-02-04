#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
大乐透历史开奖数据爬虫 - 官网版本
从 lottery.gov.cn 官网爬取完整数据
"""

import requests
import json
import csv
import time

def fetch_from_official_site():
    """
    从官网API获取数据
    """
    print("尝试从官网API获取数据...")
    
    headers = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'application/json, text/javascript, */*; q=0.01',
        'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
        'Referer': 'https://www.lottery.gov.cn/kj/kjlb.html?dlt',
        'X-Requested-With': 'XMLHttpRequest',
        'Origin': 'https://www.lottery.gov.cn'
    }
    
    session = requests.Session()
    all_data = []
    
    # 尝试多个可能的API端点
    api_patterns = [
        'https://www.lottery.gov.cn/kj/kjlb/dlt/{}',
        'https://www.lottery.gov.cn/api/kj/dlt/{}',
        'https://www.lottery.gov.cn/kj/dlt/{}',
    ]
    
    # 先尝试获取第一页，看看哪个API有效
    for pattern in api_patterns:
        try:
            url = pattern.format(1)
            print(f"\n尝试API: {url}")
            
            response = session.get(url, headers=headers, timeout=10, verify=False)
            
            if response.status_code == 200:
                print(f"✓ API有效！状态码: {response.status_code}")
                print(f"响应内容预览: {response.text[:300]}")
                
                # 如果成功，继续爬取所有页面
                return fetch_all_pages(session, pattern, headers)
            else:
                print(f"✗ 状态码: {response.status_code}")
                
        except Exception as e:
            print(f"✗ 失败: {str(e)}")
    
    return []

def fetch_all_pages(session, url_pattern, headers):
    """
    爬取所有页面的数据
    """
    all_data = []
    
    print("\n开始爬取所有页面...")
    
    for page in range(1, 100):  # 尝试爬取100页
        try:
            url = url_pattern.format(page)
            print(f"正在爬取第 {page} 页...")
            
            response = session.get(url, headers=headers, timeout=10, verify=False)
            
            if response.status_code == 200:
                # 尝试解析JSON
                try:
                    data = response.json()
                    
                    # 根据实际返回的数据结构解析
                    # 这里需要根据实际API返回格式调整
                    if isinstance(data, list):
                        items = data
                    elif isinstance(data, dict):
                        items = data.get('data', []) or data.get('list', []) or data.get('result', [])
                    else:
                        items = []
                    
                    if not items:
                        print(f"第 {page} 页没有数据，停止爬取")
                        break
                    
                    print(f"✓ 获取到 {len(items)} 期数据")
                    
                    # 解析数据（需要根据实际格式调整）
                    for item in items:
                        # 这里需要根据实际数据结构解析
                        pass
                    
                except json.JSONDecodeError:
                    # 如果不是JSON，可能是HTML
                    print(f"第 {page} 页返回的不是JSON格式")
                    break
            else:
                print(f"第 {page} 页请求失败，状态码: {response.status_code}")
                break
            
            time.sleep(0.5)
            
        except Exception as e:
            print(f"第 {page} 页出错: {str(e)}")
            break
    
    return all_data

def try_direct_request():
    """
    尝试直接请求，查看实际的API调用
    """
    print("\n尝试分析官网的实际API调用...")
    
    headers = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': '*/*',
        'Referer': 'https://www.lottery.gov.cn/kj/kjlb.html?dlt'
    }
    
    # 尝试不同的参数组合
    test_urls = [
        'https://www.lottery.gov.cn/kj/kjlb.html?dlt&page=1',
        'https://www.lottery.gov.cn/api/lottery_kj_detail_new.jspx?_ltype=dlt&_page=1',
        'https://www.lottery.gov.cn/historykj/history_1.jspx?_ltype=dlt',
    ]
    
    for url in test_urls:
        try:
            print(f"\n测试URL: {url}")
            response = requests.get(url, headers=headers, timeout=10, verify=False)
            print(f"状态码: {response.status_code}")
            
            if response.status_code == 200:
                print(f"内容类型: {response.headers.get('Content-Type', 'unknown')}")
                print(f"内容长度: {len(response.text)}")
                print(f"内容预览:\n{response.text[:500]}\n")
                
                # 保存响应内容以供分析
                filename = f"response_page_{test_urls.index(url)}.html"
                with open(filename, 'w', encoding='utf-8') as f:
                    f.write(response.text)
                print(f"✓ 响应已保存到: {filename}")
                
        except Exception as e:
            print(f"✗ 失败: {str(e)}")

def main():
    """
    主函数
    """
    print("=" * 70)
    print("大乐透历史开奖数据爬虫 - 官网分析版本")
    print("=" * 70)
    print()
    
    # 先分析官网的实际API
    try_direct_request()
    
    print("\n" + "=" * 70)
    print("提示：")
    print("1. 请检查生成的 response_page_*.html 文件")
    print("2. 查看实际的数据格式和API结构")
    print("3. 如果需要，我们可以根据实际格式调整爬虫")
    print("=" * 70)

if __name__ == '__main__':
    # 禁用SSL警告
    import urllib3
    urllib3.disable_warnings(urllib3.exceptions.InsecureRequestWarning)
    
    main()
