"use client"

/**
 * React Query Provider
 * 全局数据缓存和状态管理
 */

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { ReactQueryDevtools } from "@tanstack/react-query-devtools"
import { useState, type ReactNode } from "react"

export function QueryProvider({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            // 数据缓存时间 5 分钟
            staleTime: 5 * 60 * 1000,
            // 后台重新获取间隔
            refetchInterval: false,
            // 窗口聚焦时重新获取
            refetchOnWindowFocus: false,
            // 重试策略
            retry: 1,
          },
          mutations: {
            // 失败重试
            retry: 1,
          },
        },
      })
  )

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {process.env.NODE_ENV === "development" && (
        <ReactQueryDevtools initialIsOpen={false} position="bottom" />
      )}
    </QueryClientProvider>
  )
}
