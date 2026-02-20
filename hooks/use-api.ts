"use client"

/**
 * React Query Hooks - 统一 API 调用
 */

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

// ============ Query Keys ============

export const queryKeys = {
  users: {
    all: ["users"] as const,
    list: (params?: any) => ["users", "list", params] as const,
    detail: (id: string) => ["users", "detail", id] as const,
  },
  orders: {
    all: ["orders"] as const,
    list: (params?: any) => ["orders", "list", params] as const,
    detail: (id: string) => ["orders", "detail", id] as const,
  },
  products: {
    all: ["products"] as const,
    list: (params?: any) => ["products", "list", params] as const,
    detail: (id: string) => ["products", "detail", id] as const,
  },
  posts: {
    all: ["posts"] as const,
    list: (params?: any) => ["posts", "list", params] as const,
  },
  stats: ["stats"] as const,
  settings: ["settings"] as const,
}

// ============ Fetcher 函数 ============

async function fetcher<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  })

  if (!res.ok) {
    const error = await res.json().catch(() => ({ error: "请求失败" }))
    throw new Error(error.error || `HTTP ${res.status}`)
  }

  return res.json()
}

// ============ Query Hooks ============

/**
 * 获取用户列表
 */
export function useUsers(page = 1, search = "") {
  return useQuery({
    queryKey: queryKeys.users.list({ page, search }),
    queryFn: () =>
      fetcher(`/api/admin/users?page=${page}&search=${encodeURIComponent(search)}`),
  })
}

/**
 * 获取用户详情
 */
export function useUser(id: string) {
  return useQuery({
    queryKey: queryKeys.users.detail(id),
    queryFn: () => fetcher(`/api/admin/users/${id}`),
    enabled: !!id,
  })
}

/**
 * 获取订单列表
 */
export function useOrders(page = 1, status = "") {
  return useQuery({
    queryKey: queryKeys.orders.list({ page, status }),
    queryFn: () =>
      fetcher(`/api/admin/orders?page=${page}&status=${status}`),
  })
}

/**
 * 获取产品列表
 */
export function useProducts(page = 1) {
  return useQuery({
    queryKey: queryKeys.products.list({ page }),
    queryFn: () => fetcher(`/api/admin/products?page=${page}`),
  })
}

/**
 * 获取统计数据
 */
export function useStats() {
  return useQuery({
    queryKey: queryKeys.stats,
    queryFn: () => fetcher("/api/admin/stats"),
    refetchInterval: 30000, // 每30秒刷新
  })
}

// ============ Mutation Hooks ============

/**
 * 更新用户
 */
export function useUpdateUser() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string
      data: Record<string, any>
    }) => {
      return fetcher(`/api/admin/users/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      })
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.users.all })
      queryClient.invalidateQueries({
        queryKey: queryKeys.users.detail(variables.id),
      })
      toast.success("更新成功")
    },
    onError: (error: Error) => {
      toast.error(error.message || "更新失败")
    },
  })
}

/**
 * 创建产品
 */
export function useCreateProduct() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: Record<string, any>) => {
      return fetcher("/api/admin/products", {
        method: "POST",
        body: JSON.stringify(data),
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.products.all })
      toast.success("创建成功")
    },
    onError: (error: Error) => {
      toast.error(error.message || "创建失败")
    },
  })
}

/**
 * 更新订单状态
 */
export function useUpdateOrderStatus() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      id,
      status,
    }: {
      id: string
      status: string
    }) => {
      return fetcher("/api/admin/orders", {
        method: "POST",
        body: JSON.stringify({ id, status }),
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.all })
      toast.success("状态更新成功")
    },
    onError: (error: Error) => {
      toast.error(error.message || "更新失败")
    },
  })
}

// ============ Optimistic Update ============

/**
 * 点赞帖子 (乐观更新示例)
 */
export function useLikePost() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (postId: string) => {
      return fetcher(`/api/posts/${postId}/like`, { method: "POST" })
    },
    onMutate: async (postId) => {
      // 取消之前的查询
      await queryClient.cancelQueries({ queryKey: queryKeys.posts.all })

      // 保存之前的数据
      const previousPosts = queryClient.getQueryData(queryKeys.posts.all)

      // 乐观更新
      queryClient.setQueryData(queryKeys.posts.all, (old: any) => {
        return old?.map((post: any) =>
          post.id === postId ? { ...post, likes: post.likes + 1 } : post
        )
      })

      return { previousPosts }
    },
    onError: (err, postId, context) => {
      // 回滚
      if (context?.previousPosts) {
        queryClient.setQueryData(queryKeys.posts.all, context.previousPosts)
      }
      toast.error("点赞失败")
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.posts.all })
    },
  })
}
