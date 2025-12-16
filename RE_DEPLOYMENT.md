# 🔄 重新部署指南

## ✅ 需要重新部署的原因

本次修改包含重要的稳定性改进：
- ✅ Trace ID系统
- ✅ 自动重试机制
- ✅ 超时保护
- ✅ JSON修复增强
- ✅ 前端错误处理改进

这些改进需要部署到生产环境才能生效。

## 🚀 部署步骤

### 方法1: 自动部署（推荐）

如果你的代码已经连接到GitHub，Vercel会自动检测并部署：

1. **提交代码到GitHub**:
   ```bash
   git add .
   git commit -m "稳定性改进：添加Trace ID、重试机制和错误处理"
   git push origin main
   ```

2. **Vercel自动部署**:
   - Vercel会自动检测到新的提交
   - 开始构建和部署
   - 通常2-3分钟完成

3. **验证部署**:
   - 在Vercel Dashboard查看部署状态
   - 等待部署完成（显示"Ready"）
   - 访问你的应用URL测试

### 方法2: 手动触发部署

如果自动部署没有触发：

1. 访问 [Vercel Dashboard](https://vercel.com)
2. 进入你的项目
3. 点击 "Deployments" 标签
4. 点击 "Redeploy" 按钮
5. 选择最新的提交
6. 点击 "Redeploy"

## 📋 部署后验证清单

部署完成后，请验证以下功能：

### 1. 基本功能
- [ ] 应用可以正常访问
- [ ] 可以输入作文并提交批改
- [ ] 批改结果正常显示

### 2. Trace ID功能
- [ ] 批改成功后，结果页面显示Trace ID（右上角灰色小字）
- [ ] Trace ID格式正确（例如：`b1-20251215-135321-abc123`）

### 3. 错误处理
- [ ] 网络错误时显示重试消息
- [ ] 失败后显示错误提示和Trace ID
- [ ] "重新尝试"按钮可以正常工作

### 4. 自动重试（测试方法）
- [ ] 打开浏览器开发者工具 → Network标签
- [ ] 提交批改请求
- [ ] 在请求发送前，切换到"Offline"模式
- [ ] 观察是否显示重试消息
- [ ] 恢复网络后，应该自动重试成功

### 5. 日志验证
- [ ] 在Vercel Dashboard查看函数日志
- [ ] 确认日志中包含Trace ID
- [ ] 确认日志格式正确（`[API_GRADE][trace-id] ...`）

## 🔍 如何查看部署日志

1. 访问 Vercel Dashboard
2. 进入你的项目
3. 点击 "Deployments"
4. 选择最新的部署
5. 点击 "Functions" 标签
6. 查看 `/api/grade` 的日志

## ⚠️ 注意事项

### 环境变量

确保以下环境变量已配置：
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `AI_API_KEY`
- `AI_BASE_URL`（可选）
- `AI_MODEL`（可选，默认glm-4）

### 数据库表

确保Supabase中已创建：
- `essays` 表（批改记录）
- `user_feedback` 表（用户反馈）

如果还没有创建，执行 `supabase_schema.sql`。

## 🐛 如果部署失败

### 检查构建日志

1. 在Vercel Dashboard查看构建日志
2. 查找错误信息
3. 常见问题：
   - 环境变量缺失
   - TypeScript错误
   - 依赖安装失败

### 回滚到之前版本

如果新版本有问题：

1. 在Vercel Dashboard → Deployments
2. 找到之前成功的部署
3. 点击 "..." → "Promote to Production"

## 📊 部署后监控

建议部署后24小时内关注：

1. **错误率**: 在Vercel Analytics中查看
2. **响应时间**: 检查API响应时间
3. **用户反馈**: 查看用户反馈问卷
4. **日志**: 定期查看函数日志，寻找异常

## ✅ 快速部署命令

```bash
# 1. 提交所有更改
git add .
git commit -m "稳定性改进：Trace ID、重试机制、错误处理"

# 2. 推送到GitHub（Vercel会自动部署）
git push origin main

# 3. 等待2-3分钟，访问你的应用URL验证
```

---

**部署完成后，你的应用将具备完整的错误追踪和自动重试能力！** 🎉

