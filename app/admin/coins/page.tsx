"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Loader2 } from "lucide-react"
import type { CoinLog } from "@/lib/supabase/types"

export default function AdminCoinsPage() {
  const [logs, setLogs] = useState<CoinLog[]>([])
  const [stats, setStats] = useState({
    totalIssued: 0,
    totalConsumed: 0,
    currentBalance: 0,
  })
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)

  const fetchCoins = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: "50",
      })
      const res = await fetch(`/api/admin/coins?${params}`)
      if (!res.ok) throw new Error("获取灵值数据失败")
      const data = await res.json()
      setLogs(data.logs)
      setStats(data.stats)
      setTotal(data.total)
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCoins()
  }, [page])

  if (loading && logs.length === 0) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>灵值概览</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <p className="text-sm text-muted-foreground">总发行</p>
            <p className="text-2xl font-bold">
              {stats.totalIssued.toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">已消耗</p>
            <p className="text-2xl font-bold">
              {stats.totalConsumed.toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">当前余额池</p>
            <p className="text-2xl font-bold">
              {stats.currentBalance.toLocaleString()}
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>灵值流水</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-muted-foreground">
                  <th className="py-2">记录号</th>
                  <th>用户</th>
                  <th>变动</th>
                  <th>原因</th>
                  <th>时间</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((l) => (
                  <tr key={l.id} className="border-b last:border-0">
                    <td className="py-2 font-mono text-xs">
                      {l.id.slice(0, 8)}...
                    </td>
                    <td>{l.user_name || "未知用户"}</td>
                    <td>
                      <Badge
                        variant={l.change > 0 ? "outline" : "secondary"}
                      >
                        {l.change > 0 ? "+" : ""}
                        {l.change}
                      </Badge>
                    </td>
                    <td>{l.reason}</td>
                    <td className="text-muted-foreground">
                      {new Date(l.created_at).toLocaleString("zh-CN")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {logs.length === 0 && (
            <div className="py-12 text-center text-muted-foreground">
              暂无灵值流水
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
    </div>
  )
}
