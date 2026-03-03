<p align="center">
  <img src="https://img.shields.io/badge/FateAI-v1.0.0-purple?style=for-the-badge" alt="FateAI Version" />
  <img src="https://img.shields.io/badge/License-MIT-blue?style=for-the-badge" alt="License" />
  <img src="https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js" alt="Next.js" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react" alt="React" />
</p>

<h1 align="center">✨ FateAI ✨</h1>

<p align="center">
  <strong>"Where Ancient Wisdom Meets AI"</strong><br/>
  <em>古老智慧，AI 新生</em>
</p>

<p align="center">
  🔮 Tarot · I Ching · Bazi · Qimen · Dream Interpretation
</p>

---

## 🌟 What is FateAI?

FateAI is an open-source AI-powered divination platform that combines ancient Eastern wisdom with modern AI technology. Get personalized readings for Tarot, I Ching (六爻), Bazi (八字), Qimen Dunjia (奇门遁甲), and Dream interpretation.

**FateAI** 是一个开源的 AI 占卜平台，融合东方传统命理智慧与现代 AI 技术，提供塔罗、六爻、八字、奇门遁甲、解梦等多种 AI 解读服务。

## ✨ Features

### 🎴 Divination Services
| Feature | Description |
|---------|-------------|
| **I Ching (六爻)** | Coin toss divination + AI deep interpretation |
| **Tarot Reading** | Three-card spread: Past / Present / Future |
| **Dream Analysis** | AI interpretation with psychological insights |
| **Qimen Dunjia (奇门)** | Multi-dimensional chart analysis |
| **Daily Fortune** | Daily oracle with random fortune slips |

### 📊 Life Analysis
| Feature | Description |
|---------|-------------|
| **Bazi (八字命书)** | Birth chart analysis for love, career, wealth |
| **Yearly Fortune** | Daily / Monthly / Annual destiny trends |
| **Life K-Line** | Visual destiny chart like stock trends |
| **Relationship Synastry** | Compatibility analysis for couples/partners |

### 🔧 Admin Dashboard
- User / Order / Product / Post management
- Coins (灵值) transaction logs
- System settings & AI model configuration
- Operation audit logs

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm / pnpm / yarn

### 1. Clone the repository
```bash
git clone https://github.com/user/fateai.git
cd fateai
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment
```bash
cp .env.example .env.local
```

Edit `.env.local` with your keys:
- `OPENAI_API_KEY` or `DEEPSEEK_API_KEY` (required for AI)
- `ADMIN_PASSWORD` & `ADMIN_SESSION_TOKEN` (change defaults!)
- Supabase credentials (for admin features)

### 4. Initialize database (optional)
Run in Supabase SQL Editor:
1. `lib/supabase/schema.sql` - Base tables
2. `lib/supabase/extended-schema.sql` - Extended tables

### 5. Start development server
```bash
npm run dev
```

Visit http://localhost:3000

## 📁 Project Structure

```
fateai/
├── app/                    # Next.js App Router
│   ├── page.tsx           # Home (I Ching)
│   ├── tarot/             # Tarot Reading
│   ├── dream/             # Dream Analysis
│   ├── qimen/             # Qimen Dunjia
│   ├── life-book/         # Bazi Analysis
│   ├── relations/         # Relationship Synastry
│   ├── admin/             # Admin Dashboard
│   └── api/               # API Routes
├── components/            # React Components
├── hooks/                 # Custom Hooks
├── lib/
│   ├── ai/               # AI Providers & Prompts
│   ├── fortune/          # Divination Logic
│   └── supabase/         # Database Schema
└── public/               # Static Assets
```

## 🛠 Tech Stack

| Category | Technologies |
|----------|-------------|
| **Framework** | Next.js 16 (App Router) |
| **UI** | React 19, Tailwind CSS, Radix UI, Framer Motion |
| **AI** | OpenAI / DeepSeek / Anthropic compatible APIs |
| **Database** | Supabase (PostgreSQL) |
| **Caching** | React Query, Server Components Cache |
| **Validation** | Zod |

## 🔒 Security

Before deploying to production:
1. Change `ADMIN_PASSWORD` and `ADMIN_SESSION_TOKEN`
2. Never commit `.env.local` to version control
3. See [SECURITY.md](SECURITY.md) for details

## 🤝 Contributing

We welcome contributions! Please read [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

## 📄 License

[MIT License](LICENSE) - Free to use, modify, and distribute.

---

<p align="center">
  Made with ❤️ by the FateAI Community<br/>
  <strong>⭐ Star us on GitHub if you find this useful!</strong>
</p>
