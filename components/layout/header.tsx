"use client"

import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import { Sun, Moon, Gift, Coins, User, LogOut, Settings } from "lucide-react"

export function Header() {
  const { setTheme, theme } = useTheme()

  return (
    <header className="sticky top-0 z-40 flex h-24 items-center justify-end gap-4 bg-transparent px-10">
      {/* Dynamic Header Glow */}
      <div className="absolute right-0 top-0 h-32 w-[600px] bg-primary/5 blur-[120px] pointer-events-none opacity-50" />

      {/* Coin Balance - Luxury Style */}
      <Button variant="ghost" className="h-12 gap-4 rounded-[20px] bg-white/5 px-5 text-muted-foreground transition-all duration-500 hover:bg-white/10 hover:shadow-2xl hover:shadow-amber-500/10 group">
        <div className="relative flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-amber-300 via-amber-500 to-amber-700 shadow-lg shadow-amber-500/40 transition-transform group-hover:scale-110 group-hover:rotate-12">
          <Coins className="h-4 w-4 text-white" />
          <div className="absolute inset-0 rounded-xl bg-white/20 animate-pulse" />
        </div>
        <div className="text-left">
          <p className="text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground/40 leading-none mb-1">Spirit Value</p>
          <span className="text-sm font-black text-foreground tracking-tight">1,280 灵值</span>
        </div>
      </Button>

      <div className="h-6 w-[1px] bg-white/5 mx-2" />

      {/* Theme Toggle - Premium */}
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        className="h-12 w-12 rounded-[20px] bg-white/5 text-muted-foreground transition-all duration-500 hover:bg-white/10 hover:text-foreground hover:rotate-12"
      >
        <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
        <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
      </Button>

      {/* User Menu - Elite */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            className="group relative h-12 flex items-center gap-4 rounded-[20px] bg-white/5 pl-1.5 pr-5 transition-all duration-500 hover:bg-white/10 hover:shadow-2xl hover:shadow-primary/10"
          >
            <div className="relative h-9 w-9 overflow-hidden rounded-[14px] ring-2 ring-white/5 group-hover:ring-primary/40 transition-all">
              <Avatar className="h-full w-full">
                <AvatarFallback className="bg-gradient-to-br from-primary via-violet-600 to-amber-500 text-white font-black text-xs">
                  JD
                </AvatarFallback>
              </Avatar>
            </div>
            <div className="text-left hidden md:block">
              <div className="flex items-center gap-2">
                <p className="text-xs font-black text-foreground leading-none tracking-tight">九天玄友</p>
                <div className="h-1 w-1 rounded-full bg-primary" />
              </div>
              <p className="text-[9px] font-bold text-muted-foreground/40 mt-1.5 uppercase tracking-widest">Elite Member</p>
            </div>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-64 rounded-[24px] border-white/10 bg-popover/80 p-3 backdrop-blur-2xl shadow-3xl">
          <div className="px-4 py-4 mb-2 border-b border-white/5">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <User className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-black">九天玄友</p>
                <p className="text-[10px] text-muted-foreground/60 font-bold mt-0.5">ID: 888,888,888</p>
              </div>
            </div>
          </div>
          <DropdownMenuItem className="rounded-xl h-11 cursor-pointer gap-3 focus:bg-white/5 transition-colors">
            <User className="h-4 w-4 text-muted-foreground" />
            <span className="font-bold text-sm tracking-tight">个人中心</span>
          </DropdownMenuItem>
          <DropdownMenuItem className="rounded-xl h-11 cursor-pointer gap-3 focus:bg-white/5 transition-colors">
            <Settings className="h-4 w-4 text-muted-foreground" />
            <span className="font-bold text-sm tracking-tight">系统设置</span>
          </DropdownMenuItem>
          <DropdownMenuSeparator className="bg-white/5 my-2" />
          <DropdownMenuItem className="rounded-xl h-11 cursor-pointer gap-3 text-rose-500 focus:text-rose-500 focus:bg-rose-500/10 transition-colors">
            <LogOut className="h-4 w-4" />
            <span className="font-bold text-sm tracking-tight">退出登录</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  )
}
