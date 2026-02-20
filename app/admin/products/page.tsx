"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { 
  Loader2, 
  Plus,
  Search,
  Edit,
  Trash2,
  Star,
  DollarSign,
  Clock,
  Eye,
  Package,
  Settings,
  Filter
} from "lucide-react"
import { toast } from "sonner"

interface Product {
  id: string
  name: string
  description: string
  price: number
  original_price?: number
  coins: number
  duration_days?: number
  features: Record<string, any>
  is_active: boolean
  is_featured: boolean
  sort_order: number
  created_at: string
  updated_at: string
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [filters, setFilters] = useState({
    active: "",
    featured: "",
  })
  const [creating, setCreating] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    original_price: "",
    coins: "",
    duration_days: "",
    features: "",
    is_featured: false,
    sort_order: "0",
  })

  const fetchProducts = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: "50",
        ...(filters.active && { active: filters.active }),
        ...(filters.featured && { featured: filters.featured }),
      })
      const res = await fetch(`/api/admin/products?${params}`)
      if (!res.ok) throw new Error("获取产品列表失败")
      const data = await res.json()
      setProducts(data.products)
      setTotal(data.total)
    } catch (error) {
      console.error(error)
      toast.error("加载失败")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProducts()
  }, [page])

  const handleSearch = () => {
    setPage(1)
    fetchProducts()
  }

  const handleCreate = async () => {
    setCreating(true)
    try {
      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          sort_order: parseInt(formData.sort_order),
        }),
      })

      if (!res.ok) {
        const errorData = await res.json()
        throw new Error(errorData.error || "创建失败")
      }

      toast.success("产品创建成功")
      setFormData({
        name: "",
        description: "",
        price: "",
        original_price: "",
        coins: "",
        duration_days: "",
        features: "",
        is_featured: false,
        sort_order: "0",
      })
      fetchProducts()
    } catch (error) {
      console.error(error)
      toast.error(error instanceof Error ? error.message : "创建失败")
    } finally {
      setCreating(false)
    }
  }

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`确定要删除产品"${name}"吗？此操作不可恢复！`)) return

    try {
      const res = await fetch(`/api/admin/products/${id}`, {
        method: "DELETE",
      })

      if (!res.ok) {
        const errorData = await res.json()
        throw new Error(errorData.error || "删除失败")
      }

      toast.success("产品删除成功")
      fetchProducts()
    } catch (error) {
      console.error(error)
      toast.error(error instanceof Error ? error.message : "删除失败")
    }
  }

  if (loading && products.length === 0) {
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
          <h1 className="text-2xl font-bold">产品套餐管理</h1>
          <p className="text-sm text-muted-foreground">管理会员套餐和定价策略</p>
        </div>

        <Dialog>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              新建产品
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>创建新产品</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <Label>产品名称</Label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="例如：月度会员"
                  />
                </div>
                <div>
                  <Label>排序权重</Label>
                  <Input
                    type="number"
                    value={formData.sort_order}
                    onChange={(e) => setFormData({ ...formData, sort_order: e.target.value })}
                    placeholder="0"
                  />
                </div>
              </div>

              <div>
                <Label>产品描述</Label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="描述产品特点和优势..."
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div>
                  <Label>售价 (¥)</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    placeholder="49.9"
                  />
                </div>
                <div>
                  <Label>原价 (¥)</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={formData.original_price}
                    onChange={(e) => setFormData({ ...formData, original_price: e.target.value })}
                    placeholder="69.9 (可选)"
                  />
                </div>
                <div>
                  <Label>赠送灵值</Label>
                  <Input
                    type="number"
                    value={formData.coins}
                    onChange={(e) => setFormData({ ...formData, coins: e.target.value })}
                    placeholder="3000"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <Label>有效天数</Label>
                  <Input
                    type="number"
                    value={formData.duration_days}
                    onChange={(e) => setFormData({ ...formData, duration_days: e.target.value })}
                    placeholder="30 (留空表示永久)"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label>推荐产品</Label>
                  <Switch
                    checked={formData.is_featured}
                    onCheckedChange={(checked) => setFormData({ ...formData, is_featured: checked })}
                  />
                </div>
              </div>

              <div>
                <Label>功能特性 (JSON格式)</Label>
                <Textarea
                  value={formData.features}
                  onChange={(e) => setFormData({ ...formData, features: e.target.value })}
                  placeholder='{"ai_calls": 50, "reports": 10, "priority_support": true}'
                  rows={4}
                />
              </div>

              <div className="flex justify-end gap-2">
                <Button onClick={handleCreate} disabled={creating}>
                  {creating ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Package className="h-4 w-4 mr-2" />
                  )}
                  创建产品
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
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
          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <Select value={filters.active} onValueChange={(value) => setFilters({ ...filters, active: value })}>
              <SelectTrigger>
                <SelectValue placeholder="状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部</SelectItem>
                <SelectItem value="true">启用</SelectItem>
                <SelectItem value="false">停用</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filters.featured} onValueChange={(value) => setFilters({ ...filters, featured: value })}>
              <SelectTrigger>
                <SelectValue placeholder="推荐状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部</SelectItem>
                <SelectItem value="true">推荐</SelectItem>
                <SelectItem value="false">普通</SelectItem>
              </SelectContent>
            </Select>

            <div className="md:col-span-2 flex items-end">
              <Button onClick={handleSearch} className="w-full">
                <Search className="h-4 w-4 mr-2" />
                筛选
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 产品列表 */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => (
          <Card key={product.id} className={`relative ${!product.is_active ? 'opacity-60' : ''}`}>
            {product.is_featured && (
              <div className="absolute -top-2 -right-2 z-10">
                <Badge className="bg-yellow-500">
                  <Star className="h-3 w-3 mr-1" />
                  推荐
                </Badge>
              </div>
            )}
            
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-lg">{product.name}</CardTitle>
                  <p className="text-sm text-muted-foreground mt-1">
                    {product.description}
                  </p>
                </div>
                <Badge variant={product.is_active ? "outline" : "secondary"}>
                  {product.is_active ? "启用" : "停用"}
                </Badge>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold text-primary">¥{product.price}</span>
                {product.original_price && (
                  <span className="text-sm text-muted-foreground line-through">
                    ¥{product.original_price}
                  </span>
                )}
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                  <span>赠送 {product.coins.toLocaleString()} 灵值</span>
                </div>
                {product.duration_days && (
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span>有效期 {product.duration_days} 天</span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <Settings className="h-4 w-4 text-muted-foreground" />
                  <span>排序: {product.sort_order}</span>
                </div>
              </div>

              {product.features && Object.keys(product.features).length > 0 && (
                <div className="border-t pt-3">
                  <p className="text-sm font-medium mb-2">功能特性：</p>
                  <div className="text-xs text-muted-foreground space-y-1">
                    {Object.entries(product.features).map(([key, value]) => (
                      <div key={key} className="flex justify-between">
                        <span>{key}:</span>
                        <span>{typeof value === 'boolean' ? (value ? '✓' : '✗') : value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex gap-2 pt-2">
                <Link href={`/admin/products/${product.id}`}>
                  <Button variant="outline" size="sm" className="flex-1">
                    <Eye className="h-4 w-4 mr-2" />
                    详情
                  </Button>
                </Link>
                <Button variant="outline" size="sm">
                  <Edit className="h-4 w-4" />
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => handleDelete(product.id, product.name)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {products.length === 0 && (
        <div className="py-12 text-center text-muted-foreground">
          暂无产品数据
        </div>
      )}

      {total > 50 && (
        <div className="flex items-center justify-between">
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
    </div>
  )
}