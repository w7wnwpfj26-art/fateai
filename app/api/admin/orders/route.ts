import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase/client"
import type { Order } from "@/lib/supabase/types"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "50")
    const status = searchParams.get("status") || ""

    const start = (page - 1) * limit
    const end = start + limit - 1

    let query = supabaseAdmin
      .from("orders")
      .select(
        `
        *,
        users (
          name
        )
      `,
        { count: "exact" }
      )
      .order("created_at", { ascending: false })
      .range(start, end)

    if (status) {
      query = query.eq("status", status)
    }

    const { data, error, count } = await query

    if (error) throw error

    const orders = data?.map((order: any) => ({
      ...order,
      user_name: order.users?.name,
      users: undefined,
    })) as Order[]

    return NextResponse.json({
      orders,
      total: count || 0,
      page,
      limit,
    })
  } catch (error) {
    console.error("获取订单列表失败:", error)
    return NextResponse.json(
      { error: "获取订单列表失败" },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { id, status } = body

    if (!id || !status) {
      return NextResponse.json(
        { error: "缺少必要参数" },
        { status: 400 }
      )
    }

    const { data, error } = await supabaseAdmin
      .from("orders")
      .update({ status })
      .eq("id", id)
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({ order: data })
  } catch (error) {
    console.error("更新订单状态失败:", error)
    return NextResponse.json(
      { error: "更新订单状态失败" },
      { status: 500 }
    )
  }
}
