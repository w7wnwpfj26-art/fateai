"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  Loader2, 
  ArrowLeft, 
  User, 
  Calendar, 
  Phone, 
  Mail, 
  MapPin, 
  Briefcase,
  Save,
  Trash2,
  Eye,
  Clock,
  TrendingUp,
  MessageSquare,
  DollarSign
} from "lucide-react"
import { toast } from "sonner"

interface UserDetails {
  id: string
  name: string
  email: string
  level: "VIP" | "普通"
  coins: number
  status: "正常" | "冻结"
  created_at: string
  last_login_at?: string
  login_count?: number
  phone?: string
  avatar_url?: string
  bio?: string
  birthday?: string
  gender?: string
  location?: string
  occupation?: string
  interests?: string[]
  vip_expires_at?: string
  profile?: any
}

interface UserStats {
  orders: {
    total: number
    completed: number
    spent: number
  }
  posts: {
    total: number
    published: number
    pending: number
  }
  activities: number
}

export default function UserDetailPage() {
  const params = useParams()
  const router = useRouter()
  const userId = params.id as string

  const [user, setUser] = useState<UserDetails | null>(null)
  const [stats, setStats] = useState<UserStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editing, setEditing] = useState(false)
  const [formData, setFormData] = useState<Partial<UserDetails>>({})

  useEffect(() => {
    const fetchUserDetails = async () => {
      try {
        const res = await fetch(`/api/admin/users/${userId}`)
        if (!res.ok) {
          if (res.status === 404) {
            toast.error("用户不存在")
            router.back()
            return
          }
          throw new Error("获取用户详情失败")
        }

        const data = await res.json()
        setUser(data.user)
        setStats(data.stats)
        setFormData(data.user)
      } catch (error) {
        console.error(error)
        toast.error("加载失败")
      } finally {
        setLoading(false)
      }
    }

    fetchUserDetails()
  }, [userId, router])

  const handleSave = async () => {
    if (!user) return

    setSaving(true)
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      if (!res.ok) {
        throw new Error("保存失败")
      }

      const data = await res.json()
      toast.success(data.message)
      
      // 刷新数据
      const userRes = await fetch(`/api/admin/users/${userId}`)
      if (userRes.ok) {
        const userData = await userRes.json()
        setUser(userData.user)
        setFormData(userData.user)
      }

      setEditing(false)
    } catch (error) {
      console.error(error)
      toast.error("保存失败")
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm("确定要删除这个用户吗？此操作不可恢复！")) return

    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: "DELETE",
      })

      if (!res.ok) {
        throw new Error("删除失败")
      }

      toast.success("用户删除成功")
      router.push("/admin/users")
    } catch (error) {
      console.error(error)
      toast.error("删除失败")
    }
  }

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!user || !stats) {
    return (
      <div className="flex h-96 items-center justify-center">
        <p className="text-destructive">用户不存在</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* 头部操作栏 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.back()}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            返回
          </Button>
          <div>
            <h1 className="text-2xl font-bold">用户详情</h1>
            <p className="text-sm text-muted-foreground">
              ID: {user.id.slice(0, 8)}...
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {editing ? (
            <>
              <Button
                variant="outline"
                onClick={() => {
                  setEditing(false)
                  setFormData(user)
                }}
                disabled={saving}
              >
                取消
              </Button>
              <Button onClick={handleSave} disabled={saving}>
                {saving ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Save className="h-4 w-4 mr-2" />
                )}
                保存
              </Button>
            </>
          ) : (
            <>
              <Button onClick={() => setEditing(true)}>
                <Eye className="h-4 w-4 mr-2" />
                编辑
              </Button>
              <Button
                variant="destructive"
                onClick={handleDelete}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                删除
              </Button>
            </>
          )}
        </div>
      </div>

      {/* 用户统计卡片 */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">订单统计</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.orders.total}</div>
            <p className="text-xs text-muted-foreground">
              已完成: {stats.orders.completed} | 消费: ¥{stats.orders.spent}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">社区内容</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.posts.total}</div>
            <p className="text-xs text-muted-foreground">
              已发布: {stats.posts.published} | 待审: {stats.posts.pending}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">灵值余额</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{user.coins.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">当前余额</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">活动次数</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.activities}</div>
            <p className="text-xs text-muted-foreground">历史活动记录</p>
          </CardContent>
        </Card>
      </div>

      {/* 用户详细信息 */}
      <Tabs defaultValue="basic" className="space-y-4">
        <TabsList>
          <TabsTrigger value="basic">基本信息</TabsTrigger>
          <TabsTrigger value="profile">扩展资料</TabsTrigger>
        </TabsList>

        <TabsContent value="basic">
          <Card>
            <CardHeader>
              <CardTitle>基本信息</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <Label>姓名</Label>
                  <Input
                    value={formData.name || ""}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    disabled={!editing}
                  />
                </div>
                <div>
                  <Label>邮箱</Label>
                  <Input
                    value={formData.email || ""}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    disabled={!editing}
                  />
                </div>
                <div>
                  <Label>会员等级</Label>
                  <Select
                    value={formData.level || "普通"}
                    onValueChange={(value) => setFormData({ ...formData, level: value as "VIP" | "普通" })}
                    disabled={!editing}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="普通">普通</SelectItem>
                      <SelectItem value="VIP">VIP</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>灵值</Label>
                  <Input
                    type="number"
                    value={formData.coins || 0}
                    onChange={(e) => setFormData({ ...formData, coins: parseInt(e.target.value) || 0 })}
                    disabled={!editing}
                  />
                </div>
                <div>
                  <Label>状态</Label>
                  <Select
                    value={formData.status || "正常"}
                    onValueChange={(value) => setFormData({ ...formData, status: value as "正常" | "冻结" })}
                    disabled={!editing}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="正常">正常</SelectItem>
                      <SelectItem value="冻结">冻结</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>注册时间</Label>
                  <Input
                    value={new Date(user.created_at).toLocaleString("zh-CN")}
                    disabled
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="profile">
          <Card>
            <CardHeader>
              <CardTitle>扩展资料</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <Label>手机号</Label>
                  <Input
                    value={formData.phone || ""}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    disabled={!editing}
                  />
                </div>
                <div>
                  <Label>性别</Label>
                  <Select
                    value={formData.gender || ""}
                    onValueChange={(value) => setFormData({ ...formData, gender: value })}
                    disabled={!editing}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">请选择</SelectItem>
                      <SelectItem value="男">男</SelectItem>
                      <SelectItem value="女">女</SelectItem>
                      <SelectItem value="其他">其他</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>生日</Label>
                  <Input
                    type="date"
                    value={formData.birthday || ""}
                    onChange={(e) => setFormData({ ...formData, birthday: e.target.value })}
                    disabled={!editing}
                  />
                </div>
                <div>
                  <Label>地区</Label>
                  <Input
                    value={formData.location || ""}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    disabled={!editing}
                  />
                </div>
                <div>
                  <Label>职业</Label>
                  <Input
                    value={formData.occupation || ""}
                    onChange={(e) => setFormData({ ...formData, occupation: e.target.value })}
                    disabled={!editing}
                  />
                </div>
                <div>
                  <Label>VIP到期时间</Label>
                  <Input
                    value={formData.vip_expires_at ? new Date(formData.vip_expires_at).toLocaleDateString("zh-CN") : ""}
                    disabled
                  />
                </div>
              </div>
              <div>
                <Label>个人简介</Label>
                <Textarea
                  value={formData.bio || ""}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  disabled={!editing}
                  rows={4}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}