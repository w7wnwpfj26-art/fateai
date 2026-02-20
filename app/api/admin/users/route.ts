import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase/client"
import type { User } from "@/lib/supabase/types"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "50")
    const search = searchParams.get("search") || ""

    const start = (page - 1) * limit
    const end = start + limit - 1

    let query = supabaseAdmin
      .from("users")
      .select("*", { count: "exact" })
      .order("created_at", { ascending: false })
      .range(start, end)

    if (search) {
      query = query.or(`name.ilike.%${search}%,email.ilike.%${search}%`)
    }

    const { data, error, count } = await query

    if (error) throw error

    return NextResponse.json({
      users: data as User[],
      total: count || 0,
      page,
      limit,
    })
  } catch (error) {
    console.error("获取用户列表失败:", error)
    return NextResponse.json(
      { error: "获取用户列表失败" },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { action, id, ...userData } = body

    if (action === "update" && id) {
      const { data, error } = await supabaseAdmin
        .from("users")
        .update(userData)
        .eq("id", id)
        .select()
        .single()

      if (error) throw error
      return NextResponse.json({ user: data })
    }

    if (action === "create") {
      const { data, error } = await supabaseAdmin
        .from("users")
        .insert(userData)
        .select()
        .single()

      if (error) throw error
      return NextResponse.json({ user: data })
    }

    return NextResponse.json({ error: "无效的操作" }, { status: 400 })
  } catch (error) {
    console.error("用户操作失败:", error)
    return NextResponse.json({ error: "用户操作失败" }, { status: 500 })
  }
}
