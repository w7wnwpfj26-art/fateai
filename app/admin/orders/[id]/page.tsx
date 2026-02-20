"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  Loader2, 
  ArrowLeft, 
  DollarSign, 
  User,
  Calendar,
  CreditCard,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  Save,
  Trash2,
  RefreshCw
} from "lucide-react"
import { toast } from "sonner"

interface Order {
  id: string
  user_id: string
  user: {
    id: string
    name: string
    email: string
    level: string
  }
  plan: string
  amount: number
  discount_amount: number
  status: string
  admin_note: string
  created_at: string
  paid_at?: string
  refunded_at?: string
  refund_amount?: number
  product?: {
    id: string
    name: string
    description: string
  }
  coupon?: {
    id: string
    code: string
    discount_type: string
    discount_value: number
  }
}

interface UserOrder {
  id: string
  plan: string
  amount: number
  status: string
  created_at: string
}

export default function OrderDetailPage() {
  const params = useParams()
  const router = useRouter()
  const orderId = params.id as string

  const [order, setOrder] = useState<Order | null>(null)
  const [userOrders, setUserOrders] = useState<UserOrder[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [processingRefund, setProcessingRefund] = useState(false)
  const [editing, setEditing] = useState(false)
  const [refundAmount, setRefundAmount] = useState("")
  const [formData, setFormData] = useState<Partial<Order>>({})

  useEffect(() => {
    const fetchOrderDetails = async () => {
      try {
        const res = await fetch(`/api/admin/orders/${orderId}`)
        if (!res.ok) {
          if (res.status === 404) {
            toast.error("订单不存在")
            router.back()
            return
          }
          throw new Error("获取订单详情失败")
        }

        const data = await res.json()
        setOrder(data.order)
        setUserOrders(data.userOrders || [])
        setFormData(data.order)
        if (data.order.amount) {
          setRefundAmount(data.order.amount.toString())
        }
      } catch (error) {
        console.error(error)
        toast.error("加载失败")
      } finally {
        setLoading(false)
      }
    }

    fetchOrderDetails()
  }, [orderId, router])

  const handleSave = async () => {
    if (!order) return

    setSaving(true)
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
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
      const orderRes = await fetch(`/api/admin/orders/${orderId}`)
      if (orderRes.ok) {
        const orderData = await orderRes.json()
        setOrder(orderData.order)
        setFormData(orderData.order)
      }

      setEditing(false)
    } catch (error) {
      console.error(error)
      toast.error("保存失败")
    } finally {
      setSaving(false)
    }
  }

  const handleRefund = async () => {
    if (!order || !refundAmount) {
      toast.error("请输入退款金额")
      return
    }

    const amount = parseFloat(refundAmount)
    if (amount <= 0 || amount > Number(order.amount)) {
      toast.error("退款金额无效")
      return
    }

    if (!confirm(`确定要退款 ¥${amount} 吗？此操作不可恢复！`)) {
      return
    }

    setProcessingRefund(true)
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "refund",
          refundAmount: amount,
          admin_note: formData.admin_note || "",
        }),
      })

      if (!res.ok) {
        const errorData = await res.json()
        throw new Error(errorData.error || "退款失败")
      }

      const data = await res.json()
      toast.success("退款处理成功")
      
      // 刷新数据
      const orderRes = await fetch(`/api/admin/orders/${orderId}`)
      if (orderRes.ok) {
        const orderData = await orderRes.json()
        setOrder(orderData.order)
        setFormData(orderData.order)
      }

      setEditing(false)
    } catch (error) {
      console.error(error)
      toast.error(error instanceof Error ? error.message : "退款失败")
    } finally {
      setProcessingRefund(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm("确定要删除这个订单吗？此操作不可恢复！")) return

    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "DELETE",
      })

      if (!res.ok) {
        const errorData = await res.json()
        throw new Error(errorData.error || "删除失败")
      }

      toast.success("订单删除成功")
      router.push("/admin/orders")
    } catch (error) {
      console.error(error)
      toast.error(error instanceof Error ? error.message : "删除失败")
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "已完成":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case "待支付":
        return <Clock className="h-4 w-4 text-yellow-500" />
      case "失败":
        return <XCircle className="h-4 w-4 text-red-500" />
      case "已退款":
      case "部分退款":
        return <RefreshCw className="h-4 w-4 text-blue-500" />
      default:
        return <AlertTriangle className="h-4 w-4 text-gray-500" />
    }
  }

  const getStatusVariant = (status: string) => {
    switch (status) {
      case "已完成":
        return "outline"
      case "待支付":
        return "secondary"
      case "失败":
        return "destructive"
      case "已退款":
      case "部分退款":
        return "default"
      default:
        return "outline"
    }
  }

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!order) {
    return (
      <div className="flex h-96 items-center justify-center">
        <p className="text-destructive">订单不存在</p>
      </div>
    )
  }

  const actualAmount = Number(order.amount) - Number(order.discount_amount || 0)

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
            <h1 className="text-2xl font-bold">订单详情</h1>
            <p className="text-sm text-muted-foreground">
              订单号: {order.id.slice(0, 8)}...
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
                  setFormData(order)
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
                <Save className="h-4 w-4 mr-2" />
                编辑
              </Button>
              {order.status === "已完成" && (
                <Button 
                  variant="outline"
                  onClick={() => setEditing(true)}
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  退款
                </Button>
              )}
              {order.status !== "已完成" && (
                <Button
                  variant="destructive"
                  onClick={handleDelete}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  删除
                </Button>
              )}
            </>
          )}
        </div>
      </div>

      {/* 订单状态卡片 */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">订单状态</CardTitle>
            {getStatusIcon(order.status)}
          </CardHeader>
          <CardContent>
            <Badge variant={getStatusVariant(order.status)}>
              {order.status}
            </Badge>
            <p className="mt-2 text-xs text-muted-foreground">
              创建时间: {new Date(order.created_at).toLocaleString("zh-CN")}
            </p>
            {order.paid_at && (
              <p className="text-xs text-muted-foreground">
                支付时间: {new Date(order.paid_at).toLocaleString("zh-CN")}
              </p>
            )}
            {order.refunded_at && (
              <p className="text-xs text-muted-foreground">
                退款时间: {new Date(order.refunded_at).toLocaleString("zh-CN")}
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">订单金额</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">¥{actualAmount.toFixed(2)}</div>
            {order.discount_amount && Number(order.discount_amount) > 0 && (
              <p className="text-xs text-muted-foreground">
                原价: ¥{order.amount} | 优惠: ¥{order.discount_amount}
              </p>
            )}
            {order.refund_amount && Number(order.refund_amount) > 0 && (
              <p className="text-xs text-red-600">
                已退款: ¥{order.refund_amount}
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">购买用户</CardTitle>
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="font-semibold">{order.user.name}</div>
            <p className="text-xs text-muted-foreground">{order.user.email}</p>
            <Badge variant="outline" className="mt-1">
              {order.user.level}
            </Badge>
          </CardContent>
        </Card>
      </div>

      {/* 订单详细信息 */}
      <Tabs defaultValue="details" className="space-y-4">
        <TabsList>
          <TabsTrigger value="details">订单信息</TabsTrigger>
          <TabsTrigger value="user">用户历史</TabsTrigger>
          <TabsTrigger value="manage">管理操作</TabsTrigger>
        </TabsList>

        <TabsContent value="details">
          <Card>
            <CardHeader>
              <CardTitle>订单详细信息</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <Label>订单号</Label>
                  <Input value={order.id.slice(0, 8) + "..."} disabled />
                </div>
                <div>
                  <Label>套餐</Label>
                  <Input value={order.plan} disabled />
                </div>
                <div>
                  <Label>产品名称</Label>
                  <Input value={order.product?.name || order.plan} disabled />
                </div>
                <div>
                  <Label>优惠券</Label>
                  <Input value={order.coupon ? order.coupon.code : "未使用"} disabled />
                </div>
                <div>
                  <Label>创建时间</Label>
                  <Input value={new Date(order.created_at).toLocaleString("zh-CN")} disabled />
                </div>
                <div>
                  <Label>支付时间</Label>
                  <Input value={order.paid_at ? new Date(order.paid_at).toLocaleString("zh-CN") : "未支付"} disabled />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="user">
          <Card>
            <CardHeader>
              <CardTitle>用户历史订单</CardTitle>
            </CardHeader>
            <CardContent>
              {userOrders.length > 0 ? (
                <div className="space-y-2">
                  {userOrders.map((userOrder) => (
                    <div key={userOrder.id} className="flex items-center justify-between p-3 border rounded">
                      <div>
                        <p className="font-medium">{userOrder.plan}</p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(userOrder.created_at).toLocaleDateString("zh-CN")}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">¥{userOrder.amount}</p>
                        <Badge variant={getStatusVariant(userOrder.status)}>
                          {userOrder.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-muted-foreground py-8">
                  用户暂无其他订单
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="manage">
          <Card>
            <CardHeader>
              <CardTitle>管理操作</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>管理员备注</Label>
                <Textarea
                  value={formData.admin_note || ""}
                  onChange={(e) => setFormData({ ...formData, admin_note: e.target.value })}
                  disabled={!editing}
                  placeholder="添加备注信息..."
                  rows={3}
                />
              </div>

              {order.status === "已完成" && (
                <div>
                  <Label>退款金额</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      value={refundAmount}
                      onChange={(e) => setRefundAmount(e.target.value)}
                      disabled={!editing}
                      max={actualAmount}
                      min="0"
                      step="0.01"
                      placeholder="输入退款金额"
                    />
                    <span className="text-sm text-muted-foreground">
                      最高可退: ¥{actualAmount.toFixed(2)}
                    </span>
                  </div>
                  {editing && (
                    <Button
                      onClick={handleRefund}
                      disabled={processingRefund || !refundAmount || parseFloat(refundAmount) <= 0}
                      className="mt-2"
                      variant="outline"
                    >
                      {processingRefund ? (
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      ) : (
                        <RefreshCw className="h-4 w-4 mr-2" />
                      )}
                      确认退款
                    </Button>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}