"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  Users,
  Receipt,
  Coins,
  MessagesSquare,
  Settings,
  Crown,
  Activity,
  Package,
} from "lucide-react"
import { cn } from "@/lib/utils"

const navItems = [
  { title: "仪表盘", href: "/admin", icon: LayoutDashboard },
  { title: "用户管理", href: "/admin/users", icon: Users },
  { title: "订单管理", href: "/admin/orders", icon: Receipt },
  { title: "产品套餐", href: "/admin/products", icon: Package },
  { title: "灵值管理", href: "/admin/coins", icon: Coins },
  { title: "社区内容", href: "/admin/posts", icon: MessagesSquare },
  { title: "系统设置", href: "/admin/settings", icon: Settings },
  { title: "操作日志", href: "/admin/logs", icon: Activity },
]

export function AdminSidebar() {
  const pathname = usePathname()

  return (
    <aside className="flex h-screen w-64 flex-col border-r border-border/50 bg-white/70 backdrop-blur dark:bg-zinc-900/70">
      <div className="flex h-16 items-center gap-3 px-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-violet-600 to-amber-500 text-white">
          <Crown className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-base font-bold">管理后台</h2>
          <p className="text-xs text-muted-foreground">简约版</p>
        </div>
      </div>

      <nav className="flex-1 px-3 py-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href
          const Icon = item.icon
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "mb-1 flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              )}
            >
              <Icon className="h-4 w-4" />
              {item.title}
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
