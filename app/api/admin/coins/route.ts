import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase/client"
import type { CoinLog } from "@/lib/supabase/types"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "50")

    const start = (page - 1) * limit
    const end = start + limit - 1

    // 获取灵值流水
    const { data, error, count } = await supabaseAdmin
      .from("coins_logs")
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

    if (error) throw error

    const logs = data?.map((log: any) => ({
      ...log,
      user_name: log.users?.name,
      users: undefined,
    })) as CoinLog[]

    // 获取灵值统计
    const { data: statsData } = await supabaseAdmin.rpc("get_coins_stats", {})

    const stats = statsData?.[0] || {
      total_issued: 0,
      total_consumed: 0,
      current_balance: 0,
    }

    return NextResponse.json({
      logs,
      stats: {
        totalIssued: stats.total_issued || 0,
        totalConsumed: Math.abs(stats.total_consumed || 0),
        currentBalance: stats.current_balance || 0,
      },
      total: count || 0,
      page,
      limit,
    })
  } catch (error) {
    console.error("获取灵值数据失败:", error)
    return NextResponse.json(
      { error: "获取灵值数据失败" },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { user_id, change, reason } = body

    if (!user_id || !change || !reason) {
      return NextResponse.json(
        { error: "缺少必要参数" },
        { status: 400 }
      )
    }

    // 插入灵值流水
    const { data: logData, error: logError } = await supabaseAdmin
      .from("coins_logs")
      .insert({ user_id, change, reason })
      .select()
      .single()

    if (logError) throw logError

    // 更新用户灵值余额
    const { error: updateError } = await supabaseAdmin.rpc(
      "update_user_coins",
      {
        user_id,
        amount: change,
      }
    )

    if (updateError) throw updateError

    return NextResponse.json({ log: logData })
  } catch (error) {
    console.error("灵值操作失败:", error)
    return NextResponse.json({ error: "灵值操作失败" }, { status: 500 })
  }
}
