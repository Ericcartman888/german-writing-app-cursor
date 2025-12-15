-- ============================================
-- Supabase 数据库表结构
-- ============================================
-- 执行此SQL脚本在Supabase SQL Editor中创建所需的表

-- 1. 用户反馈表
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

-- 2. 确保 essays 表存在（如果还没有创建）
-- 注意：如果您的 essays 表已经存在，可以跳过这部分
CREATE TABLE IF NOT EXISTS essays (
  id BIGSERIAL PRIMARY KEY,
  text TEXT NOT NULL,
  topic TEXT NOT NULL,
  level TEXT NOT NULL,
  grading_result JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 为 essays 表创建索引
CREATE INDEX IF NOT EXISTS idx_essays_created_at ON essays(created_at DESC);

-- ============================================
-- 验证查询（可选）
-- ============================================

-- 查看表结构
-- SELECT column_name, data_type, is_nullable 
-- FROM information_schema.columns 
-- WHERE table_name = 'user_feedback';

-- 查看最近的反馈
-- SELECT * FROM user_feedback ORDER BY created_at DESC LIMIT 10;

