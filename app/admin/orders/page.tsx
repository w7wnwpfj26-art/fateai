"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Loader2, Eye } from "lucide-react"
import type { Order } from "@/lib/supabase/types"

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [statusFilter, setStatusFilter] = useState("")

  const fetchOrders = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: "50",
        ...(statusFilter && { status: statusFilter }),
      })
      const res = await fetch(`/api/admin/orders?${params}`)
      if (!res.ok) throw new Error("获取订单列表失败")
      const data = await res.json()
      setOrders(data.orders)
      setTotal(data.total)
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchOrders()
  }, [page, statusFilter])

  if (loading && orders.length === 0) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>订单管理</CardTitle>
          <div className="flex gap-2">
            <Button
              variant={statusFilter === "" ? "default" : "outline"}
              size="sm"
              onClick={() => setStatusFilter("")}
            >
              全部
            </Button>
            <Button
              variant={statusFilter === "已完成" ? "default" : "outline"}
              size="sm"
              onClick={() => setStatusFilter("已完成")}
            >
              已完成
            </Button>
            <Button
              variant={statusFilter === "待支付" ? "default" : "outline"}
              size="sm"
              onClick={() => setStatusFilter("待支付")}
            >
              待支付
            </Button>
            <Button
              variant={statusFilter === "失败" ? "default" : "outline"}
              size="sm"
              onClick={() => setStatusFilter("失败")}
            >
              失败
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-muted-foreground">
                <th className="py-2">订单号</th>
                <th>用户</th>
                <th>套餐</th>
                <th>金额</th>
                <th>状态</th>
                <th>创建时间</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} className="border-b last:border-0">
                  <td className="py-2 font-mono text-xs">
                    {o.id.slice(0, 8)}...
                  </td>
                  <td>{o.user_name || "未知用户"}</td>
                  <td>{o.plan}</td>
                  <td>¥{Number(o.amount).toFixed(2)}</td>
                  <td>
                    <Badge
                      variant={
                        o.status === "已完成"
                          ? "outline"
                          : o.status === "待支付"
                            ? "secondary"
                            : "destructive"
                      }
                    >
                      {o.status}
                    </Badge>
                  </td>
                  <td className="text-muted-foreground">
                    {new Date(o.created_at).toLocaleString("zh-CN")}
                  </td>
                  <td>
                    <Link href={`/admin/orders/${o.id}`}>
                      <Button variant="ghost" size="sm">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {orders.length === 0 && (
          <div className="py-12 text-center text-muted-foreground">
            暂无订单数据
          </div>
        )}

        {total > 50 && (
          <div className="mt-4 flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              共 {total} 条记录，当前第 {page} 页
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1 || loading}
              >
                上一页
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => p + 1)}
                disabled={page * 50 >= total || loading}
              >
                下一页
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
