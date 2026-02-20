import { NextResponse } from "next/server"
import { headers } from "next/headers"
import { supabaseAdmin } from "@/lib/supabase/client"

export async function GET(request: Request) {
  try {
    const headersList = await headers()
    const adminToken = headersList.get("cookie")?.match(/admin-auth=([^;]+)/)?.[1]
    const expectedToken = process.env.ADMIN_SESSION_TOKEN

    if (!adminToken || adminToken !== expectedToken) {
      return NextResponse.json({ error: "未授权" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "50")
    const active = searchParams.get("active")
    const featured = searchParams.get("featured")

    let query = supabaseAdmin
      .from("products")
      .select("*", { count: "exact" })
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false })
      .range((page - 1) * limit, page * limit - 1)

    if (active !== null) {
      query = query.eq("is_active", active === "true")
    }
    if (featured !== null) {
      query = query.eq("is_featured", featured === "true")
    }

    const { data: products, error, count } = await query

    if (error) {
      console.error("获取产品列表失败:", error)
      return NextResponse.json({ error: "获取产品失败" }, { status: 500 })
    }

    return NextResponse.json({
      products: products || [],
      total: count || 0,
      page,
      limit,
    })
  } catch (error) {
    console.error("获取产品列表失败:", error)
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
    
    if (!body) {
      return NextResponse.json({ error: "请求数据为空" }, { status: 400 })
    }

    const { name, description, price, original_price, coins, duration_days, features, is_featured, sort_order } = body

    // 验证必要字段
    if (!name || !price || !coins) {
      return NextResponse.json({ error: "缺少必要字段" }, { status: 400 })
    }

    // 处理 features 字段
    let processedFeatures = features
    if (typeof features === 'object') {
      processedFeatures = features
    } else if (typeof features === 'string') {
      try {
        processedFeatures = JSON.parse(features)
      } catch {
        processedFeatures = {}
      }
    }

    const { data: product, error } = await supabaseAdmin
      .from("products")
      .insert({
        name,
        description,
        price: parseFloat(price),
        original_price: original_price ? parseFloat(original_price) : null,
        coins: parseInt(coins),
        duration_days: duration_days ? parseInt(duration_days) : null,
        features: processedFeatures,
        is_featured: is_featured || false,
        sort_order: sort_order ? parseInt(sort_order) : 0,
      })
      .select()
      .single()

    if (error) {
      console.error("创建产品失败:", error)
      return NextResponse.json({ error: "创建产品失败" }, { status: 500 })
    }

    // 记录操作日志
    await supabaseAdmin.from("admin_logs").insert({
      admin_id: "admin",
      action: "create_product",
      resource_type: "product",
      resource_id: product.id,
      new_values: product,
      description: `创建产品: ${name}`,
      ip_address: request.headers.get("x-forwarded-for") || "unknown",
      user_agent: request.headers.get("user-agent") || "unknown",
    })

    return NextResponse.json({
      message: "产品创建成功",
      product,
    })
  } catch (error) {
    console.error("创建产品失败:", error)
    return NextResponse.json({ error: "服务器错误" }, { status: 500 })
  }
}