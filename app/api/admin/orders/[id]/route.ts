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

    // 获取订单详情
    const { data: order, error: orderError } = await supabaseAdmin
      .from("orders")
      .select(`
        *,
        user:users(id, name, email, level),
        product:products(id, name, description),
        coupon:coupons(id, code, discount_type, discount_value)
      `)
      .eq("id", id)
      .single()

    if (orderError || !order) {
      return NextResponse.json({ error: "订单不存在" }, { status: 404 })
    }

    // 获取用户的其他订单（用于显示用户历史）
    const { data: userOrders, error: userOrdersError } = await supabaseAdmin
      .from("orders")
      .select("id, plan, amount, status, created_at")
      .eq("user_id", order.user_id)
      .neq("id", id)
      .order("created_at", { ascending: false })
      .limit(5)

    return NextResponse.json({
      order,
      userOrders: userOrders || [],
    })
  } catch (error) {
    console.error("获取订单详情失败:", error)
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

    // 验证必要的字段
    if (!body) {
      return NextResponse.json({ error: "请求数据为空" }, { status: 400 })
    }

    // 获取当前订单信息
    const { data: currentOrder, error: fetchError } = await supabaseAdmin
      .from("orders")
      .select("*")
      .eq("id", id)
      .single()

    if (fetchError || !currentOrder) {
      return NextResponse.json({ error: "订单不存在" }, { status: 404 })
    }

    const allowedUpdates = ["status", "admin_note"]
    const updates: any = {}

    for (const [key, value] of Object.entries(body)) {
      if (allowedUpdates.includes(key)) {
        updates[key] = value
      }
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: "没有有效的更新字段" }, { status: 400 })
    }

    // 如果是退款操作，需要特殊处理
    if (body.action === "refund" && body.refundAmount) {
      const refundAmount = parseFloat(body.refundAmount)
      
      if (refundAmount <= 0 || refundAmount > Number(currentOrder.amount)) {
        return NextResponse.json({ error: "退款金额无效" }, { status: 400 })
      }

      // 添加退款相关字段
      updates.status = "已退款"
      updates.refund_amount = refundAmount
      updates.refunded_at = new Date().toISOString()
      updates.admin_note = body.admin_note || ""

      // 如果是部分退款，更新状态为部分退款
      if (refundAmount < Number(currentOrder.amount)) {
        updates.status = "部分退款"
      }

      // 扣减用户灵值（如果订单已赠送灵值）
      if (currentOrder.status === "已完成") {
        // 获取产品信息
        let coinsToDeduct = 0
        if (currentOrder.product_id) {
          const { data: product } = await supabaseAdmin
            .from("products")
            .select("coins")
            .eq("id", currentOrder.product_id)
            .single()
          
          if (product) {
            coinsToDeduct = product.coins
          }
        } else {
          // 根据套餐名称推断灵值
          const planCoins: Record<string, number> = {
            "体验会员": 500,
            "月度会员": 3000,
            "季度会员": 10000,
            "年度MAX": 50000,
          }
          coinsToDeduct = planCoins[currentOrder.plan] || 0
        }

        if (coinsToDeduct > 0) {
          // 检查用户当前灵值余额
          const { data: user } = await supabaseAdmin
            .from("users")
            .select("coins")
            .eq("id", currentOrder.user_id)
            .single()

          if (user && user.coins >= coinsToDeduct) {
            // 扣减用户灵值
            await supabaseAdmin
              .from("users")
              .update({ coins: user.coins - coinsToDeduct })
              .eq("id", currentOrder.user_id)

            // 记录灵值变动
            await supabaseAdmin
              .from("coins_logs")
              .insert({
                user_id: currentOrder.user_id,
                change: -coinsToDeduct,
                reason: `订单退款: ${currentOrder.plan}`,
              })
          }
        }
      }
    }

    // 执行订单更新
    const { error: updateError } = await supabaseAdmin
      .from("orders")
      .update(updates)
      .eq("id", id)

    if (updateError) {
      console.error("更新订单失败:", updateError)
      return NextResponse.json({ error: "更新订单失败" }, { status: 500 })
    }

    // 记录操作日志
    await supabaseAdmin.from("admin_logs").insert({
      admin_id: "admin",
      action: body.action === "refund" ? "refund_order" : "update_order",
      resource_type: "order",
      resource_id: id,
      old_values: currentOrder,
      new_values: updates,
      description: body.action === "refund" 
        ? `退款订单: ¥${updates.refund_amount}` 
        : `更新订单: ${Object.keys(updates).join(", ")}`,
      ip_address: request.headers.get("x-forwarded-for") || "unknown",
      user_agent: request.headers.get("user-agent") || "unknown",
    })

    return NextResponse.json({
      message: body.action === "refund" ? "退款处理成功" : "订单更新成功",
      order: { ...currentOrder, ...updates },
    })
  } catch (error) {
    console.error("更新订单失败:", error)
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

    // 获取订单信息
    const { data: order, error: fetchError } = await supabaseAdmin
      .from("orders")
      .select("*")
      .eq("id", id)
      .single()

    if (fetchError || !order) {
      return NextResponse.json({ error: "订单不存在" }, { status: 404 })
    }

    // 只有特定状态的订单才能删除
    if (order.status === "已完成") {
      return NextResponse.json({ error: "已完成的订单不能删除，只能退款" }, { status: 400 })
    }

    // 删除订单
    const { error: deleteError } = await supabaseAdmin
      .from("orders")
      .delete()
      .eq("id", id)

    if (deleteError) {
      console.error("删除订单失败:", deleteError)
      return NextResponse.json({ error: "删除订单失败" }, { status: 500 })
    }

    // 记录操作日志
    await supabaseAdmin.from("admin_logs").insert({
      admin_id: "admin",
      action: "delete_order",
      resource_type: "order",
      resource_id: id,
      old_values: order,
      description: `删除订单: ${order.plan} - ¥${order.amount}`,
      ip_address: request.headers.get("x-forwarded-for") || "unknown",
      user_agent: request.headers.get("user-agent") || "unknown",
    })

    return NextResponse.json({
      message: "订单删除成功",
      deleted: true,
    })
  } catch (error) {
    console.error("删除订单失败:", error)
    return NextResponse.json({ error: "服务器错误" }, { status: 500 })
  }
}