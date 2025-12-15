# 📱 德语B1写作智能批改 - 部署说明

## 🎯 项目简介

这是一个基于Next.js开发的德语B1写作智能批改应用，支持Goethe和TELC官方评分标准。

## ✨ 主要功能

- ✅ 德语作文智能批改
- ✅ Goethe B1 / TELC B1 官方评分标准
- ✅ 详细语法错误分析
- ✅ 逐句精修建议
- ✅ 学习提升建议
- ✅ 批改历史记录
- ✅ 用户反馈收集

## 🚀 快速开始

### 本地开发

```bash
# 安装依赖
npm install

# 配置环境变量
cp .env.example .env.local
# 编辑 .env.local 填入你的配置

# 启动开发服务器
npm run dev
```

访问 [http://localhost:3000](http://localhost:3000)

### 部署上线

**详细部署指南**: 查看 `DEPLOYMENT_GUIDE.md`

**快速部署**: 查看 `QUICK_START.md`

## 📋 部署前准备

1. **Supabase项目**
   - 创建Supabase项目
   - 执行 `supabase_schema.sql` 创建数据库表

2. **环境变量**
   - `NEXT_PUBLIC_SUPABASE_URL` - Supabase项目URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Supabase匿名密钥
   - `AI_API_KEY` - AI服务API密钥
   - `AI_BASE_URL` - AI服务基础URL（可选）
   - `AI_MODEL` - AI模型名称（默认: glm-4）

3. **代码仓库**
   - 推送到GitHub
   - 确保 `.gitignore` 正确配置

## 🗄️ 数据库表

需要创建以下表：

- `essays` - 批改记录
- `user_feedback` - 用户反馈

执行 `supabase_schema.sql` 创建所有表。

## 📊 查看用户反馈

部署后，可以通过以下方式查看用户反馈：

1. **API端点**: `https://your-domain.com/api/feedback/list`
2. **Supabase Dashboard**: Table Editor → `user_feedback`
3. **SQL查询**: 参考 `FEEDBACK_REVIEW.md`

## 🔧 技术栈

- **框架**: Next.js 16
- **语言**: TypeScript
- **UI**: React 19 + Tailwind CSS
- **数据库**: Supabase (PostgreSQL)
- **AI服务**: OpenAI兼容API

## 📁 项目结构

```
├── app/
│   ├── api/              # API路由
│   │   ├── grade/        # 批改API
│   │   ├── feedback/     # 反馈API
│   │   └── history/      # 历史记录API
│   ├── components/       # React组件
│   │   └── FeedbackSurvey.tsx
│   └── page.tsx          # 主页面
├── lib/
│   ├── ai/               # AI相关工具
│   ├── scoring/          # 评分系统
│   └── schema.ts         # 类型定义
└── public/               # 静态资源
```

## 📚 文档

- `DEPLOYMENT_GUIDE.md` - 详细部署指南
- `QUICK_START.md` - 快速上线指南
- `FEEDBACK_REVIEW.md` - 反馈查看指南
- `IMPLEMENTATION_SUMMARY.md` - 功能实现总结

## 🔒 安全注意事项

⚠️ **重要**: 当前 `/api/feedback/list` 端点没有身份验证。

生产环境建议：
1. 添加API密钥验证
2. 使用Supabase Row Level Security
3. 创建管理员登录系统

## 🐛 问题排查

### 构建失败
- 检查环境变量是否配置
- 运行 `npm run build` 查看详细错误

### API错误
- 检查Supabase连接
- 验证数据库表是否存在
- 查看Vercel函数日志

### 问卷不弹出
- 清除浏览器localStorage测试
- 检查浏览器控制台错误
- 验证批改计数逻辑

## 📞 获取帮助

- **Vercel文档**: https://vercel.com/docs
- **Supabase文档**: https://supabase.com/docs
- **Next.js文档**: https://nextjs.org/docs

## 📄 许可证

本项目为免费开源项目。

---

**祝部署顺利！🎉**

