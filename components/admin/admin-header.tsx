"use client"

import { Button } from "@/components/ui/button"
import { Shield, LogOut } from "lucide-react"
import { useRouter } from "next/navigation"

export function AdminHeader() {
  const router = useRouter()

  const logout = async () => {
    await fetch("/api/admin/logout", { method: "POST" })
    router.push("/admin/login")
  }

  return (
    <header className="flex h-14 items-center justify-between border-b border-border/50 bg-white/70 px-6 backdrop-blur dark:bg-zinc-900/70">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Shield className="h-4 w-4 text-primary" />
        管理后台
      </div>
      <Button variant="outline" size="sm" className="gap-2" onClick={logout}>
        <LogOut className="h-4 w-4" />
        退出登录
      </Button>
    </header>
  )
}
