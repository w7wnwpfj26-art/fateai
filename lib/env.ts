/**
 * 环境变量类型安全校验
 * 启动时自动验证,避免运行时错误
 */

interface EnvConfig {
  // AI 配置
  OPENAI_API_KEY?: string
  OPENAI_BASE_URL?: string
  DEEPSEEK_API_KEY?: string
  ANTHROPIC_API_KEY?: string

  // 数据库配置
  NEXT_PUBLIC_SUPABASE_URL?: string
  NEXT_PUBLIC_SUPABASE_ANON_KEY?: string
  SUPABASE_SERVICE_ROLE_KEY?: string

  // 管理后台配置
  ADMIN_PASSWORD: string
  ADMIN_SESSION_TOKEN: string

  // 其他配置
  NODE_ENV: "development" | "production" | "test"
  NEXT_PUBLIC_APP_URL?: string
}

/**
 * 校验并获取环境变量
 */
function validateEnv(): EnvConfig {
  const env = process.env

  // 必填项检查
  const required = ["ADMIN_PASSWORD", "ADMIN_SESSION_TOKEN"]
  const missing = required.filter((key) => !env[key])

  if (missing.length > 0) {
    throw new Error(
      `缺少必需的环境变量: ${missing.join(", ")}\n` +
        `请检查 .env.local 文件`
    )
  }

  // AI 配置检查(至少需要一个)
  const hasAiProvider =
    env.OPENAI_API_KEY ||
    env.DEEPSEEK_API_KEY ||
    env.ANTHROPIC_API_KEY

  if (!hasAiProvider) {
    console.warn(
      "⚠️  警告: 未配置任何 AI 提供商密钥,AI 功能将无法使用\n" +
        "   请至少配置以下之一: OPENAI_API_KEY, DEEPSEEK_API_KEY, ANTHROPIC_API_KEY"
    )
  }

  // 数据库配置检查
  const hasSupabase =
    env.NEXT_PUBLIC_SUPABASE_URL &&
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!hasSupabase) {
    console.warn(
      "⚠️  警告: 未配置 Supabase,管理后台功能将无法使用\n" +
        "   请配置: NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY"
    )
  }

  // 安全检查
  if (env.NODE_ENV === "production") {
    if (env.ADMIN_PASSWORD === "admin123") {
      throw new Error(
        "生产环境不能使用默认密码! 请修改 ADMIN_PASSWORD"
      )
    }
    if (env.ADMIN_SESSION_TOKEN === "your-secret-session-token-change-in-production") {
      throw new Error(
        "生产环境不能使用默认 Token! 请修改 ADMIN_SESSION_TOKEN"
      )
    }
  }

  return {
    OPENAI_API_KEY: env.OPENAI_API_KEY,
    OPENAI_BASE_URL: env.OPENAI_BASE_URL,
    DEEPSEEK_API_KEY: env.DEEPSEEK_API_KEY,
    ANTHROPIC_API_KEY: env.ANTHROPIC_API_KEY,
    NEXT_PUBLIC_SUPABASE_URL: env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    SUPABASE_SERVICE_ROLE_KEY: env.SUPABASE_SERVICE_ROLE_KEY,
    ADMIN_PASSWORD: env.ADMIN_PASSWORD!,
    ADMIN_SESSION_TOKEN: env.ADMIN_SESSION_TOKEN!,
    NODE_ENV: (env.NODE_ENV as any) || "development",
    NEXT_PUBLIC_APP_URL: env.NEXT_PUBLIC_APP_URL,
  }
}

// 导出校验后的环境变量
export const envConfig = validateEnv()

// 打印配置状态
if (process.env.NODE_ENV === "development") {
  console.log("✅ 环境变量校验通过")
  console.log("📊 配置状态:")
  console.log(`   - AI提供商: ${envConfig.OPENAI_API_KEY ? "✓" : "✗"} OpenAI ${envConfig.DEEPSEEK_API_KEY ? "✓" : "✗"} DeepSeek ${envConfig.ANTHROPIC_API_KEY ? "✓" : "✗"} Anthropic`)
  console.log(`   - Supabase: ${envConfig.NEXT_PUBLIC_SUPABASE_URL ? "✓" : "✗"}`)
  console.log(`   - 管理后台: ✓`)
}
