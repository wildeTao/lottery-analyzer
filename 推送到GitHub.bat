@echo off
chcp 65001
echo ========================================
echo 推送代码到GitHub
echo ========================================
echo.
echo 仓库地址: https://github.com/wildeTao/lottery-analyzer.git
echo.
echo 正在推送...
echo.

cd /d "%~dp0"
git push -u origin main

if %errorlevel% equ 0 (
    echo.
    echo ========================================
    echo ✅ 推送成功!
    echo ========================================
    echo.
    echo 现在可以访问: https://github.com/wildeTao/lottery-analyzer
    echo.
    echo 下一步: 在Vercel导入这个仓库
    echo 访问: https://vercel.com/new
    echo.
) else (
    echo.
    echo ========================================
    echo ❌ 推送失败
    echo ========================================
    echo.
    echo 可能的原因:
    echo 1. 网络连接问题 (无法访问GitHub)
    echo 2. 需要输入GitHub用户名和密码
    echo 3. 需要使用Personal Access Token
    echo.
    echo 解决方法:
    echo 1. 检查网络连接
    echo 2. 如果提示输入密码,使用Personal Access Token
    echo    创建Token: https://github.com/settings/tokens
    echo 3. 或者使用GitHub Desktop上传
    echo.
)

pause
