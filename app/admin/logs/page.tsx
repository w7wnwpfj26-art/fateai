"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { 
  Loader2, 
  Search,
  Filter,
  Calendar,
  Trash2,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Activity,
  Settings,
  DollarSign,
  MessageSquare,
  User
} from "lucide-react"
import { toast } from "sonner"

interface AdminLog {
  id: string
  admin_id: string
  action: string
  resource_type: string
  resource_id?: string
  old_values?: any
  new_values?: any
  description: string
  ip_address: string
  user_agent: string
  status: string
  created_at: string
  user?: {
    name: string
    email: string
  }
}

const actionIcons: Record<string, React.ReactNode> = {
  "update_user": <User className="h-4 w-4" />,
  "delete_user": <User className="h-4 w-4 text-red-500" />,
  "update_order": <DollarSign className="h-4 w-4" />,
  "refund_order": <DollarSign className="h-4 w-4 text-blue-500" />,
  "delete_order": <DollarSign className="h-4 w-4 text-red-500" />,
  "update_post": <MessageSquare className="h-4 w-4" />,
  "approve_post": <MessageSquare className="h-4 w-4 text-green-500" />,
  "reject_post": <MessageSquare className="h-4 w-4 text-red-500" />,
  "update_setting": <Settings className="h-4 w-4" />,
  "delete_logs": <Trash2 className="h-4 w-4 text-orange-500" />,
}

const actionLabels: Record<string, string> = {
  "update_user": "更新用户",
  "delete_user": "删除用户",
  "update_order": "更新订单",
  "refund_order": "退款订单",
  "delete_order": "删除订单",
  "update_post": "更新帖子",
  "approve_post": "通过帖子",
  "reject_post": "驳回帖子",
  "update_setting": "更新设置",
  "delete_logs": "清理日志",
}

const resourceTypeLabels: Record<string, string> = {
  "user": "用户",
  "order": "订单",
  "post": "帖子",
  "system_setting": "系统设置",
  "admin_logs": "操作日志",
}

export default function AdminLogsPage() {
  const [logs, setLogs] = useState<AdminLog[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [filters, setFilters] = useState({
    action: "",
    resourceType: "",
    adminId: "",
    startDate: "",
    endDate: "",
  })

  const fetchLogs = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: "50",
        ...(filters.action && { action: filters.action }),
        ...(filters.resourceType && { resourceType: filters.resourceType }),
        ...(filters.adminId && { adminId: filters.adminId }),
        ...(filters.startDate && { startDate: filters.startDate }),
        ...(filters.endDate && { endDate: filters.endDate }),
      })
      const res = await fetch(`/api/admin/logs?${params}`)
      if (!res.ok) throw new Error("获取日志失败")
      const data = await res.json()
      setLogs(data.logs)
      setTotal(data.total)
    } catch (error) {
      console.error(error)
      toast.error("加载失败")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchLogs()
  }, [page])

  const handleSearch = () => {
    setPage(1)
    fetchLogs()
  }

  const handleCleanLogs = async () => {
    const days = prompt("请输入要清理多少天前的日志（例如：30）：")
    if (!days || isNaN(parseInt(days))) return

    const beforeDate = new Date()
    beforeDate.setDate(beforeDate.getDate() - parseInt(days))

    if (!confirm(`确定要清理 ${days} 天前的所有操作日志吗？此操作不可恢复！`)) {
      return
    }

    try {
      const res = await fetch(`/api/admin/logs?beforeDate=${beforeDate.toISOString()}`, {
        method: "DELETE",
      })

      if (!res.ok) {
        throw new Error("清理失败")
      }

      toast.success("日志清理成功")
      fetchLogs()
    } catch (error) {
      console.error(error)
      toast.error("清理失败")
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "success":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case "failed":
        return <XCircle className="h-4 w-4 text-red-500" />
      default:
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />
    }
  }

  const getStatusVariant = (status: string) => {
    switch (status) {
      case "success":
        return "outline"
      case "failed":
        return "destructive"
      default:
        return "secondary"
    }
  }

  if (loading && logs.length === 0) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* 头部操作栏 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">操作日志</h1>
          <p className="text-sm text-muted-foreground">系统操作记录和安全审计</p>
        </div>

        <Button variant="outline" onClick={handleCleanLogs}>
          <Trash2 className="h-4 w-4 mr-2" />
          清理日志
        </Button>
      </div>

      {/* 筛选条件 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            筛选条件
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3 lg:grid-cols-6">
            <Select value={filters.action} onValueChange={(value) => setFilters({ ...filters, action: value })}>
              <SelectTrigger>
                <SelectValue placeholder="操作类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部</SelectItem>
                {Object.entries(actionLabels).map(([key, label]) => (
                  <SelectItem key={key} value={key}>{label}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={filters.resourceType} onValueChange={(value) => setFilters({ ...filters, resourceType: value })}>
              <SelectTrigger>
                <SelectValue placeholder="资源类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部</SelectItem>
                {Object.entries(resourceTypeLabels).map(([key, label]) => (
                  <SelectItem key={key} value={key}>{label}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Input
              placeholder="管理员ID"
              value={filters.adminId}
              onChange={(e) => setFilters({ ...filters, adminId: e.target.value })}
            />

            <Input
              type="date"
              placeholder="开始日期"
              value={filters.startDate}
              onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
            />

            <Input
              type="date"
              placeholder="结束日期"
              value={filters.endDate}
              onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
            />

            <Button onClick={handleSearch}>
              <Search className="h-4 w-4 mr-2" />
              搜索
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 日志列表 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            操作记录
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {logs.map((log) => (
              <div key={log.id} className="border rounded-lg p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {actionIcons[log.action] || <Activity className="h-4 w-4" />}
                    <div>
                      <p className="font-medium">{log.description}</p>
                      <p className="text-sm text-muted-foreground">
                        {actionLabels[log.action] || log.action} • {resourceTypeLabels[log.resource_type] || log.resource_type}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {getStatusIcon(log.status)}
                    <Badge variant={getStatusVariant(log.status)}>
                      {log.status}
                    </Badge>
                  </div>
                </div>

                <div className="text-sm text-muted-foreground grid grid-cols-1 gap-2 md:grid-cols-3">
                  <div>
                    <span className="font-medium">管理员：</span>
                    {log.admin_id}
                  </div>
                  <div>
                    <span className="font-medium">IP地址：</span>
                    {log.ip_address}
                  </div>
                  <div>
                    <span className="font-medium">时间：</span>
                    {new Date(log.created_at).toLocaleString("zh-CN")}
                  </div>
                </div>

                {(log.old_values || log.new_values) && (
                  <div className="border-t pt-3">
                    <p className="text-sm font-medium mb-2">变更详情：</p>
                    <div className="grid grid-cols-1 gap-2 md:grid-cols-2 text-xs">
                      {log.old_values && (
                        <div>
                          <p className="font-medium text-red-600">变更前：</p>
                          <pre className="bg-red-50 p-2 rounded overflow-auto max-h-20">
                            {JSON.stringify(log.old_values, null, 2)}
                          </pre>
                        </div>
                      )}
                      {log.new_values && (
                        <div>
                          <p className="font-medium text-green-600">变更后：</p>
                          <pre className="bg-green-50 p-2 rounded overflow-auto max-h-20">
                            {JSON.stringify(log.new_values, null, 2)}
                          </pre>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {logs.length === 0 && (
            <div className="py-12 text-center text-muted-foreground">
              暂无操作日志
            </div>
          )}

          {total > 50 && (
            <div className="mt-6 flex items-center justify-between">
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