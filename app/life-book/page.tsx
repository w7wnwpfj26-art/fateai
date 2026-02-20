"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { BookOpen, Heart, Briefcase, Coins, Plus } from "lucide-react"
import { useAIStream } from "@/hooks/useAIStream"
import { AIResponse } from "@/components/home/ai-response"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "sonner"

const sections = [
  { id: "overview", label: "概览", icon: BookOpen },
  { id: "love", label: "感情运势", icon: Heart },
  { id: "career", label: "事业发展", icon: Briefcase },
  { id: "wealth", label: "财运机遇", icon: Coins },
]

const HOURS = Array.from({ length: 24 }, (_, i) => ({
  value: i.toString(),
  label: `${i.toString().padStart(2, "0")}:00`,
  name: ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"][Math.floor(i / 2) % 12] + (i % 2 ? "初" : "正"),
}))

export default function LifeBookPage() {
  const [open, setOpen] = useState(false)
  const [birthYear, setBirthYear] = useState("")
  const [birthMonth, setBirthMonth] = useState("")
  const [birthDay, setBirthDay] = useState("")
  const [birthHour, setBirthHour] = useState("")
  const [gender, setGender] = useState<"male" | "female" | "">("")

  const { response, isStreaming, error, sendMessage, reset, stop } = useAIStream({
    type: "lifebook",
  })

  const handleCreate = () => {
    if (!birthYear || !birthMonth || !birthDay || !birthHour) {
      toast.error("请完整填写生辰信息")
      return
    }
    const year = parseInt(birthYear)
    const month = parseInt(birthMonth)
    const day = parseInt(birthDay)
    const hour = parseInt(birthHour)
    if (year < 1900 || year > 2030) {
      toast.error("请填写有效的出生年份")
      return
    }
    if (month < 1 || month > 12 || day < 1 || day > 31) {
      toast.error("请填写有效的月日")
      return
    }

    const context = `公历：${year}年${month}月${day}日 ${hour}时\n${gender ? `性别：${gender === "male" ? "男" : "女"}` : ""}`
    sendMessage("请根据我的生辰信息，生成八字命书解读，涵盖感情、事业、财运等维度。", context)
    setOpen(false)
    toast.success("正在生成您的命书...")
  }

  const hasResult = response || isStreaming || error

  return (
    <div className="relative min-h-full">
      <div className="mx-auto max-w-4xl px-6 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3"
        >
          <BookOpen className="h-6 w-6 text-primary" />
          <h1 className="text-2xl font-bold">八字命书</h1>
        </motion.div>

        <AnimatePresence mode="wait">
          {!hasResult ? (
            <motion.div
              key="intro"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-6"
            >
              <div className="flex gap-2">
                {sections.map((section) => {
                  const Icon = section.icon
                  return (
                    <Button key={section.id} variant="outline" size="sm" className="gap-2">
                      <Icon className="h-4 w-4" />
                      {section.label}
                    </Button>
                  )
                })}
              </div>

              <div className="mt-16 text-center">
                <h2 className="text-2xl font-bold">
                  <span className="gradient-text">感情·事业·财运·全方位命理解读</span>
                </h2>

                <div className="mt-8 flex justify-center gap-8">
                  {[
                    { label: "感情运势", sub: "姻缘桃花分析", count: "50,000+ 字" },
                    { label: "事业发展", sub: "职场晋升指南", count: "50,000+ 字" },
                    { label: "财运机遇", sub: "投资理财建议", count: "50,000+ 字" },
                  ].map((item, i) => (
                    <motion.div
                      key={item.label}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4 + i * 0.1 }}
                      className="text-center"
                    >
                      <h3 className="text-lg font-bold">{item.label}</h3>
                      <p className="text-sm text-muted-foreground">{item.sub}</p>
                      <p className="mt-1 text-xs text-primary">{item.count}</p>
                    </motion.div>
                  ))}
                </div>

                <div className="mt-6 text-sm text-muted-foreground">
                  100,000+ 字深度分析 · 50+ 维度解读 · 终身运势预测
                </div>

                <Dialog open={open} onOpenChange={setOpen}>
                  <DialogTrigger asChild>
                    <Button
                      size="lg"
                      className="mt-8 gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-violet-700 px-8 text-lg font-semibold hover:from-violet-500 hover:to-violet-600"
                    >
                      <Plus className="h-5 w-5" />
                      创建我的命书
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                      <DialogTitle>输入生辰信息</DialogTitle>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="grid grid-cols-3 gap-4">
                        <div>
                          <Label>出生年</Label>
                          <Input
                            type="number"
                            placeholder="如 1990"
                            value={birthYear}
                            onChange={(e) => setBirthYear(e.target.value)}
                            min={1900}
                            max={2030}
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label>出生月</Label>
                          <Input
                            type="number"
                            placeholder="1-12"
                            value={birthMonth}
                            onChange={(e) => setBirthMonth(e.target.value)}
                            min={1}
                            max={12}
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label>出生日</Label>
                          <Input
                            type="number"
                            placeholder="1-31"
                            value={birthDay}
                            onChange={(e) => setBirthDay(e.target.value)}
                            min={1}
                            max={31}
                            className="mt-1"
                          />
                        </div>
                      </div>
                      <div>
                        <Label>出生时辰</Label>
                        <Select value={birthHour} onValueChange={setBirthHour}>
                          <SelectTrigger className="mt-1">
                            <SelectValue placeholder="选择时辰" />
                          </SelectTrigger>
                          <SelectContent>
                            {HOURS.map((h) => (
                              <SelectItem key={h.value} value={h.value}>
                                {h.label} ({h.name})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>性别（可选，用于更精准解读）</Label>
                        <Select value={gender} onValueChange={(v: "male" | "female" | "") => setGender(v)}>
                          <SelectTrigger className="mt-1">
                            <SelectValue placeholder="选择性别" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="male">男</SelectItem>
                            <SelectItem value="female">女</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <Button onClick={handleCreate} className="w-full">
                      生成命书
                    </Button>
                  </DialogContent>
                </Dialog>

                <p className="mt-3 text-xs text-muted-foreground">
                  您的生辰信息将被安全加密存储
                </p>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-8"
            >
              <AIResponse
                response={response}
                isStreaming={isStreaming}
                error={error}
                onStop={stop}
                onReset={reset}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
