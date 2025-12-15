#!/bin/bash

# 部署准备脚本
# 用于检查部署前的准备工作

echo "🚀 开始检查部署准备..."

# 检查1: 构建测试
echo ""
echo "📦 检查1: 运行构建测试..."
if npm run build > /dev/null 2>&1; then
    echo "✅ 构建成功"
else
    echo "❌ 构建失败，请先修复错误"
    exit 1
fi

# 检查2: 检查必要的文件
echo ""
echo "📁 检查2: 检查必要文件..."
files=(
    "app/page.tsx"
    "app/api/grade/route.ts"
    "app/api/feedback/route.ts"
    "app/components/FeedbackSurvey.tsx"
    "lib/schema.ts"
    "supabase_schema.sql"
    "package.json"
)

missing_files=()
for file in "${files[@]}"; do
    if [ ! -f "$file" ]; then
        missing_files+=("$file")
    fi
done

if [ ${#missing_files[@]} -eq 0 ]; then
    echo "✅ 所有必要文件存在"
else
    echo "❌ 缺少以下文件:"
    for file in "${missing_files[@]}"; do
        echo "   - $file"
    done
    exit 1
fi

# 检查3: 检查环境变量示例
echo ""
echo "🔐 检查3: 环境变量配置..."
if [ -f ".env.example" ]; then
    echo "✅ 找到 .env.example 文件"
else
    echo "⚠️  未找到 .env.example 文件（可选）"
fi

# 检查4: Git状态
echo ""
echo "📝 检查4: Git状态..."
if git rev-parse --git-dir > /dev/null 2>&1; then
    if [ -z "$(git status --porcelain)" ]; then
        echo "✅ Git工作区干净"
    else
        echo "⚠️  Git工作区有未提交的更改"
        echo "   建议先提交所有更改: git add . && git commit -m '准备部署'"
    fi
else
    echo "⚠️  未初始化Git仓库"
    echo "   建议执行: git init && git add . && git commit -m 'Initial commit'"
fi

# 总结
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✅ 部署准备检查完成！"
echo ""
echo "📋 下一步："
echo "1. 确保所有代码已提交到Git"
echo "2. 在GitHub上创建仓库并推送代码"
echo "3. 创建Supabase项目并执行 supabase_schema.sql"
echo "4. 在Vercel上部署应用"
echo ""
echo "📖 详细步骤请查看: DEPLOYMENT_GUIDE.md"
echo "🚀 快速开始请查看: QUICK_START.md"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

