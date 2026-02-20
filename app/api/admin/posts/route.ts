import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase/client"
import type { Post } from "@/lib/supabase/types"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "50")
    const status = searchParams.get("status") || "待审"

    const start = (page - 1) * limit
    const end = start + limit - 1

    const { data, error, count } = await supabaseAdmin
      .from("posts")
      .select(
        `
        *,
        users (
          name
        )
      `,
        { count: "exact" }
      )
      .eq("status", status)
      .order("created_at", { ascending: false })
      .range(start, end)

    if (error) throw error

    const posts = data?.map((post: any) => ({
      ...post,
      author_name: post.users?.name,
      users: undefined,
    })) as Post[]

    return NextResponse.json({
      posts,
      total: count || 0,
      page,
      limit,
    })
  } catch (error) {
    console.error("获取帖子列表失败:", error)
    return NextResponse.json(
      { error: "获取帖子列表失败" },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { id, action } = body

    if (!id || !action) {
      return NextResponse.json(
        { error: "缺少必要参数" },
        { status: 400 }
      )
    }

    const status = action === "approve" ? "已发布" : "已驳回"

    const { data, error } = await supabaseAdmin
      .from("posts")
      .update({ status })
      .eq("id", id)
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({ post: data })
  } catch (error) {
    console.error("审核帖子失败:", error)
    return NextResponse.json({ error: "审核帖子失败" }, { status: 500 })
  }
}
