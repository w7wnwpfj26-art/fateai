import { NextResponse } from "next/server"
import { headers } from "next/headers"
import { supabaseAdmin } from "@/lib/supabase/client"

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params
  try {
    const headersList = await headers()
    const adminToken = headersList.get("cookie")?.match(/admin-auth=([^;]+)/)?.[1]
    const expectedToken = process.env.ADMIN_SESSION_TOKEN

    if (!adminToken || adminToken !== expectedToken) {
      return NextResponse.json({ error: "未授权" }, { status: 401 })
    }

    // 获取用户基本信息
    const { data: user, error: userError } = await supabaseAdmin
      .from("users")
      .select("*")
      .eq("id", id)
      .single()

    if (userError || !user) {
      return NextResponse.json({ error: "用户不存在" }, { status: 404 })
    }

    // 获取用户扩展信息
    const { data: profile, error: profileError } = await supabaseAdmin
      .from("user_profiles")
      .select("*")
      .eq("user_id", id)
      .single()

    // 获取用户订单统计
    const { data: ordersData, error: ordersError } = await supabaseAdmin
      .from("orders")
      .select("id, amount, status, created_at")
      .eq("user_id", id)
      .order("created_at", { ascending: false })
      .limit(10)

    // 获取用户灵值流水
    const { data: coinsData, error: coinsError } = await supabaseAdmin
      .from("coins_logs")
      .select("*")
      .eq("user_id", id)
      .order("created_at", { ascending: false })
      .limit(20)

    // 获取用户发布的帖子
    const { data: postsData, error: postsError } = await supabaseAdmin
      .from("posts")
      .select("*")
      .eq("user_id", id)
      .order("created_at", { ascending: false })
      .limit(10)

    // 获取用户操作记录
    const { data: activitiesData, error: activitiesError } = await supabaseAdmin
      .from("user_activities")
      .select("*")
      .eq("user_id", id)
      .order("created_at", { ascending: false })
      .limit(20)

    // 统计数据
    const orderStats = ordersData?.reduce(
      (acc, order) => ({
        total: acc.total + 1,
        completed: order.status === "已完成" ? acc.completed + 1 : acc.completed,
        spent: acc.spent + (order.status === "已完成" ? Number(order.amount) : 0),
      }),
      { total: 0, completed: 0, spent: 0 }
    ) || { total: 0, completed: 0, spent: 0 }

    const postStats = postsData?.reduce(
      (acc, post) => ({
        total: acc.total + 1,
        published: post.status === "已发布" ? acc.published + 1 : acc.published,
        pending: post.status === "待审" ? acc.pending + 1 : acc.pending,
      }),
      { total: 0, published: 0, pending: 0 }
    ) || { total: 0, published: 0, pending: 0 }

    return NextResponse.json({
      user: {
        ...user,
        profile: profile || null,
      },
      stats: {
        orders: orderStats,
        posts: postStats,
        activities: activitiesData?.length || 0,
      },
      recentOrders: ordersData || [],
      recentCoins: coinsData || [],
      recentPosts: postsData || [],
      recentActivities: activitiesData || [],
    })
  } catch (error) {
    console.error("获取用户详情失败:", error)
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

    // 获取当前用户信息（用于记录变更）
    const { data: currentUser, error: fetchError } = await supabaseAdmin
      .from("users")
      .select("*")
      .eq("id", id)
      .single()

    if (fetchError || !currentUser) {
      return NextResponse.json({ error: "用户不存在" }, { status: 404 })
    }

    let updateUser = false
    let updateProfile = false
    const userUpdates: any = {}
    const profileUpdates: any = {}

    // 分离用户基本信息和扩展信息
    const userFields = ["name", "email", "level", "coins", "status"]
    const profileFields = ["phone", "avatar_url", "bio", "birthday", "gender", "location", "occupation", "interests"]

    for (const [key, value] of Object.entries(body)) {
      if (userFields.includes(key)) {
        if (currentUser[key] !== value) {
          userUpdates[key] = value
          updateUser = true
        }
      } else if (profileFields.includes(key)) {
        if (value !== undefined && value !== null) {
          profileUpdates[key] = value
          updateProfile = true
        }
      }
    }

    // 记录操作日志
    const logEntry = {
      admin_id: "admin", // 实际项目中应该是真实的管理员ID
      action: "update_user",
      resource_type: "user",
      resource_id: id,
      old_values: updateUser ? { ...currentUser } : null,
      new_values: updateUser ? userUpdates : null,
      description: `更新用户信息: ${Object.keys(userUpdates).join(", ")}`,
    }

    // 执行用户信息更新
    if (updateUser) {
      const { error: updateError } = await supabaseAdmin
        .from("users")
        .update(userUpdates)
        .eq("id", id)

      if (updateError) {
        console.error("更新用户信息失败:", updateError)
        return NextResponse.json({ error: "更新用户信息失败" }, { status: 500 })
      }
    }

    // 执行扩展信息更新
    if (updateProfile) {
      const { data: existingProfile } = await supabaseAdmin
        .from("user_profiles")
        .select("id")
        .eq("user_id", id)
        .single()

      if (existingProfile) {
        // 更新现有记录
        const { error: profileUpdateError } = await supabaseAdmin
          .from("user_profiles")
          .update({ ...profileUpdates, updated_at: new Date().toISOString() })
          .eq("user_id", id)

        if (profileUpdateError) {
          console.error("更新用户扩展信息失败:", profileUpdateError)
          return NextResponse.json({ error: "更新用户扩展信息失败" }, { status: 500 })
        }
      } else {
        // 创建新记录
        const { error: profileCreateError } = await supabaseAdmin
          .from("user_profiles")
          .insert({ ...profileUpdates, user_id: id })

        if (profileCreateError) {
          console.error("创建用户扩展信息失败:", profileCreateError)
          return NextResponse.json({ error: "创建用户扩展信息失败" }, { status: 500 })
        }
      }
    }

    // 记录操作日志
    await supabaseAdmin.from("admin_logs").insert({
      ...logEntry,
      ip_address: request.headers.get("x-forwarded-for") || "unknown",
      user_agent: request.headers.get("user-agent") || "unknown",
    })

    return NextResponse.json({
      message: "用户信息更新成功",
      updated: true,
    })
  } catch (error) {
    console.error("更新用户信息失败:", error)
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

    // 获取用户信息（用于记录）
    const { data: user, error: fetchError } = await supabaseAdmin
      .from("users")
      .select("*")
      .eq("id", id)
      .single()

    if (fetchError || !user) {
      return NextResponse.json({ error: "用户不存在" }, { status: 404 })
    }

    // 删除用户（由于设置了 ON DELETE CASCADE，相关数据会自动删除）
    const { error: deleteError } = await supabaseAdmin
      .from("users")
      .delete()
      .eq("id", id)

    if (deleteError) {
      console.error("删除用户失败:", deleteError)
      return NextResponse.json({ error: "删除用户失败" }, { status: 500 })
    }

    // 记录操作日志
    await supabaseAdmin.from("admin_logs").insert({
      admin_id: "admin",
      action: "delete_user",
      resource_type: "user",
      resource_id: id,
      old_values: user,
      description: `删除用户: ${user.name} (${user.email})`,
      ip_address: request.headers.get("x-forwarded-for") || "unknown",
      user_agent: request.headers.get("user-agent") || "unknown",
    })

    return NextResponse.json({
      message: "用户删除成功",
      deleted: true,
    })
  } catch (error) {
    console.error("删除用户失败:", error)
    return NextResponse.json({ error: "服务器错误" }, { status: 500 })
  }
}