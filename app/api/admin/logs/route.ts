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
    const action = searchParams.get("action")
    const resourceType = searchParams.get("resourceType")
    const adminId = searchParams.get("adminId")
    const startDate = searchParams.get("startDate")
    const endDate = searchParams.get("endDate")

    let query = supabaseAdmin
      .from("admin_logs")
      .select(`
        *,
        user:users(name, email)
      `, { count: "exact" })
      .order("created_at", { ascending: false })
      .range((page - 1) * limit, page * limit - 1)

    // 应用筛选条件
    if (action) {
      query = query.eq("action", action)
    }
    if (resourceType) {
      query = query.eq("resource_type", resourceType)
    }
    if (adminId) {
      query = query.eq("admin_id", adminId)
    }
    if (startDate) {
      query = query.gte("created_at", startDate)
    }
    if (endDate) {
      query = query.lte("created_at", endDate)
    }

    const { data: logs, error, count } = await query

    if (error) {
      console.error("获取操作日志失败:", error)
      return NextResponse.json({ error: "获取日志失败" }, { status: 500 })
    }

    return NextResponse.json({
      logs: logs || [],
      total: count || 0,
      page,
      limit,
    })
  } catch (error) {
    console.error("获取操作日志失败:", error)
    return NextResponse.json({ error: "服务器错误" }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  try {
    const headersList = await headers()
    const adminToken = headersList.get("cookie")?.match(/admin-auth=([^;]+)/)?.[1]
    const expectedToken = process.env.ADMIN_SESSION_TOKEN

    if (!adminToken || adminToken !== expectedToken) {
      return NextResponse.json({ error: "未授权" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const beforeDate = searchParams.get("beforeDate")
    const action = searchParams.get("action")
    const adminId = searchParams.get("adminId")

    let query = supabaseAdmin.from("admin_logs").delete()

    if (beforeDate) {
      query = query.lte("created_at", beforeDate)
    }
    if (action) {
      query = query.eq("action", action)
    }
    if (adminId) {
      query = query.eq("admin_id", adminId)
    }

    const { error } = await query

    if (error) {
      console.error("删除操作日志失败:", error)
      return NextResponse.json({ error: "删除日志失败" }, { status: 500 })
    }

    // 记录删除日志的操作
    await supabaseAdmin.from("admin_logs").insert({
      admin_id: "admin",
      action: "delete_logs",
      resource_type: "admin_logs",
      description: `清理操作日志: ${action || 'all'}, ${beforeDate ? `before ${beforeDate}` : 'all time'}, ${adminId ? `by admin ${adminId}` : 'all admins'}`,
      ip_address: request.headers.get("x-forwarded-for") || "unknown",
      user_agent: request.headers.get("user-agent") || "unknown",
    })

    return NextResponse.json({
      message: "操作日志清理成功",
    })
  } catch (error) {
    console.error("删除操作日志失败:", error)
    return NextResponse.json({ error: "服务器错误" }, { status: 500 })
  }
}