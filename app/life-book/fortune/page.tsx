"use client"

import { motion } from "framer-motion"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import {
  CalendarDays,
  Sun,
  Calendar,
  TrendingUp,
  Zap,
  Plus,
  CheckCircle,
} from "lucide-react"

const periods = [
  { id: "daily", label: "今日运势", sub: "查看今天的运势", icon: Sun },
  { id: "monthly", label: "本月运势", sub: "查看本月运程", icon: Calendar },
  { id: "yearly", label: "流年运势", sub: "查看全年运势", icon: CalendarDays },
  { id: "decade", label: "十年大运", sub: "查看大运走势", icon: TrendingUp },
]

const features = [
  { icon: Zap, title: "永久保存", sub: "随时查看，无需重复输入" },
  { icon: CheckCircle, title: "精准排盘", sub: "基于真太阳时的专业八字" },
  { icon: TrendingUp, title: "AI深度解读", sub: "个性化的命理分析" },
]

export default function FortuneTimeline() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-3"
      >
        <CalendarDays className="h-6 w-6 text-primary" />
        <h1 className="text-2xl font-bold">流年运势</h1>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4"
      >
        {periods.map((period) => {
          const Icon = period.icon
          return (
            <button
              key={period.id}
              className="flex flex-col items-center gap-2 rounded-xl border border-border/50 bg-card/50 p-4 transition-all hover:border-primary/30 hover:bg-primary/5"
            >
              <Icon className="h-5 w-5 text-primary" />
              <span className="text-sm font-semibold">{period.label}</span>
              <span className="text-xs text-muted-foreground">{period.sub}</span>
            </button>
          )
        })}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="mt-16 text-center"
      >
        <h2 className="text-2xl font-bold">
          <span className="gradient-text">开始您的运势之旅</span>
        </h2>
        <p className="mt-2 text-muted-foreground">
          查看运势需要先创建您的命书
        </p>

        <div className="mt-8 flex justify-center gap-8">
          {features.map((f, i) => {
            const Icon = f.icon
            return (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 + i * 0.1 }}
                className="flex flex-col items-center gap-2"
              >
                <Icon className="h-5 w-5 text-primary" />
                <span className="text-sm font-semibold">{f.title}</span>
                <span className="text-xs text-muted-foreground">{f.sub}</span>
              </motion.div>
            )
          })}
        </div>

        <Link href="/life-book">
          <Button
            size="lg"
            className="mt-8 gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-violet-700 px-8 hover:from-violet-500 hover:to-violet-600"
          >
            <Plus className="h-5 w-5" />
            立即创建我的命书
          </Button>
        </Link>
      </motion.div>
    </div>
  )
}
