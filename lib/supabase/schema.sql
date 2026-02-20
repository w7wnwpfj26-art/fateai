-- 天命 AI 管理后台数据库表结构
-- 创建时间: 2026-02-10

-- 用户表
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  level VARCHAR(20) DEFAULT '普通' CHECK (level IN ('VIP', '普通')),
  coins INTEGER DEFAULT 0,
  status VARCHAR(20) DEFAULT '正常' CHECK (status IN ('正常', '冻结')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 订单表
CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  plan VARCHAR(100) NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  status VARCHAR(20) DEFAULT '待支付' CHECK (status IN ('已完成', '待支付', '失败')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 灵值流水表
CREATE TABLE IF NOT EXISTS coins_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  change INTEGER NOT NULL,
  reason VARCHAR(255) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 社区帖子表
CREATE TABLE IF NOT EXISTS posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  status VARCHAR(20) DEFAULT '待审' CHECK (status IN ('待审', '已发布', '已驳回')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 系统设置表
CREATE TABLE IF NOT EXISTS system_settings (
  key VARCHAR(100) PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引以优化查询性能
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_coins_logs_user_id ON coins_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_coins_logs_created_at ON coins_logs(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_posts_user_id ON posts(user_id);
CREATE INDEX IF NOT EXISTS idx_posts_status ON posts(status);
CREATE INDEX IF NOT EXISTS idx_posts_created_at ON posts(created_at DESC);

-- 插入初始系统设置
INSERT INTO system_settings (key, value) VALUES
  ('ai_providers', '{"providers": ["OpenAI", "DeepSeek", "Claude"]}'),
  ('environment', '{"mode": "development"}'),
  ('admin_enabled', '{"enabled": true}')
ON CONFLICT (key) DO NOTHING;

-- 插入测试数据（仅用于开发环境）
INSERT INTO users (name, email, level, coins, status) VALUES
  ('张三', 'zhangsan@example.com', 'VIP', 3200, '正常'),
  ('李四', 'lisi@example.com', '普通', 120, '正常'),
  ('王五', 'wangwu@example.com', 'VIP', 5600, '冻结'),
  ('赵六', 'zhaoliu@example.com', '普通', 80, '正常'),
  ('钱七', 'qianqi@example.com', 'VIP', 4500, '正常')
ON CONFLICT (email) DO NOTHING;

-- 插入测试订单
INSERT INTO orders (user_id, plan, amount, status, created_at)
SELECT 
  u.id,
  CASE (random() * 3)::int
    WHEN 0 THEN '年MAX'
    WHEN 1 THEN '月度会员'
    ELSE '日会员'
  END,
  CASE (random() * 3)::int
    WHEN 0 THEN 2499.00
    WHEN 1 THEN 49.90
    ELSE 19.90
  END,
  CASE (random() * 3)::int
    WHEN 0 THEN '已完成'
    WHEN 1 THEN '待支付'
    ELSE '失败'
  END,
  NOW() - (random() * INTERVAL '30 days')
FROM users u
LIMIT 10;

-- 插入测试灵值流水
INSERT INTO coins_logs (user_id, change, reason, created_at)
SELECT 
  u.id,
  (random() * 2000 - 500)::int,
  CASE (random() * 4)::int
    WHEN 0 THEN '年MAX充值'
    WHEN 1 THEN '解梦AI'
    WHEN 2 THEN '六爻解读'
    ELSE '月度会员'
  END,
  NOW() - (random() * INTERVAL '30 days')
FROM users u
LIMIT 20;

-- 插入测试帖子
INSERT INTO posts (user_id, title, content, status, created_at)
SELECT 
  u.id,
  CASE (random() * 3)::int
    WHEN 0 THEN '六爻占卜建议增加抛铜钱功能'
    WHEN 1 THEN '关系合盘分析太准了'
    ELSE 'K线图准确度一般'
  END,
  '这是测试内容...',
  CASE (random() * 3)::int
    WHEN 0 THEN '待审'
    WHEN 1 THEN '已发布'
    ELSE '已驳回'
  END,
  NOW() - (random() * INTERVAL '7 days')
FROM users u
LIMIT 15;
