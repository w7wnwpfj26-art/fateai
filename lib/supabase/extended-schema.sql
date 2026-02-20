-- 管理后台扩展数据库表结构
-- 支持用户详情、操作日志、产品管理等功能

-- 用户扩展信息表
CREATE TABLE IF NOT EXISTS user_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    phone VARCHAR(20),
    avatar_url VARCHAR(500),
    bio TEXT,
    birthday DATE,
    gender VARCHAR(10) CHECK (gender IN ('男', '女', '其他')),
    location VARCHAR(100),
    occupation VARCHAR(100),
    interests TEXT[], -- 用户兴趣标签数组
    vip_expires_at TIMESTAMP WITH TIME ZONE, -- VIP到期时间
    last_login_at TIMESTAMP WITH TIME ZONE,
    login_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id)
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_user_profiles_user_id ON user_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_profiles_vip_expires_at ON user_profiles(vip_expires_at);

-- 操作日志表
CREATE TABLE IF NOT EXISTS admin_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    admin_id VARCHAR(100) NOT NULL, -- 管理员标识
    action VARCHAR(100) NOT NULL, -- 操作类型：update_user, refund_order, etc.
    resource_type VARCHAR(50), -- 资源类型：user, order, post, etc.
    resource_id UUID, -- 资源ID
    old_values JSONB, -- 修改前的值
    new_values JSONB, -- 修改后的值
    description TEXT, -- 操作描述
    ip_address INET,
    user_agent TEXT,
    status VARCHAR(20) DEFAULT 'success' CHECK (status IN ('success', 'failed')),
    error_message TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_admin_logs_admin_id ON admin_logs(admin_id);
CREATE INDEX IF NOT EXISTS idx_admin_logs_action ON admin_logs(action);
CREATE INDEX IF NOT EXISTS idx_admin_logs_resource_type ON admin_logs(resource_type);
CREATE INDEX IF NOT EXISTS idx_admin_logs_created_at ON admin_logs(created_at DESC);

-- 产品套餐表
CREATE TABLE IF NOT EXISTS products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(200) NOT NULL UNIQUE,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    original_price DECIMAL(10,2), -- 原价（用于折扣显示）
    coins INTEGER NOT NULL, -- 赠送灵值
    duration_days INTEGER, -- 有效天数，NULL表示永久
    features JSONB, -- 功能特性列表
    is_active BOOLEAN DEFAULT true,
    is_featured BOOLEAN DEFAULT false, -- 是否推荐
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_products_is_active ON products(is_active);
CREATE INDEX IF NOT EXISTS idx_products_sort_order ON products(sort_order);

-- 优惠券表
CREATE TABLE IF NOT EXISTS coupons (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(200),
    description TEXT,
    discount_type VARCHAR(20) CHECK (discount_type IN ('percentage', 'fixed')) NOT NULL,
    discount_value DECIMAL(10,2) NOT NULL,
    min_amount DECIMAL(10,2), -- 最低使用金额
    max_discount DECIMAL(10,2), -- 最大优惠金额
    max_uses INTEGER, -- 最大使用次数
    used_count INTEGER DEFAULT 0, -- 已使用次数
    max_uses_per_user INTEGER DEFAULT 1, -- 每用户最大使用次数
    expires_at TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 用户优惠券表
CREATE TABLE IF NOT EXISTS user_coupons (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    coupon_id UUID NOT NULL REFERENCES coupons(id) ON DELETE CASCADE,
    order_id UUID REFERENCES orders(id), -- 使用的订单
    status VARCHAR(20) DEFAULT 'unused' CHECK (status IN ('unused', 'used', 'expired')),
    used_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, coupon_id)
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_coupons_is_active ON coupons(is_active);
CREATE INDEX IF NOT EXISTS idx_coupons_expires_at ON coupons(expires_at);
CREATE INDEX IF NOT EXISTS idx_user_coupons_user_id ON user_coupons(user_id);
CREATE INDEX IF NOT EXISTS idx_user_coupons_status ON user_coupons(status);

-- 内容分类表
CREATE TABLE IF NOT EXISTS categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    icon VARCHAR(50), -- 图标名称
    color VARCHAR(20), -- 颜色标识
    sort_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 帖子分类关联表
CREATE TABLE IF NOT EXISTS post_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    category_id UUID NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(post_id, category_id)
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_categories_sort_order ON categories(sort_order);
CREATE INDEX IF NOT EXISTS idx_post_categories_post_id ON post_categories(post_id);
CREATE INDEX IF NOT EXISTS idx_post_categories_category_id ON post_categories(category_id);

-- 评论表
CREATE TABLE IF NOT EXISTS comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    parent_id UUID REFERENCES comments(id), -- 回复评论
    content TEXT NOT NULL,
    status VARCHAR(20) DEFAULT '已发布' CHECK (status IN ('已发布', '待审', '已隐藏')),
    like_count INTEGER DEFAULT 0,
    is_pinned BOOLEAN DEFAULT false, -- 是否置顶
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_comments_post_id ON comments(post_id);
CREATE INDEX IF NOT EXISTS idx_comments_user_id ON comments(user_id);
CREATE INDEX IF NOT EXISTS idx_comments_parent_id ON comments(parent_id);
CREATE INDEX IF NOT EXISTS idx_comments_status ON comments(status);
CREATE INDEX IF NOT EXISTS idx_comments_created_at ON comments(created_at DESC);

-- 举报表
CREATE TABLE IF NOT EXISTS reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reporter_id UUID REFERENCES users(id), -- 举报人
    reported_type VARCHAR(50) NOT NULL, -- 被举报类型：post, comment, user
    reported_id UUID NOT NULL, -- 被举报内容/用户ID
    reason VARCHAR(200) NOT NULL, -- 举报原因
    description TEXT, -- 详细描述
    status VARCHAR(20) DEFAULT '待处理' CHECK (status IN ('待处理', '处理中', '已处理', '已忽略')),
    admin_id VARCHAR(100), -- 处理的管理员
    admin_note TEXT, -- 处理备注
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_reports_reporter_id ON reports(reporter_id);
CREATE INDEX IF NOT EXISTS idx_reports_reported_type ON reports(reported_type);
CREATE INDEX IF NOT EXISTS idx_reports_status ON reports(status);
CREATE INDEX IF NOT EXISTS idx_reports_created_at ON reports(created_at DESC);

-- 通知表
CREATE TABLE IF NOT EXISTS notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    content TEXT NOT NULL,
    type VARCHAR(50) NOT NULL, -- system, order, community, marketing
    data JSONB, -- 额外数据
    is_read BOOLEAN DEFAULT false,
    read_at TIMESTAMP WITH TIME ZONE,
    expires_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_type ON notifications(type);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON notifications(is_read);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications(created_at DESC);

-- 用户行为记录表（用于用户画像分析）
CREATE TABLE IF NOT EXISTS user_activities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    activity_type VARCHAR(50) NOT NULL, -- login, purchase, ai_call, post_comment, etc.
    activity_data JSONB, -- 活动详细数据
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_user_activities_user_id ON user_activities(user_id);
CREATE INDEX IF NOT EXISTS idx_user_activities_type ON user_activities(activity_type);
CREATE INDEX IF NOT EXISTS idx_user_activities_created_at ON user_activities(created_at DESC);

-- 更新现有users表，添加缺失字段
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS phone VARCHAR(20),
ADD COLUMN IF NOT EXISTS avatar_url VARCHAR(500),
ADD COLUMN IF NOT EXISTS last_login_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS login_count INTEGER DEFAULT 0;

-- 更新现有posts表，添加分类字段
ALTER TABLE posts 
ADD COLUMN IF NOT EXISTS category_id UUID REFERENCES categories(id),
ADD COLUMN IF NOT EXISTS view_count INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS like_count INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS is_pinned BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS is_featured BOOLEAN DEFAULT false;

-- 更新现有orders表，添加更多信息
ALTER TABLE orders 
ADD COLUMN IF NOT EXISTS product_id UUID REFERENCES products(id),
ADD COLUMN IF NOT EXISTS coupon_id UUID REFERENCES coupons(id),
ADD COLUMN IF NOT EXISTS discount_amount DECIMAL(10,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS paid_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS refunded_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS refund_amount DECIMAL(10,2),
ADD COLUMN IF NOT EXISTS admin_note TEXT;

-- 创建新增索引
CREATE INDEX IF NOT EXISTS idx_users_phone ON users(phone);
CREATE INDEX IF NOT EXISTS idx_users_last_login_at ON users(last_login_at DESC);
CREATE INDEX IF NOT EXISTS idx_posts_category_id ON posts(category_id);
CREATE INDEX IF NOT EXISTS idx_posts_is_pinned ON posts(is_pinned);
CREATE INDEX IF NOT EXISTS idx_posts_view_count ON posts(view_count DESC);
CREATE INDEX IF NOT EXISTS idx_orders_product_id ON orders(product_id);
CREATE INDEX IF NOT EXISTS idx_orders_coupon_id ON orders(coupon_id);
CREATE INDEX IF NOT EXISTS idx_orders_paid_at ON orders(paid_at DESC);

-- 插入默认分类
INSERT INTO categories (name, description, icon, color, sort_order) VALUES
  ('八字命理', '八字排盘、命理分析', 'calendar', '#FF6B6B', 1),
  ('六爻占卜', '六爻起卦、卦象解读', 'hexagram', '#4ECDC4', 2),
  ('塔罗牌', '塔罗占卜、牌意解析', 'cards', '#45B7D1', 3),
  ('解梦', '梦境解析、寓意说明', 'moon', '#96CEB4', 4),
  ('面相手相', '面相手相分析', 'eye', '#FFEAA7', 5),
  ('风水命理', '风水布局、命理咨询', 'home', '#DDA0DD', 6),
  ('情感姻缘', '姻缘测算、情感分析', 'heart', '#FFB6C1', 7),
  ('事业财运', '事业运势、财运预测', 'briefcase', '#F4A460', 8)
ON CONFLICT (name) DO NOTHING;

-- 插入默认产品套餐
INSERT INTO products (name, description, price, original_price, coins, duration_days, features, is_featured, sort_order) VALUES
  ('体验会员', '体验AI算命服务，包含基础功能', 9.9, 19.9, 500, 7, '{"ai_calls": 10, "reports": 3, "priority_support": false}', false, 1),
  ('月度会员', '30天完整AI算命服务', 49.9, 69.9, 3000, 30, '{"ai_calls": 50, "reports": 10, "priority_support": true, "advanced_features": true}', false, 2),
  ('季度会员', '90天AI算命服务，更划算', 129.9, 199.9, 10000, 90, '{"ai_calls": 150, "reports": 30, "priority_support": true, "advanced_features": true, "exclusive_content": true}', false, 3),
  ('年度MAX', '全年MAX服务，最优惠选择', 249.9, 399.9, 50000, 365, '{"ai_calls": 1000, "reports": 100, "priority_support": true, "advanced_features": true, "exclusive_content": true, "personal_consultant": true}', true, 4),
  ('终身VIP', '终身AI算命服务，一次购买终身使用', 999.9, 1999.9, 999999, null, '{"ai_calls": "unlimited", "reports": "unlimited", "priority_support": true, "advanced_features": true, "exclusive_content": true, "personal_consultant": true, "lifetime_access": true}', true, 5)
ON CONFLICT (name) DO NOTHING;