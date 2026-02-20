"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"
import type { Post } from "@/lib/supabase/types"

export default function AdminPostsPage() {
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState<"待审" | "已发布" | "已驳回">("待审")

  const fetchPosts = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        status: statusFilter,
        page: "1",
        limit: "50",
      })
      const res = await fetch(`/api/admin/posts?${params}`)
      if (!res.ok) throw new Error("获取帖子列表失败")
      const data = await res.json()
      setPosts(data.posts)
    } catch (error) {
      console.error(error)
      toast.error("加载失败")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPosts()
  }, [statusFilter])

  const handleAction = async (id: string, action: "approve" | "reject") => {
    try {
      const res = await fetch("/api/admin/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action }),
      })

      if (!res.ok) throw new Error("操作失败")

      toast.success(action === "approve" ? "已通过" : "已驳回")
      fetchPosts()
    } catch (error) {
      toast.error("操作失败")
    }
  }

  if (loading && posts.length === 0) {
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
          <CardTitle>社区内容审核</CardTitle>
          <div className="flex gap-2">
            <Button
              variant={statusFilter === "待审" ? "default" : "outline"}
              size="sm"
              onClick={() => setStatusFilter("待审")}
            >
              待审核
            </Button>
            <Button
              variant={statusFilter === "已发布" ? "default" : "outline"}
              size="sm"
              onClick={() => setStatusFilter("已发布")}
            >
              已发布
            </Button>
            <Button
              variant={statusFilter === "已驳回" ? "default" : "outline"}
              size="sm"
              onClick={() => setStatusFilter("已驳回")}
            >
              已驳回
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {posts.map((post) => (
          <div
            key={post.id}
            className="rounded-lg border border-border/50 p-4"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="font-semibold">{post.title}</p>
                <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
                  {post.content}
                </p>
                <p className="mt-2 text-xs text-muted-foreground">
                  {post.author_name || "未知作者"} ·{" "}
                  {new Date(post.created_at).toLocaleString("zh-CN")}
                </p>
              </div>
              <Badge
                variant={
                  post.status === "待审"
                    ? "secondary"
                    : post.status === "已发布"
                      ? "outline"
                      : "destructive"
                }
              >
                {post.status}
              </Badge>
            </div>
            {post.status === "待审" && (
              <div className="mt-3 flex gap-2">
                <Button
                  size="sm"
                  onClick={() => handleAction(post.id, "approve")}
                >
                  通过
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => handleAction(post.id, "reject")}
                >
                  驳回
                </Button>
              </div>
            )}
          </div>
        ))}

        {posts.length === 0 && (
          <div className="py-12 text-center text-muted-foreground">
            暂无{statusFilter}的帖子
          </div>
        )}
      </CardContent>
    </Card>
  )
}
