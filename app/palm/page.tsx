"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Hand, Upload, Camera, Sun, Maximize, ArrowLeft } from "lucide-react"
import Link from "next/link"

const tips = [
  { icon: Sun, title: "光线充足", sub: "确保掌纹清晰可见" },
  { icon: Hand, title: "手掌平展", sub: "五指自然分开" },
  { icon: Maximize, title: "正面拍摄", sub: "手掌正对镜头" },
]

export default function PalmPage() {
  const [image, setImage] = useState<string | null>(null)

  return (
    <div className="mx-auto max-w-2xl px-6 py-8">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/" className="text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <h1 className="text-2xl font-bold">手相分析</h1>
      </div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="mt-2 text-muted-foreground"
      >
        上传手掌照片，让 AI 解读你的命运轨迹
      </motion.p>

      {/* Upload Area */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="mt-8"
      >
        <label className="group cursor-pointer">
          <div className="flex flex-col items-center gap-4 rounded-2xl border-2 border-dashed border-border/50 bg-card/30 p-12 transition-all hover:border-primary/30 hover:bg-primary/5">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary transition-transform group-hover:scale-110">
              <Upload className="h-6 w-6" />
            </div>
            <div className="text-center">
              <p className="font-semibold">选择照片</p>
              <p className="text-sm text-muted-foreground">
                支持 JPG、PNG 格式
              </p>
            </div>
          </div>
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) setImage(URL.createObjectURL(file))
            }}
          />
        </label>
      </motion.div>

      {/* Tips */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="mt-8 glass rounded-2xl p-5"
      >
        <h3 className="mb-4 text-sm font-semibold">拍摄建议</h3>
        <div className="grid grid-cols-3 gap-4">
          {tips.map((tip) => {
            const Icon = tip.icon
            return (
              <div key={tip.title} className="text-center">
                <Icon className="mx-auto h-5 w-5 text-primary" />
                <p className="mt-2 text-sm font-medium">{tip.title}</p>
                <p className="text-xs text-muted-foreground">{tip.sub}</p>
              </div>
            )
          })}
        </div>
      </motion.div>

      {/* Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="mt-8 grid grid-cols-3 gap-4"
      >
        {[
          { value: "1,849", label: "用户已使用" },
          { value: "60秒", label: "快速分析" },
          { value: "AI驱动", label: "智能识别" },
        ].map((stat) => (
          <div key={stat.label} className="text-center">
            <p className="text-2xl font-bold">{stat.value}</p>
            <p className="text-xs text-muted-foreground">{stat.label}</p>
          </div>
        ))}
      </motion.div>
    </div>
  )
}
