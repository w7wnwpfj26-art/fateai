import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase/client"
import type { DashboardStats } from "@/lib/supabase/types"

export async function GET() {
  try {
    // 获取用户统计
    const { count: totalUsers } = await supabaseAdmin
      .from("users")
      .select("*", { count: "exact", head: true })

    // 获取上月用户数（用于计算增长）
    const lastMonth = new Date()
    lastMonth.setMonth(lastMonth.getMonth() - 1)
    const { count: lastMonthUsers } = await supabaseAdmin
      .from("users")
      .select("*", { count: "exact", head: true })
      .lt("created_at", lastMonth.toISOString())

    // 获取订单统计
    const { count: totalOrders } = await supabaseAdmin
      .from("orders")
      .select("*", { count: "exact", head: true })
      .eq("status", "已完成")

    const { count: lastMonthOrders } = await supabaseAdmin
      .from("orders")
      .select("*", { count: "exact", head: true })
      .eq("status", "已完成")
      .lt("created_at", lastMonth.toISOString())

    // 获取营收统计
    const { data: revenueData } = await supabaseAdmin
      .from("orders")
      .select("amount")
      .eq("status", "已完成")

    const totalRevenue =
      revenueData?.reduce((sum, order) => sum + Number(order.amount), 0) || 0

    const { data: lastMonthRevenueData } = await supabaseAdmin
      .from("orders")
      .select("amount")
      .eq("status", "已完成")
      .lt("created_at", lastMonth.toISOString())

    const lastMonthRevenue =
      lastMonthRevenueData?.reduce(
        (sum, order) => sum + Number(order.amount),
        0
      ) || 0

    // 获取 AI 调用统计（从灵值消耗推算）
    const { data: aiCallsData } = await supabaseAdmin
      .from("coins_logs")
      .select("change")
      .lt("change", 0)

    const totalAICalls = aiCallsData?.length || 0

    const { data: lastMonthAICalls } = await supabaseAdmin
      .from("coins_logs")
      .select("change")
      .lt("change", 0)
      .lt("created_at", lastMonth.toISOString())

    const lastMonthAICallsCount = lastMonthAICalls?.length || 0

    // 计算增长率
    const calculateGrowth = (current: number, last: number): string => {
      if (last === 0) return "+100%"
      const growth = ((current - last) / last) * 100
      return growth >= 0 ? `+${growth.toFixed(1)}%` : `${growth.toFixed(1)}%`
    }

    const stats: DashboardStats = {
      totalUsers: totalUsers || 0,
      totalOrders: totalOrders || 0,
      totalRevenue: Math.round(totalRevenue),
      totalAICalls,
      userGrowth: calculateGrowth(totalUsers || 0, lastMonthUsers || 0),
      orderGrowth: calculateGrowth(totalOrders || 0, lastMonthOrders || 0),
      revenueGrowth: calculateGrowth(totalRevenue, lastMonthRevenue),
      aiCallGrowth: calculateGrowth(totalAICalls, lastMonthAICallsCount),
    }

    return NextResponse.json({ stats })
  } catch (error) {
    console.error("获取统计数据失败:", error)
    return NextResponse.json(
      { error: "获取统计数据失败" },
      { status: 500 }
    )
  }
}
