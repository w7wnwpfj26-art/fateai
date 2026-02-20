import { NextResponse } from "next/server"
import { headers } from "next/headers"
import { supabaseAdmin } from "@/lib/supabase/client"

export async function GET() {
  try {
    const headersList = await headers()
    const adminToken = headersList.get("cookie")?.match(/admin-auth=([^;]+)/)?.[1]
    const expectedToken = process.env.ADMIN_SESSION_TOKEN

    if (!adminToken || adminToken !== expectedToken) {
      return NextResponse.json({ error: "未授权" }, { status: 401 })
    }

    const { data: settings, error } = await supabaseAdmin
      .from("system_settings")
      .select("key, value")
      .in("key", [
        "ai_providers", 
        "environment", 
        "admin_enabled",
        "notification_settings",
        "payment_settings",
        "security_settings",
        "ai_model_settings"
      ])

    if (error) {
      console.error("获取系统设置失败:", error)
      return NextResponse.json({ error: "获取设置失败" }, { status: 500 })
    }

    const settingsMap = settings?.reduce((acc, item) => {
      acc[item.key] = item.value
      return acc
    }, {} as Record<string, any>) || {}

    return NextResponse.json({
      settings: {
        ai_providers: settingsMap.ai_providers || { providers: ["OpenAI"], default_model: "gpt-3.5-turbo" },
        environment: settingsMap.environment || { mode: "development", debug: false },
        admin_enabled: settingsMap.admin_enabled || { enabled: true },
        notification_settings: settingsMap.notification_settings || {
          email_enabled: true,
          sms_enabled: false,
          push_enabled: true,
        },
        payment_settings: settingsMap.payment_settings || {
          wechat_enabled: true,
          alipay_enabled: true,
          stripe_enabled: false,
        },
        security_settings: settingsMap.security_settings || {
          session_timeout: 24,
          max_login_attempts: 5,
          ip_whitelist_enabled: false,
        },
        ai_model_settings: settingsMap.ai_model_settings || {
          max_tokens: 2000,
          temperature: 0.7,
          rate_limit: 100,
        },
      },
    })
  } catch (error) {
    console.error("获取系统设置失败:", error)
    return NextResponse.json({ error: "服务器错误" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const headersList = await headers()
    const adminToken = headersList.get("cookie")?.match(/admin-auth=([^;]+)/)?.[1]
    const expectedToken = process.env.ADMIN_SESSION_TOKEN

    if (!adminToken || adminToken !== expectedToken) {
      return NextResponse.json({ error: "未授权" }, { status: 401 })
    }

    const body = await request.json()
    
    if (!body || !body.settings) {
      return NextResponse.json({ error: "请求数据无效" }, { status: 400 })
    }

    const { settings: newSettings } = body

    // 获取当前设置用于记录变更
    const { data: currentSettings } = await supabaseAdmin
      .from("system_settings")
      .select("key, value")
      .in("key", Object.keys(newSettings))

    const currentSettingsMap = currentSettings?.reduce((acc, item) => {
      acc[item.key] = item.value
      return acc
    }, {} as Record<string, any>) || {}

    // 更新设置
    for (const [key, value] of Object.entries(newSettings)) {
      const { error } = await supabaseAdmin
        .from("system_settings")
        .upsert({ 
          key, 
          value,
          updated_at: new Date().toISOString()
        })

      if (error) {
        console.error(`更新设置 ${key} 失败:`, error)
        return NextResponse.json({ error: `更新设置失败: ${key}` }, { status: 500 })
      }
    }

    // 记录操作日志
    for (const [key, newValue] of Object.entries(newSettings)) {
      const oldValue = currentSettingsMap[key]
      
      if (JSON.stringify(oldValue) !== JSON.stringify(newValue)) {
        await supabaseAdmin.from("admin_logs").insert({
          admin_id: "admin",
          action: "update_setting",
          resource_type: "system_setting",
          resource_id: key,
          old_values: oldValue,
          new_values: newValue,
          description: `更新系统设置: ${key}`,
          ip_address: request.headers.get("x-forwarded-for") || "unknown",
          user_agent: request.headers.get("user-agent") || "unknown",
        })
      }
    }

    return NextResponse.json({
      message: "系统设置更新成功",
      settings: newSettings,
    })
  } catch (error) {
    console.error("更新系统设置失败:", error)
    return NextResponse.json({ error: "服务器错误" }, { status: 500 })
  }
}