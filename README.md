# 天命 AI · 智能占卜与命理预测

基于 Next.js + AI 的玄学占卜应用，融合传统命理智慧与现代大模型，提供六爻、塔罗、解梦、奇门遁甲、八字命书、关系合盘等多种 AI 解读服务。

![License](https://img.shields.io/badge/license-MIT-blue.svg)

## ✨ 功能特性

### 占卜解读
- **六爻问卜** - 首页摇卦 + AI 深度解读
- **塔罗牌** - 三牌阵过去/现在/未来
- **解梦** - AI 结合《周公解梦》与心理学解析
- **奇门遁甲** - 转盘/飞盘，多维度起局分析
- **今日灵签** - 每日一签，随机签文

### 命理分析
- **八字命书** - 生辰输入，AI 生成感情/事业/财运解读
- **流年运势** - 今日/本月/流年/大运
- **人生 K 线** - 运势曲线可视化
- **关系合盘** - 激情、虐恋、正缘、搞钱合伙人、家族能量场

### 其他
- **面相分析** - 上传照片，AI 解读
- **手相分析** - 掌纹解读
- **玄友圈** - 社区分享（待完善）
- **会员体系** - 套餐展示（支付待接入）

### 管理后台
- 用户/订单/产品/帖子/灵值/操作日志管理
- 系统设置（AI 模型等）

## 🚀 快速开始

### 环境要求
- Node.js 18+
- pnpm / npm / yarn

### 1. 克隆项目
```bash
git clone https://github.com/your-username/suanming.git
cd suanming
```

### 2. 安装依赖
```bash
npm install
```

### 3. 配置环境变量
```bash
cp .env.example .env.local
```

编辑 `.env.local`，至少配置：
- **OPENAI_API_KEY** 或 **DEEPSEEK_API_KEY**（AI 解读必需）
- **ADMIN_PASSWORD**、**ADMIN_SESSION_TOKEN**（管理后台，务必修改默认值）
- **Supabase**（管理后台功能需要）：创建 [Supabase](https://supabase.com) 项目，填写 URL 和 Key

### 4. 初始化数据库（可选）
若使用管理后台，需在 Supabase SQL Editor 中执行：
1. `lib/supabase/schema.sql` - 基础表
2. `lib/supabase/extended-schema.sql` - 扩展表

### 5. 启动开发服务
```bash
npm run dev
```

访问 http://localhost:3000

### 局域网访问
```bash
npm run dev:lan
```
默认端口 8800，可通过 `http://<本机IP>:8800` 在局域网内访问。

## 📁 项目结构

```
├── app/                    # Next.js App Router
│   ├── page.tsx           # 首页（六爻）
│   ├── dream/             # 解梦
│   ├── tarot/             # 塔罗
│   ├── qimen/             # 奇门遁甲
│   ├── relations/         # 关系合盘
│   ├── life-book/         # 八字命书
│   ├── life-kline/        # 人生 K 线
│   ├── face/              # 面相
│   ├── palm/              # 手相
│   ├── fortune/           # 今日灵签
│   ├── admin/             # 管理后台
│   └── api/               # API 路由
├── components/
├── hooks/
├── lib/
│   ├── ai/                # AI 调用与 Prompt
│   ├── fortune/           # 六爻起卦逻辑
│   └── supabase/          # 数据库 Schema
└── public/
```

## 🔧 技术栈

- **框架** - Next.js 16 (App Router)
- **UI** - React 19, Tailwind CSS, Radix UI, Framer Motion
- **AI** - OpenAI / DeepSeek / Anthropic 兼容 API（支持 Aiberm 等聚合）
- **数据库** - Supabase (PostgreSQL)

## 📄 开源协议

[MIT License](LICENSE)

## ⚠️ 安全说明

部署前请务必：
1. 修改 `ADMIN_PASSWORD` 和 `ADMIN_SESSION_TOKEN`
2. 勿将 `.env.local` 提交到版本库
3. 详见 [SECURITY.md](SECURITY.md)
