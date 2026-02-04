# 🚀 快速部署指南

## 方法一：Vercel部署（推荐，最简单）

### 1. 在线部署（无需命令行）

1. **访问Vercel**
   - 打开 https://vercel.com
   - 使用GitHub账号登录

2. **导入项目**
   - 点击 "New Project"
   - 选择 "Import Git Repository"
   - 如果项目在GitHub上，直接选择
   - 如果不在，先上传到GitHub

3. **配置项目**
   - Framework Preset: Vite
   - Root Directory: `lottery-analyzer`
   - Build Command: `npm run build`
   - Output Directory: `dist`

4. **部署**
   - 点击 "Deploy"
   - 等待3-5分钟
   - 获得域名：`your-project.vercel.app`

### 2. 命令行部署

```bash
# 1. 安装Vercel CLI
npm install -g vercel

# 2. 登录
vercel login

# 3. 进入项目目录
cd lottery-analyzer

# 4. 部署
vercel

# 5. 生产环境部署
vercel --prod
```

### 3. 绑定自定义域名

1. 在Vercel项目设置中
2. 点击 "Domains"
3. 添加你的域名
4. 按照提示配置DNS

## 方法二：Netlify部署

### 1. 在线部署

1. **访问Netlify**
   - 打开 https://www.netlify.com
   - 注册/登录

2. **导入项目**
   - 点击 "Add new site" → "Import an existing project"
   - 连接GitHub仓库

3. **配置构建**
   - Build command: `npm run build`
   - Publish directory: `lottery-analyzer/dist`
   - Base directory: `lottery-analyzer`

4. **部署**
   - 点击 "Deploy site"
   - 获得域名：`your-site.netlify.app`

### 2. 命令行部署

```bash
# 1. 安装Netlify CLI
npm install -g netlify-cli

# 2. 登录
netlify login

# 3. 进入项目目录
cd lottery-analyzer

# 4. 构建项目
npm run build

# 5. 部署
netlify deploy --prod --dir=dist
```

## 方法三：GitHub Pages部署

### 1. 配置vite.config.ts

```typescript
export default defineConfig({
  base: '/lottery-analyzer/', // 你的仓库名
  // ... 其他配置
})
```

### 2. 添加部署脚本

在 `package.json` 中添加：

```json
{
  "scripts": {
    "deploy": "npm run build && gh-pages -d dist"
  }
}
```

### 3. 安装gh-pages

```bash
npm install --save-dev gh-pages
```

### 4. 部署

```bash
npm run deploy
```

### 5. 启用GitHub Pages

1. 进入GitHub仓库设置
2. 找到 "Pages"
3. Source选择 `gh-pages` 分支
4. 保存

访问：`https://你的用户名.github.io/lottery-analyzer/`

## 方法四：自己的服务器

### 1. 构建项目

```bash
cd lottery-analyzer
npm run build
```

### 2. 上传到服务器

```bash
# 使用scp
scp -r dist/* user@your-server:/var/www/html/

# 或使用FTP工具上传dist目录内容
```

### 3. 配置Nginx

```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /var/www/html;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # Gzip压缩
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;
}
```

### 4. 重启Nginx

```bash
sudo nginx -t
sudo systemctl restart nginx
```

## 部署后必做事项

### 1. 更新域名

**public/robots.txt**
```
Sitemap: https://你的实际域名.com/sitemap.xml
```

**public/sitemap.xml**
```xml
<loc>https://你的实际域名.com/</loc>
```

### 2. 提交到搜索引擎

#### Google
1. 访问 https://search.google.com/search-console
2. 添加网站
3. 提交sitemap.xml

#### 百度
1. 访问 https://ziyuan.baidu.com
2. 添加网站
3. 提交sitemap.xml

#### 必应
1. 访问 https://www.bing.com/webmasters
2. 添加网站
3. 提交sitemap.xml

### 3. 添加统计代码

在 `index.html` 中添加：

**Google Analytics**
```html
<script async src="https://www.googletagmanager.com/gtag/js?id=GA_MEASUREMENT_ID"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'GA_MEASUREMENT_ID');
</script>
```

**百度统计**
```html
<script>
var _hmt = _hmt || [];
(function() {
  var hm = document.createElement("script");
  hm.src = "https://hm.baidu.com/hm.js?你的统计ID";
  var s = document.getElementsByTagName("script")[0]; 
  s.parentNode.insertBefore(hm, s);
})();
</script>
```

## 域名购买建议

### 国内域名注册商
- 阿里云（万网）：https://wanwang.aliyun.com
- 腾讯云：https://dnspod.cloud.tencent.com
- 华为云：https://www.huaweicloud.com

### 国外域名注册商
- Namecheap：https://www.namecheap.com
- GoDaddy：https://www.godaddy.com
- Cloudflare：https://www.cloudflare.com

### 域名建议
- 简短易记
- 包含关键词（如：daletu, lottery）
- 优先选择.com或.cn
- 避免数字和连字符

## 性能优化

### 1. 启用CDN

**Vercel/Netlify**
- 自动启用全球CDN

**Cloudflare**
1. 注册Cloudflare
2. 添加网站
3. 更改DNS服务器
4. 启用CDN和优化

### 2. 图片优化

```bash
# 压缩图片
npm install -g imagemin-cli
imagemin public/*.png --out-dir=public/optimized
```

### 3. 代码分割

已在vite.config.ts中配置：
```typescript
build: {
  rollupOptions: {
    output: {
      manualChunks: {
        vendor: ['react', 'react-dom'],
        charts: ['recharts']
      }
    }
  }
}
```

## 监控和维护

### 1. 正常运行时间监控
- UptimeRobot：https://uptimerobot.com
- Pingdom：https://www.pingdom.com

### 2. 错误监控
- Sentry：https://sentry.io
- LogRocket：https://logrocket.com

### 3. 性能监控
- Google PageSpeed Insights
- GTmetrix
- WebPageTest

## 常见问题

### Q: 部署后页面空白？
A: 检查：
1. base路径是否正确
2. 构建是否成功
3. 浏览器控制台错误

### Q: 路由404错误？
A: 配置服务器重定向到index.html

### Q: 如何更新网站？
A: 
- Vercel/Netlify：推送到GitHub自动部署
- 其他：重新构建并上传

### Q: 如何回滚版本？
A: 
- Vercel/Netlify：在控制面板选择之前的部署
- 其他：从备份恢复

## 成本估算

### 免费方案
- Vercel：免费（个人项目）
- Netlify：免费（100GB流量/月）
- GitHub Pages：免费

### 付费方案
- Vercel Pro：$20/月
- Netlify Pro：$19/月
- 自己服务器：$5-50/月

### 域名
- .com：$10-15/年
- .cn：$30-50/年

## 推荐方案

### 个人项目（推荐）
- 平台：Vercel
- 域名：Namecheap
- 统计：Google Analytics
- 成本：$10-15/年（仅域名）

### 商业项目
- 平台：Vercel Pro或自己服务器
- 域名：阿里云
- CDN：Cloudflare
- 统计：Google Analytics + 百度统计
- 成本：$30-100/月

---

**选择最适合你的方案，开始部署吧！** 🚀
