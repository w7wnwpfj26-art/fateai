import { NextResponse } from "next/server"
import { headers } from "next/headers"
import { supabaseAdmin } from "@/lib/supabase/client"

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const headersList = await headers()
    const adminToken = headersList.get("cookie")?.match(/admin-auth=([^;]+)/)?.[1]
    const expectedToken = process.env.ADMIN_SESSION_TOKEN

    if (!adminToken || adminToken !== expectedToken) {
      return NextResponse.json({ error: "未授权" }, { status: 401 })
    }

    const { id } = await context.params

    const { data: product, error } = await supabaseAdmin
      .from("products")
      .select("*")
      .eq("id", id)
      .single()

    if (error || !product) {
      return NextResponse.json({ error: "产品不存在" }, { status: 404 })
    }

    // 获取使用该产品的订单统计
    const { count: orderCount } = await supabaseAdmin
      .from("orders")
      .select("id", { count: "exact", head: true })
      .eq("product_id", id)
      .eq("status", "已完成")

    return NextResponse.json({
      product,
      stats: {
        order_count: orderCount || 0,
        revenue: orderCount ? orderCount * Number(product.price) : 0,
      },
    })
  } catch (error) {
    console.error("获取产品详情失败:", error)
    return NextResponse.json({ error: "服务器错误" }, { status: 500 })
  }
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const headersList = await headers()
    const adminToken = headersList.get("cookie")?.match(/admin-auth=([^;]+)/)?.[1]
    const expectedToken = process.env.ADMIN_SESSION_TOKEN

    if (!adminToken || adminToken !== expectedToken) {
      return NextResponse.json({ error: "未授权" }, { status: 401 })
    }

    const { id } = await context.params
    const body = await request.json()

    if (!body) {
      return NextResponse.json({ error: "请求数据为空" }, { status: 400 })
    }

    // 获取当前产品信息
    const { data: currentProduct, error: fetchError } = await supabaseAdmin
      .from("products")
      .select("*")
      .eq("id", id)
      .single()

    if (fetchError || !currentProduct) {
      return NextResponse.json({ error: "产品不存在" }, { status: 404 })
    }

    // 处理更新数据
    const updates: any = {}
    const allowedFields = [
      "name", "description", "price", "original_price", "coins", 
      "duration_days", "features", "is_active", "is_featured", "sort_order"
    ]

    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        if (field === "price" || field === "original_price") {
          updates[field] = body[field] ? parseFloat(body[field]) : null
        } else if (field === "coins" || field === "duration_days" || field === "sort_order") {
          updates[field] = body[field] !== null ? parseInt(body[field]) : null
        } else if (field === "features") {
          if (typeof body[field] === 'object') {
            updates[field] = body[field]
          } else if (typeof body[field] === 'string') {
            try {
              updates[field] = JSON.parse(body[field])
            } catch {
              updates[field] = {}
            }
          }
        } else {
          updates[field] = body[field]
        }
      }
    }

    updates.updated_at = new Date().toISOString()

    const { data: product, error } = await supabaseAdmin
      .from("products")
      .update(updates)
      .eq("id", id)
      .select()
      .single()

    if (error) {
      console.error("更新产品失败:", error)
      return NextResponse.json({ error: "更新产品失败" }, { status: 500 })
    }

    // 记录操作日志
    await supabaseAdmin.from("admin_logs").insert({
      admin_id: "admin",
      action: "update_product",
      resource_type: "product",
      resource_id: id,
      old_values: currentProduct,
      new_values: updates,
      description: `更新产品: ${updates.name || currentProduct.name}`,
      ip_address: request.headers.get("x-forwarded-for") || "unknown",
      user_agent: request.headers.get("user-agent") || "unknown",
    })

    return NextResponse.json({
      message: "产品更新成功",
      product,
    })
  } catch (error) {
    console.error("更新产品失败:", error)
    return NextResponse.json({ error: "服务器错误" }, { status: 500 })
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const headersList = await headers()
    const adminToken = headersList.get("cookie")?.match(/admin-auth=([^;]+)/)?.[1]
    const expectedToken = process.env.ADMIN_SESSION_TOKEN

    if (!adminToken || adminToken !== expectedToken) {
      return NextResponse.json({ error: "未授权" }, { status: 401 })
    }

    const { id } = await context.params

    // 获取产品信息
    const { data: product, error: fetchError } = await supabaseAdmin
      .from("products")
      .select("*")
      .eq("id", id)
      .single()

    if (fetchError || !product) {
      return NextResponse.json({ error: "产品不存在" }, { status: 404 })
    }

    // 检查是否有已完成的订单
    const { count: orderCount } = await supabaseAdmin
      .from("orders")
      .select("id", { count: "exact", head: true })
      .eq("product_id", id)
      .eq("status", "已完成")

    if (orderCount && orderCount > 0) {
      return NextResponse.json({ 
        error: "该产品已有购买记录，建议先停用而不是删除" 
      }, { status: 400 })
    }

    const { error } = await supabaseAdmin
      .from("products")
      .delete()
      .eq("id", id)

    if (error) {
      console.error("删除产品失败:", error)
      return NextResponse.json({ error: "删除产品失败" }, { status: 500 })
    }

    // 记录操作日志
    await supabaseAdmin.from("admin_logs").insert({
      admin_id: "admin",
      action: "delete_product",
      resource_type: "product",
      resource_id: id,
      old_values: product,
      description: `删除产品: ${product.name}`,
      ip_address: request.headers.get("x-forwarded-for") || "unknown",
      user_agent: request.headers.get("user-agent") || "unknown",
    })

    return NextResponse.json({
      message: "产品删除成功",
    })
  } catch (error) {
    console.error("删除产品失败:", error)
    return NextResponse.json({ error: "服务器错误" }, { status: 500 })
  }
}