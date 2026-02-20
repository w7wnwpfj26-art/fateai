# 天命 AI 管理后台 - 配置指南

## 环境变量配置

在项目根目录的 `.env.local` 文件中添加以下配置：

```env
# 管理员认证
ADMIN_PASSWORD=admin123
ADMIN_SESSION_TOKEN=your-random-uuid-token

# Supabase 数据库配置
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

## Supabase 数据库初始化

1. 访问 [Supabase](https://supabase.com) 创建新项目
2. 在项目设置中获取 API 密钥和 URL
3. 在 Supabase SQL Editor 中执行 `lib/supabase/schema.sql` 文件
4. 等待表结构和测试数据创建完成

## 管理后台访问

- **登录页**: http://localhost:3000/admin/login
- **默认密码**: admin123（请尽快修改）
- **后台首页**: http://localhost:3000/admin

## 功能模块

### 1. 仪表盘 (`/admin`)
- 总用户数统计
- 订单数量统计
- 营收统计
- AI 调用次数统计
- 增长率趋势分析

### 2. 用户管理 (`/admin/users`)
- 用户列表查看
- 用户搜索（姓名/邮箱）
- 分页浏览
- 会员等级显示
- 灵值余额查看

### 3. 订单管理 (`/admin/orders`)
- 订单列表查看
- 状态筛选（已完成/待支付/失败）
- 订单金额统计
- 分页浏览

### 4. 灵值管理 (`/admin/coins`)
- 灵值概览（总发行/已消耗/余额池）
- 灵值流水记录
- 充值/消耗记录
- 分页浏览

### 5. 社区内容 (`/admin/posts`)
- 帖子审核（待审/已发布/已驳回）
- 一键通过/驳回
- 内容预览

### 6. 系统设置 (`/admin/settings`)
- AI 供应商配置
- 运行环境信息
- 数据库配置指南

## 安全建议

1. **修改默认密码**: 立即在 `.env.local` 中修改 `ADMIN_PASSWORD`
2. **生成随机 Token**: 使用 UUID 作为 `ADMIN_SESSION_TOKEN`
3. **启用 HTTPS**: 生产环境务必使用 HTTPS
4. **定期备份**: 定期备份 Supabase 数据库

## 技术栈

- Next.js 16.1.6（App Router）
- Supabase（PostgreSQL）
- shadcn/ui + Radix UI
- Tailwind CSS
- TypeScript

## 开发说明

所有管理后台相关代码均已独立：

- 布局组件: `components/admin/*`
- 页面路由: `app/admin/*`
- API 路由: `app/api/admin/*`
- 数据库配置: `lib/supabase/*`
- 路由保护: `middleware.ts`

管理后台与前台用户界面完全隔离，互不影响。
