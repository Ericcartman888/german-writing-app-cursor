# 用户反馈查看指南

## 查看方式

### 方式1：通过API直接查询（推荐）

在浏览器中访问以下URL查看反馈：

```
http://localhost:3000/api/feedback/list
```

或者在生产环境中：

```
https://your-domain.com/api/feedback/list
```

**查询参数：**
- `limit`: 每页返回的记录数（默认50）
- `offset`: 分页偏移量（默认0）

**示例：**
```
http://localhost:3000/api/feedback/list?limit=20&offset=0
```

**返回格式：**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "overall_satisfaction": 5,
      "accuracy_satisfaction": 4,
      "feedback_helpfulness": 5,
      "most_helpful_features": ["详细语法错误分析", "逐句精修建议"],
      "desired_features": ["更多考试类型支持", "导出PDF报告"],
      "positive_feedback": "非常好用！",
      "improvement_suggestions": "希望支持更多语言",
      "other_comments": "很棒的产品",
      "user_agent": "Mozilla/5.0...",
      "created_at": "2025-12-15T13:00:00.000Z"
    }
  ],
  "total": 100,
  "limit": 50,
  "offset": 0
}
```

### 方式2：通过Supabase Dashboard查看

1. 登录您的Supabase项目
2. 进入 **Table Editor**
3. 选择 `user_feedback` 表
4. 可以查看、筛选、导出所有反馈数据

### 方式3：使用SQL查询（高级）

在Supabase SQL Editor中执行：

```sql
-- 查看所有反馈
SELECT * FROM user_feedback ORDER BY created_at DESC;

-- 统计平均满意度
SELECT 
  AVG(overall_satisfaction) as avg_overall,
  AVG(accuracy_satisfaction) as avg_accuracy,
  AVG(feedback_helpfulness) as avg_helpfulness
FROM user_feedback;

-- 查看最受欢迎的功能
SELECT 
  jsonb_array_elements_text(most_helpful_features) as feature,
  COUNT(*) as count
FROM user_feedback
GROUP BY feature
ORDER BY count DESC;

-- 查看最希望添加的功能
SELECT 
  jsonb_array_elements_text(desired_features) as feature,
  COUNT(*) as count
FROM user_feedback
GROUP BY feature
ORDER BY count DESC;

-- 查看最近的反馈（最近7天）
SELECT * FROM user_feedback 
WHERE created_at >= NOW() - INTERVAL '7 days'
ORDER BY created_at DESC;
```

## 数据库表结构

表名：`user_feedback`

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | bigint | 主键，自增 |
| overall_satisfaction | integer | 整体满意度 (1-5) |
| accuracy_satisfaction | integer | 评分准确性满意度 (1-5) |
| feedback_helpfulness | integer | 反馈有用性满意度 (1-5) |
| most_helpful_features | jsonb | 最有帮助的功能（数组） |
| desired_features | jsonb | 希望添加的功能（数组） |
| positive_feedback | text | 正面反馈 |
| improvement_suggestions | text | 改进建议 |
| other_comments | text | 其他意见 |
| user_agent | text | 浏览器信息 |
| created_at | timestamp | 创建时间 |

## 创建数据库表

如果表不存在，请在Supabase SQL Editor中执行：

```sql
CREATE TABLE IF NOT EXISTS user_feedback (
  id BIGSERIAL PRIMARY KEY,
  overall_satisfaction INTEGER NOT NULL CHECK (overall_satisfaction >= 1 AND overall_satisfaction <= 5),
  accuracy_satisfaction INTEGER NOT NULL CHECK (accuracy_satisfaction >= 1 AND accuracy_satisfaction <= 5),
  feedback_helpfulness INTEGER NOT NULL CHECK (feedback_helpfulness >= 1 AND feedback_helpfulness <= 5),
  most_helpful_features JSONB DEFAULT '[]'::jsonb,
  desired_features JSONB DEFAULT '[]'::jsonb,
  positive_feedback TEXT,
  improvement_suggestions TEXT,
  other_comments TEXT,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引以便快速查询
CREATE INDEX IF NOT EXISTS idx_user_feedback_created_at ON user_feedback(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_user_feedback_overall_satisfaction ON user_feedback(overall_satisfaction);
```

## 数据分析建议

### 1. 满意度分析
- 计算三个满意度指标的平均值
- 识别满意度低于3分的反馈，重点关注

### 2. 功能需求分析
- 统计 `desired_features` 中各功能的提及次数
- 优先开发提及次数最多的功能

### 3. 文本反馈分析
- 查看 `positive_feedback` 了解用户喜欢的方面
- 查看 `improvement_suggestions` 了解需要改进的地方
- 使用关键词提取工具分析常见问题

## 安全注意事项

⚠️ **重要**：当前 `/api/feedback/list` 端点没有身份验证，任何人都可以访问。

**生产环境建议：**
1. 添加API密钥验证
2. 或使用Supabase Row Level Security (RLS)
3. 或创建管理员登录系统

**临时解决方案：**
可以在API路由中添加简单的密钥验证：

```typescript
// app/api/feedback/list/route.ts
const API_KEY = process.env.FEEDBACK_API_KEY;
const requestKey = request.headers.get('x-api-key');

if (!API_KEY || requestKey !== API_KEY) {
  return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
}
```

然后在环境变量中设置 `FEEDBACK_API_KEY`。

