#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
大乐透历史开奖数据爬虫 - Selenium版本
使用浏览器自动化技术爬取JavaScript动态加载的数据
"""

import csv
import time
import re

try:
    from selenium import webdriver
    from selenium.webdriver.common.by import By
    from selenium.webdriver.support.ui import WebDriverWait
    from selenium.webdriver.support import expected_conditions as EC
    from selenium.webdriver.chrome.options import Options
    from selenium.webdriver.chrome.service import Service
except ImportError:
    print("错误：未安装 selenium 库")
    print("请运行：pip install selenium")
    exit(1)

def setup_driver():
    """
    设置Chrome浏览器驱动
    """
    chrome_options = Options()
    chrome_options.add_argument('--headless')  # 无头模式
    chrome_options.add_argument('--no-sandbox')
    chrome_options.add_argument('--disable-dev-shm-usage')
    chrome_options.add_argument('--disable-gpu')
    chrome_options.add_argument('--user-agent=Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36')
    
    try:
        driver = webdriver.Chrome(options=chrome_options)
        return driver
    except Exception as e:
        print(f"错误：无法启动Chrome浏览器")
        print(f"详细信息：{str(e)}")
        print("\n请确保：")
        print("1. 已安装Chrome浏览器")
        print("2. 已安装ChromeDriver（与Chrome版本匹配）")
        print("3. ChromeDriver在系统PATH中")
        return None

def fetch_lottery_data_selenium():
    """
    使用Selenium爬取大乐透历史开奖数据
    """
    driver = setup_driver()
    if not driver:
        return []
    
    all_data = []
    
    try:
        url = 'https://www.lottery.gov.cn/kj/kjlb.html?dlt'
        print(f"正在访问：{url}")
        
        driver.get(url)
        
        # 等待页面加载
        print("等待页面加载...")
        time.sleep(5)
        
        # 尝试查找数据表格
        try:
            # 等待表格加载
            wait = WebDriverWait(driver, 20)
            table = wait.until(EC.presence_of_element_located((By.TAG_NAME, "tbody")))
            
            print("找到数据表格，开始提取数据...")
            
            # 获取所有行
            rows = table.find_elements(By.TAG_NAME, "tr")
            print(f"找到 {len(rows)} 行数据")
            
            for idx, row in enumerate(rows):
                try:
                    cols = row.find_elements(By.TAG_NAME, "td")
                    
                    if len(cols) >= 9:
                        # 提取数据
                        issue = cols[0].text.strip()
                        date = cols[1].text.strip()
                        
                        # 前区号码
                        front_numbers = []
                        for i in range(2, 7):
                            num = cols[i].text.strip()
                            front_numbers.append(num.zfill(2))
                        
                        # 后区号码
                        back_numbers = []
                        for i in range(7, 9):
                            num = cols[i].text.strip()
                            back_numbers.append(num.zfill(2))
                        
                        data_row = [issue, date] + front_numbers + back_numbers
                        all_data.append(data_row)
                        
                        if (idx + 1) % 10 == 0:
                            print(f"已提取 {idx + 1} 条数据...")
                
                except Exception as e:
                    print(f"提取第 {idx + 1} 行数据时出错：{str(e)}")
                    continue
            
            # 尝试点击"加载更多"或翻页
            try:
                # 查找并点击"下一页"或"加载更多"按钮
                next_button = driver.find_element(By.XPATH, "//a[contains(text(), '下一页')] | //button[contains(text(), '加载更多')]")
                if next_button:
                    print("尝试加载更多数据...")
                    next_button.click()
                    time.sleep(3)
            except:
                print("没有找到翻页按钮")
        
        except Exception as e:
            print(f"查找表格时出错：{str(e)}")
            print("\n尝试保存页面源代码以供调试...")
            with open('page_source.html', 'w', encoding='utf-8') as f:
                f.write(driver.page_source)
            print("页面源代码已保存到 page_source.html")
    
    finally:
        driver.quit()
    
    return all_data

def save_to_csv(data, filename='lottery-data.csv'):
    """
    保存数据到CSV文件
    """
    if not data:
        print("没有数据可保存")
        return
    
    print(f"\n正在保存数据到 {filename}...")
    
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
    print("大乐透历史开奖数据爬虫（Selenium版本）")
    print("=" * 60)
    print()
    
    # 爬取数据
    data = fetch_lottery_data_selenium()
    
    if data:
        # 保存到CSV
        save_to_csv(data, 'public/lottery-data-real.csv')
        print("\n" + "=" * 60)
        print(f"爬取完成！共获取 {len(data)} 期数据")
        print("数据已保存到: public/lottery-data-real.csv")
        print("\n数据预览（前5期）：")
        print("-" * 60)
        for row in data[:5]:
            print(" | ".join(row))
        print("=" * 60)
    else:
        print("\n爬取失败，未获取到数据")
        print("\n建议：")
        print("1. 检查是否安装了 selenium: pip install selenium")
        print("2. 检查是否安装了 Chrome 浏览器")
        print("3. 检查是否安装了 ChromeDriver")
        print("4. 或者使用已生成的模拟数据进行测试")

if __name__ == '__main__':
    main()
