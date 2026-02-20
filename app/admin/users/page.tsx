"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Loader2, Search, Eye } from "lucide-react"
import type { User } from "@/lib/supabase/types"

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)

  const fetchUsers = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: "50",
        ...(search && { search }),
      })
      const res = await fetch(`/api/admin/users?${params}`)
      if (!res.ok) throw new Error("获取用户列表失败")
      const data = await res.json()
      setUsers(data.users)
      setTotal(data.total)
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [page])

  const handleSearch = () => {
    setPage(1)
    fetchUsers()
  }

  if (loading && users.length === 0) {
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
          <CardTitle>用户管理</CardTitle>
          <div className="flex items-center gap-2">
            <Input
              placeholder="搜索用户名或邮箱"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              className="w-64"
            />
            <Button onClick={handleSearch} size="sm">
              <Search className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-muted-foreground">
                <th className="py-2">ID</th>
                <th>姓名</th>
                <th>邮箱</th>
                <th>会员等级</th>
                <th>灵值</th>
                <th>状态</th>
                <th>注册时间</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b last:border-0">
                  <td className="py-2 font-mono text-xs">
                    {u.id.slice(0, 8)}...
                  </td>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>
                    <Badge variant={u.level === "VIP" ? "default" : "outline"}>
                      {u.level}
                    </Badge>
                  </td>
                  <td>{u.coins.toLocaleString()}</td>
                  <td>
                    <Badge
                      variant={u.status === "正常" ? "outline" : "destructive"}
                    >
                      {u.status}
                    </Badge>
                  </td>
                  <td className="text-muted-foreground">
                    {new Date(u.created_at).toLocaleDateString("zh-CN")}
                  </td>
                  <td>
                    <Link href={`/admin/users/${u.id}`}>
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

        {users.length === 0 && (
          <div className="py-12 text-center text-muted-foreground">
            暂无用户数据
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
