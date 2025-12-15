# 🚀 应用上线部署指南

## 📋 部署前检查清单

在开始部署之前，请确保：

- [x] 代码已通过构建测试 (`npm run build`)
- [x] 所有功能已测试通过
- [x] 环境变量已准备好
- [x] Supabase数据库已配置
- [x] 已创建必要的数据库表

## 🎯 推荐部署平台：Vercel（免费）

**为什么选择Vercel？**
- ✅ 专为Next.js优化
- ✅ 免费套餐足够使用
- ✅ 自动HTTPS证书
- ✅ 全球CDN加速
- ✅ 自动部署（连接GitHub）
- ✅ 环境变量管理
- ✅ 实时日志查看

## 📦 部署步骤

### 第一步：准备代码仓库

#### 1.1 初始化Git仓库（如果还没有）

```bash
cd /Users/jonathan/Cursor-Upgrade/GermanWriting

# 检查是否已有Git仓库
git status

# 如果没有，初始化
git init
git add .
git commit -m "准备上线：添加反馈问卷和B1限制"
```

#### 1.2 创建 .gitignore（如果还没有）

确保 `.gitignore` 包含：

```
# 依赖
node_modules/
.pnp
.pnp.js

# 测试
coverage/

# Next.js
.next/
out/
build/
dist/

# 环境变量
.env
.env*.local

# 日志
*.log
npm-debug.log*

# 系统文件
.DS_Store
*.pem

# IDE
.vscode/
.idea/

# 调试
.cursor/
debug.log
```

#### 1.3 推送到GitHub

```bash
# 在GitHub上创建新仓库（例如：german-writing-app）
# 然后执行：

git remote add origin https://github.com/你的用户名/german-writing-app.git
git branch -M main
git push -u origin main
```

### 第二步：配置Supabase数据库

#### 2.1 创建Supabase项目

1. 访问 [https://supabase.com](https://supabase.com)
2. 点击 "Start your project" 或 "New Project"
3. 使用GitHub账号登录（免费）
4. 创建新项目：
   - **项目名称**: German Writing App
   - **数据库密码**: 设置一个强密码（保存好）
   - **区域**: 选择离用户最近的区域（如：Southeast Asia (Singapore)）

#### 2.2 执行数据库脚本

1. 在Supabase Dashboard中，进入 **SQL Editor**
2. 复制 `supabase_schema.sql` 的内容
3. 粘贴到SQL Editor中
4. 点击 **Run** 执行

#### 2.3 获取API密钥

1. 在Supabase Dashboard中，进入 **Settings** → **API**
2. 复制以下信息：
   - **Project URL** (例如: `https://xxxxx.supabase.co`)
   - **anon/public key** (用于客户端)
   - **service_role key** (用于服务端，保密！)

### 第三步：部署到Vercel

#### 3.1 创建Vercel账号

1. 访问 [https://vercel.com](https://vercel.com)
2. 点击 "Sign Up"
3. 使用GitHub账号登录（推荐）

#### 3.2 导入项目

1. 在Vercel Dashboard中，点击 **Add New** → **Project**
2. 选择你的GitHub仓库（german-writing-app）
3. 点击 **Import**

#### 3.3 配置项目设置

**Framework Preset**: Next.js（自动检测）

**Root Directory**: `./`（默认）

**Build Command**: `npm run build`（默认）

**Output Directory**: `.next`（默认）

**Install Command**: `npm install`（默认）

#### 3.4 配置环境变量

在 **Environment Variables** 部分，添加以下变量：

```
NEXT_PUBLIC_SUPABASE_URL=https://你的项目ID.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=你的anon/public key
AI_API_KEY=你的AI API密钥
AI_BASE_URL=你的AI服务URL（如果有）
AI_MODEL=glm-4（或你使用的模型）
```

**重要提示**：
- `NEXT_PUBLIC_` 开头的变量会暴露给客户端
- `AI_API_KEY` 等敏感信息不会暴露给客户端（因为没有 `NEXT_PUBLIC_` 前缀）

#### 3.5 部署

1. 点击 **Deploy**
2. 等待构建完成（通常2-3分钟）
3. 部署成功后，你会得到一个URL（例如：`german-writing-app.vercel.app`）

### 第四步：验证部署

#### 4.1 访问应用

打开Vercel提供的URL，检查：
- [ ] 页面正常加载
- [ ] 可以输入作文
- [ ] 可以提交批改
- [ ] 批改结果正常显示

#### 4.2 测试反馈功能

1. 完成3次批改（需要清除浏览器localStorage或使用无痕模式）
2. 验证问卷是否弹出
3. 提交问卷
4. 访问 `https://你的域名/api/feedback/list` 查看反馈

#### 4.3 检查日志

在Vercel Dashboard中：
1. 进入 **Deployments** → 选择最新部署
2. 点击 **Functions** 标签
3. 查看API路由的日志

### 第五步：配置自定义域名（可选）

#### 5.1 在Vercel中添加域名

1. 在项目设置中，进入 **Domains**
2. 输入你的域名（例如：`german-writing.com`）
3. 按照提示配置DNS记录

#### 5.2 配置DNS

在你的域名注册商处，添加CNAME记录：
```
类型: CNAME
名称: @ 或 www
值: cname.vercel-dns.com
```

## 🔧 环境变量详细说明

### 必需的环境变量

| 变量名 | 说明 | 获取方式 |
|--------|------|----------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase项目URL | Supabase Dashboard → Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase匿名密钥 | Supabase Dashboard → Settings → API |
| `AI_API_KEY` | AI服务API密钥 | 你的AI服务提供商 |
| `AI_BASE_URL` | AI服务基础URL | 你的AI服务提供商（可选） |
| `AI_MODEL` | AI模型名称 | 默认: `glm-4` |

### 环境变量配置示例

**Vercel环境变量配置**：
```
NEXT_PUBLIC_SUPABASE_URL=https://abcdefghijklmnop.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
AI_API_KEY=sk-xxxxxxxxxxxxxxxxxxxxx
AI_BASE_URL=https://api.openai.com/v1
AI_MODEL=glm-4
```

## 📊 监控和维护

### 查看应用指标

在Vercel Dashboard中：
- **Analytics**: 查看访问量、性能指标
- **Logs**: 查看实时日志
- **Deployments**: 查看部署历史

### 查看用户反馈

1. **通过API**: `https://你的域名/api/feedback/list`
2. **通过Supabase**: Dashboard → Table Editor → `user_feedback`

### 查看批改记录

1. **通过API**: `https://你的域名/api/history`
2. **通过Supabase**: Dashboard → Table Editor → `essays`

## 🔒 安全建议

### 1. 保护反馈查看API

当前 `/api/feedback/list` 端点没有身份验证。建议添加：

**方法1：添加API密钥验证**

修改 `app/api/feedback/list/route.ts`：

```typescript
const API_KEY = process.env.FEEDBACK_API_KEY;
const requestKey = request.headers.get('x-api-key');

if (!API_KEY || requestKey !== API_KEY) {
  return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
}
```

然后在环境变量中添加 `FEEDBACK_API_KEY`。

**方法2：使用Supabase RLS**

在Supabase中设置Row Level Security，只允许特定用户访问。

### 2. 限制API调用频率

考虑添加速率限制，防止滥用。

### 3. 监控异常

定期检查：
- API调用频率
- 错误日志
- 用户反馈中的问题

## 🐛 常见问题

### Q1: 构建失败

**可能原因**：
- 环境变量未配置
- 依赖安装失败
- TypeScript错误

**解决方法**：
1. 检查Vercel构建日志
2. 确保所有环境变量已配置
3. 本地运行 `npm run build` 检查错误

### Q2: API返回500错误

**可能原因**：
- Supabase连接失败
- 环境变量错误
- 数据库表不存在

**解决方法**：
1. 检查Supabase连接
2. 验证环境变量
3. 确认数据库表已创建

### Q3: 问卷不弹出

**可能原因**：
- localStorage被清除
- 浏览器阻止弹窗
- 逻辑判断问题

**解决方法**：
1. 检查浏览器控制台
2. 清除localStorage测试
3. 检查 `checkAndShowFeedbackSurvey` 函数

### Q4: 反馈无法提交

**可能原因**：
- 数据库表不存在
- Supabase权限问题
- API路由错误

**解决方法**：
1. 确认 `user_feedback` 表已创建
2. 检查Supabase API密钥
3. 查看Vercel函数日志

## 📈 上线后优化建议

### 1. 性能优化
- 启用Vercel Analytics
- 优化图片加载
- 使用缓存策略

### 2. SEO优化
- 添加meta标签
- 配置sitemap
- 优化页面标题和描述

### 3. 用户体验
- 添加加载状态
- 优化错误提示
- 添加帮助文档

### 4. 功能扩展
- 根据用户反馈添加新功能
- 支持更多考试类型
- 添加用户账户系统

## 📞 获取帮助

如果遇到问题：

1. **Vercel文档**: [https://vercel.com/docs](https://vercel.com/docs)
2. **Supabase文档**: [https://supabase.com/docs](https://supabase.com/docs)
3. **Next.js文档**: [https://nextjs.org/docs](https://nextjs.org/docs)

## ✅ 上线检查清单

部署前：
- [ ] 代码已推送到GitHub
- [ ] Supabase项目已创建
- [ ] 数据库表已创建
- [ ] 环境变量已准备好
- [ ] 本地构建测试通过

部署中：
- [ ] Vercel项目已创建
- [ ] GitHub仓库已连接
- [ ] 环境变量已配置
- [ ] 部署成功

部署后：
- [ ] 应用可以正常访问
- [ ] 批改功能正常
- [ ] 反馈问卷正常
- [ ] API端点正常
- [ ] 数据库连接正常

---

**祝部署顺利！🎉**

