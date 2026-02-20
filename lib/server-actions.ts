/**
 * React Server Components 数据获取工具
 * 充分利用 Next.js 15+ 的 RSC 特性
 */

import { supabaseAdmin } from "./supabase/client"
import { cache } from "react"
import { unstable_cache } from "next/cache"

// ============ 缓存配置 ============

export const CACHE_TAGS = {
  users: "users",
  orders: "orders",
  products: "products",
  posts: "posts",
  settings: "settings",
} as const

// ============ Server Actions ============

/**
 * 获取用户列表 (带缓存)
 */
export const getUsers = cache(async (page = 1, limit = 50) => {
  const start = (page - 1) * limit
  const { data, error, count } = await supabaseAdmin
    .from("users")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(start, start + limit - 1)

  if (error) throw error

  return {
    users: data,
    total: count || 0,
    page,
    limit,
  }
})

/**
 * 获取单个用户详情 (带长期缓存)
 */
export const getUserById = unstable_cache(
  async (userId: string) => {
    const { data, error } = await supabaseAdmin
      .from("users")
      .select(`
        *,
        orders(id, amount, status, created_at),
        coins_logs(id, change, reason, created_at),
        posts(id, title, status, created_at)
      `)
      .eq("id", userId)
      .single()

    if (error) throw error
    return data
  },
  ["user-detail"],
  {
    tags: [CACHE_TAGS.users],
    revalidate: 60, // 60秒后重新验证
  }
)

/**
 * 获取产品列表 (带缓存)
 */
export const getProducts = unstable_cache(
  async (active?: boolean) => {
    let query = supabaseAdmin
      .from("products")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false })

    if (active !== undefined) {
      query = query.eq("is_active", active)
    }

    const { data, error } = await query

    if (error) throw error
    return data
  },
  ["products"],
  {
    tags: [CACHE_TAGS.products],
    revalidate: 300, // 5分钟
  }
)

/**
 * 获取系统设置 (带缓存)
 */
export const getSettings = unstable_cache(
  async () => {
    const { data, error } = await supabaseAdmin
      .from("system_settings")
      .select("*")

    if (error) throw error

    // 转换为 key-value 对象
    const settings = data?.reduce(
      (acc, item) => {
        acc[item.key] = item.value
        return acc
      },
      {} as Record<string, any>
    )

    return settings
  },
  ["settings"],
  {
    tags: [CACHE_TAGS.settings],
    revalidate: 3600, // 1小时
  }
)

/**
 * 获取统计数据 (实时)
 */
export async function getStats() {
  const [usersCount, ordersCount, postsCount, revenue] = await Promise.all([
    supabaseAdmin
      .from("users")
      .select("id", { count: "exact", head: true })
      .then(({ count }) => count || 0),

    supabaseAdmin
      .from("orders")
      .select("id", { count: "exact", head: true })
      .then(({ count }) => count || 0),

    supabaseAdmin
      .from("posts")
      .select("id", { count: "exact", head: true })
      .eq("status", "已发布")
      .then(({ count }) => count || 0),

    supabaseAdmin
      .from("orders")
      .select("amount")
      .eq("status", "已完成")
      .then(({ data }) =>
        data?.reduce((sum, order) => sum + Number(order.amount), 0) || 0
      ),
  ])

  return {
    users: usersCount,
    orders: ordersCount,
    posts: postsCount,
    revenue,
  }
}

// ============ 缓存失效工具 ============

import { revalidateTag, revalidatePath } from "next/cache"

/**
 * 失效特定标签的缓存
 */
export function invalidateCache(tag: keyof typeof CACHE_TAGS) {
  revalidateTag(CACHE_TAGS[tag])
}

/**
 * 失效特定路径的缓存
 */
export function invalidatePath(path: string, type?: "layout" | "page") {
  revalidatePath(path, type)
}

// ============ 预加载工具 ============

/**
 * 预加载用户数据
 */
export function preloadUser(userId: string) {
  void getUserById(userId)
}

/**
 * 预加载产品数据
 */
export function preloadProducts() {
  void getProducts(true)
}
