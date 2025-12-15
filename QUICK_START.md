# 🚀 快速上线指南（5分钟）

## 步骤1：准备代码（1分钟）

```bash
# 确保代码已提交到Git
git add .
git commit -m "准备上线"
git push
```

## 步骤2：创建Supabase项目（2分钟）

1. 访问 [supabase.com](https://supabase.com)，用GitHub登录
2. 点击 "New Project"
3. 填写项目信息，创建项目
4. 进入 **SQL Editor**，执行 `supabase_schema.sql`
5. 进入 **Settings** → **API**，复制：
   - Project URL
   - anon/public key

## 步骤3：部署到Vercel（2分钟）

1. 访问 [vercel.com](https://vercel.com)，用GitHub登录
2. 点击 "Add New" → "Project"
3. 选择你的GitHub仓库
4. 配置环境变量：
   ```
   NEXT_PUBLIC_SUPABASE_URL=你的Supabase URL
   NEXT_PUBLIC_SUPABASE_ANON_KEY=你的Supabase Key
   AI_API_KEY=你的AI API密钥
   AI_BASE_URL=你的AI服务URL（可选）
   AI_MODEL=glm-4
   ```
5. 点击 "Deploy"

## 完成！

部署完成后，你会得到一个URL，例如：`your-app.vercel.app`

访问这个URL即可使用你的应用！

---

**详细说明请查看 `DEPLOYMENT_GUIDE.md`**

