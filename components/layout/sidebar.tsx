"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import {
  Home,
  Sparkles,
  Moon,
  Layers,
  Grid3X3,
  BookOpen,
  CalendarDays,
  Heart,
  TrendingUp,
  Hand,
  ScanFace,
  Users,
  Crown,
  Info,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"
import Magnetic from "@/components/ui/magnetic"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

const navItems = [
  {
    title: "首页",
    href: "/",
    icon: Home,
    description: "六爻问卜",
  },
  {
    title: "今日灵签",
    href: "/fortune",
    icon: Sparkles,
    description: "每日一签",
  },
  { type: "separator" as const },
  {
    title: "解梦",
    href: "/dream",
    icon: Moon,
    badge: "NEW",
    description: "AI解析梦境奥秘",
  },
  {
    title: "塔罗牌",
    href: "/tarot",
    icon: Layers,
    badge: "NEW",
    description: "探索内心，指引方向",
  },
  {
    title: "奇门遁甲",
    href: "/qimen",
    icon: Grid3X3,
    badge: "PRO",
    description: "兵家奇术的战略智慧",
  },
  { type: "separator" as const },
  {
    title: "八字命书",
    href: "/life-book",
    icon: BookOpen,
    description: "全方位命理解读",
  },
  {
    title: "流年运势",
    href: "/life-book/fortune",
    icon: CalendarDays,
    description: "日月年运程",
  },
  {
    title: "关系合盘",
    href: "/relations",
    icon: Heart,
    badge: "HOT",
    description: "揭秘人际关系密码",
  },
  {
    title: "人生K线",
    href: "/life-kline",
    icon: TrendingUp,
    description: "运势可视化",
  },
  { type: "separator" as const },
  {
    title: "手相分析",
    href: "/palm",
    icon: Hand,
    badge: "体验",
    description: "AI解读掌纹",
  },
  {
    title: "面相分析",
    href: "/face",
    icon: ScanFace,
    badge: "体验",
    description: "AI识相算命",
  },
  { type: "separator" as const },
  {
    title: "玄学社区",
    href: "/community",
    icon: Users,
    description: "分享心得，交流互动",
  },
  {
    title: "关于我们",
    href: "/about",
    icon: Info,
    description: "",
  },
]

const badgeColors: Record<string, string> = {
  NEW: "bg-violet-500/20 text-violet-400 border-violet-500/30",
  PRO: "bg-amber-500/20 text-amber-400 border-amber-500/30",
  HOT: "bg-rose-500/20 text-rose-400 border-rose-500/30",
  "体验": "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
}

export function Sidebar() {
  const pathname = usePathname()
  const [collapsed, setCollapsed] = useState(false)

  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 100 : 300 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="relative z-50 flex h-screen flex-col border-r border-white/5 bg-sidebar/40 backdrop-blur-3xl"
    >
      {/* Background Glow */}
      <div className="absolute inset-0 z-0 overflow-hidden opacity-30 pointer-events-none">
        <div className="absolute -left-[50%] top-[10%] h-[400px] w-[400px] rounded-full bg-primary/10 blur-[120px]" />
      </div>

      {/* Logo Section */}
      <div className="relative z-10 flex h-24 items-center px-8">
        <Magnetic strength={0.2}>
          <Link href="/" className="flex items-center gap-4 group">
            <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-amber-500 p-[1px] shadow-2xl shadow-primary/20 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3">
              <div className="flex h-full w-full items-center justify-center rounded-[15px] bg-sidebar/90 backdrop-blur-xl">
                <Sparkles className="h-6 w-6 text-primary" />
              </div>
            </div>
            <AnimatePresence>
              {!collapsed && (
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="flex flex-col"
                >
                  <span className="text-lg font-black tracking-tighter text-foreground leading-none">天命阁</span>
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/40 mt-1">Metaphysics AI</span>
                </motion.div>
              )}
            </AnimatePresence>
          </Link>
        </Magnetic>
      </div>

      {/* Nav Section */}
      <ScrollArea className="relative z-10 flex-1 px-4 py-8">
        <nav className="space-y-2">
          {navItems.map((item, index) => {
            if ("type" in item && item.type === "separator") {
              return (
                <div key={`sep-${index}`} className="my-8 px-4">
                  <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-white/5 to-transparent" />
                </div>
              )
            }

            const navItem = item as any
            const active = pathname === navItem.href
            const Icon = navItem.icon

            return (
              <Tooltip key={navItem.href} delayDuration={0}>
                <TooltipTrigger asChild>
                  <Link href={navItem.href}>
                    <div className={cn(
                      "group relative flex h-14 items-center gap-4 rounded-2xl px-4 transition-all duration-500",
                      active ? "bg-white/5 shadow-inner" : "hover:bg-white/[0.02]"
                    )}>
                      {active && (
                        <motion.div
                          layoutId="sidebar-active"
                          className="absolute inset-0 rounded-2xl border border-white/10 bg-gradient-to-br from-white/5 to-transparent"
                          transition={{ type: "spring", stiffness: 300, damping: 30 }}
                        />
                      )}
                      
                      <div className={cn(
                        "relative z-10 flex h-10 w-10 items-center justify-center rounded-xl transition-all duration-500",
                        active ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20" : "text-muted-foreground/40 group-hover:text-foreground group-hover:bg-white/5"
                      )}>
                        <Icon className="h-5 w-5" />
                      </div>

                      {!collapsed && (
                        <div className="relative z-10 flex flex-1 items-center justify-between overflow-hidden">
                          <span className={cn(
                            "text-sm font-bold tracking-tight transition-colors duration-500",
                            active ? "text-foreground" : "text-muted-foreground/40 group-hover:text-foreground"
                          )}>
                            {navItem.title}
                          </span>
                          {navItem.badge && (
                            <Badge
                              className={cn(
                                "shrink-0 border-none px-1.5 py-0 text-[9px] font-black uppercase tracking-wider",
                                badgeColors[navItem.badge] || ""
                              )}
                            >
                              {navItem.badge}
                            </Badge>
                          )}
                        </div>
                      )}

                      {active && !collapsed && (
                        <div className="absolute right-4 h-1.5 w-1.5 rounded-full bg-primary shadow-[0_0_8px_oklch(0.7_0.2_285)]" />
                      )}
                    </div>
                  </Link>
                </TooltipTrigger>
                {collapsed && (
                  <TooltipContent side="right" className="bg-popover/90 backdrop-blur-md border-white/10 font-bold">
                    {navItem.title}
                  </TooltipContent>
                )}
              </Tooltip>
            )
          })}
        </nav>
      </ScrollArea>

      {/* Footer Toggle */}
      <div className="relative z-10 p-4 border-t border-white/5">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="h-12 w-full flex items-center justify-center rounded-2xl bg-white/5 text-muted-foreground/40 hover:bg-white/10 hover:text-foreground transition-all"
        >
          {collapsed ? (
            <ChevronRight className="h-5 w-5" />
          ) : (
            <div className="flex items-center gap-2">
              <ChevronLeft className="h-4 w-4" />
              <span className="text-xs font-bold uppercase tracking-widest">Minimize</span>
            </div>
          )}
        </button>
      </div>
    </motion.aside>
  )
}
