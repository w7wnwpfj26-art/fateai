export interface User {
  id: string
  name: string
  email: string
  level: "VIP" | "普通"
  coins: number
  status: "正常" | "冻结"
  created_at: string
}

export interface Order {
  id: string
  user_id: string
  user_name?: string
  plan: string
  amount: number
  status: "已完成" | "待支付" | "失败"
  created_at: string
}

export interface CoinLog {
  id: string
  user_id: string
  user_name?: string
  change: number
  reason: string
  created_at: string
}

export interface Post {
  id: string
  user_id: string
  author_name?: string
  title: string
  content: string
  status: "待审" | "已发布" | "已驳回"
  created_at: string
}

export interface SystemSetting {
  key: string
  value: Record<string, any>
  updated_at: string
}

export interface DashboardStats {
  totalUsers: number
  totalOrders: number
  totalRevenue: number
  totalAICalls: number
  userGrowth: string
  orderGrowth: string
  revenueGrowth: string
  aiCallGrowth: string
}
