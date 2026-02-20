"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Users, Receipt, Coins, Zap, TrendingUp, Loader2 } from "lucide-react"
import type { DashboardStats } from "@/lib/supabase/types"

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch("/api/admin/stats")
        if (!res.ok) throw new Error("获取统计数据失败")
        const data = await res.json()
        setStats(data.stats)
      } catch (err) {
        setError(err instanceof Error ? err.message : "加载失败")
      } finally {
        setLoading(false)
      }
    }

    fetchStats()
  }, [])

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (error || !stats) {
    return (
      <div className="flex h-96 items-center justify-center">
        <p className="text-destructive">{error || "加载失败"}</p>
      </div>
    )
  }

  const statsCards = [
    {
      label: "总用户",
      value: stats.totalUsers.toLocaleString(),
      icon: Users,
      trend: stats.userGrowth,
    },
    {
      label: "订单数",
      value: stats.totalOrders.toLocaleString(),
      icon: Receipt,
      trend: stats.orderGrowth,
    },
    {
      label: "营收",
      value: `¥${stats.totalRevenue.toLocaleString()}`,
      icon: Coins,
      trend: stats.revenueGrowth,
    },
    {
      label: "AI调用",
      value: stats.totalAICalls.toLocaleString(),
      icon: Zap,
      trend: stats.aiCallGrowth,
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">仪表盘</h1>
          <p className="text-sm text-muted-foreground">运营数据总览</p>
        </div>
        <Badge variant="outline" className="text-xs">
          实时
        </Badge>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statsCards.map((stat) => {
          const Icon = stat.icon
          const isPositive = stat.trend.startsWith("+")
          return (
            <Card key={stat.label}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">
                  {stat.label}
                </CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p
                  className={`mt-1 text-xs ${
                    isPositive ? "text-emerald-600" : "text-red-600"
                  }`}
                >
                  {stat.trend}
                </p>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-sm font-medium">
            <TrendingUp className="h-4 w-4 text-primary" />
            系统概览
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">总用户数</span>
              <span className="font-medium">{stats.totalUsers}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">完成订单</span>
              <span className="font-medium">{stats.totalOrders}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">累计营收</span>
              <span className="font-medium">
                ¥{stats.totalRevenue.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">AI调用次数</span>
              <span className="font-medium">
                {stats.totalAICalls.toLocaleString()}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
