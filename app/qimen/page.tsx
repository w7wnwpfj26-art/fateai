"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Grid3X3, Clock, Zap, Briefcase, Coins, Heart, Activity } from "lucide-react"
import { useAIStream } from "@/hooks/useAIStream"
import { AIResponse } from "@/components/home/ai-response"
import { toast } from "sonner"
import Magnetic from "@/components/ui/magnetic"

const categories = [
  { id: "strategy", label: "运筹", icon: Zap },
  { id: "career", label: "事业", icon: Briefcase },
  { id: "wealth", label: "求财", icon: Coins },
  { id: "love", label: "姻缘", icon: Heart },
  { id: "health", label: "康养", icon: Activity },
]

const panTypes = [
  { id: "rotate", label: "转盘" },
  { id: "fly", label: "飞盘" },
]

export default function QimenPage() {
  const [time, setTime] = useState("")
  const [date, setDate] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("strategy")
  const [selectedPan, setSelectedPan] = useState("rotate")
  const [question, setQuestion] = useState("")

  const { response, isStreaming, error, sendMessage, reset, stop } = useAIStream({
    type: "qimen",
    context: "你是一位奇门遁甲大师。请根据用户提供的起局参数（类别、盘式、时间）和所求之事，进行专业的奇门排盘分析。请详细解读九星、八门、八神、奇仪的象义及其相互关系，给出最终的断语和建议。\n\n最后请按照以下格式提供总结：\n[运势得分：数字]\n[关键词：词语1，词语2，词语3]",
  })

  const handleSubmit = () => {
    if (question.trim().length < 5) {
      toast.error("起局需诚心，请至少输入5个字符描述所求之事")
      return
    }
    const context = `奇门起局参数：类别 - ${selectedCategory}, 盘式 - ${selectedPan}, 时间 - ${date} ${time}`
    sendMessage(question, context)
    toast.success("正在根据当前时空坐标起局并解析...")
  }

  useEffect(() => {
    const update = () => {
      const now = new Date()
      setTime(
        now.toLocaleTimeString("zh-CN", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        })
      )
      setDate(
        now.toLocaleDateString("zh-CN", {
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
        })
      )
    }
    update()
    const interval = setInterval(update, 1000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="relative min-h-full">
      {/* Subtle Chinese pattern background */}
      <div className="pointer-events-none absolute inset-0 opacity-[0.03]">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `repeating-conic-gradient(rgba(139,92,246,0.1) 0% 25%, transparent 0% 50%)`,
            backgroundSize: "60px 60px",
          }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-4xl px-6 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-4"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-red-600 to-red-800 text-white font-bold text-lg">
            奇
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-wider">
              QIMEN DUNJIA
            </h1>
            <p className="text-xs text-muted-foreground tracking-widest">
              奇门遁甲
            </p>
          </div>
          <Badge variant="outline" className="ml-auto bg-amber-500/10 text-amber-500 border-amber-500/30">
            PRO
          </Badge>
        </motion.div>

        {/* Time & Pan Type */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mt-8 flex flex-wrap items-center justify-between gap-4"
        >
          {/* Pan type selection */}
          <div className="flex gap-2">
            {panTypes.map((pan) => (
              <Button
                key={pan.id}
                variant={selectedPan === pan.id ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedPan(pan.id)}
                className={selectedPan === pan.id ? "bg-primary" : ""}
              >
                {pan.label}
              </Button>
            ))}
          </div>

          {/* Time display */}
          <div className="text-right">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Clock className="h-4 w-4" />
              <span className="font-mono text-sm">{date}</span>
            </div>
            <span className="font-mono text-3xl font-bold tracking-wider gradient-text">
              {time}
            </span>
          </div>
        </motion.div>

        {/* Categories */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mt-8 flex flex-wrap gap-2"
        >
          {categories.map((cat) => {
            const Icon = cat.icon
            return (
              <Button
                key={cat.id}
                variant={selectedCategory === cat.id ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(cat.id)}
                className={`gap-2 ${
                  selectedCategory === cat.id
                    ? "bg-gradient-to-r from-violet-600 to-violet-700 text-white"
                    : ""
                }`}
              >
                <Icon className="h-4 w-4" />
                {cat.label}
              </Button>
            )
          })}
        </motion.div>

        {/* Nine Palace Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-8"
        >
          <div className="glass rounded-2xl p-6">
            <div className="grid grid-cols-3 gap-3">
              {["巽四", "离九", "坤二", "震三", "中五", "兑七", "艮八", "坎一", "乾六"].map(
                (palace, i) => (
                  <motion.div
                    key={palace}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.4 + i * 0.05 }}
                    className="flex aspect-square flex-col items-center justify-center rounded-xl border border-border/50 bg-card/50 p-3 transition-colors hover:border-primary/30 hover:bg-primary/5"
                  >
                    <span className="text-lg font-bold">{palace[0]}</span>
                    <span className="text-xs text-muted-foreground">
                      {palace[1]}宫
                    </span>
                  </motion.div>
                )
              )}
            </div>
          </div>
        </motion.div>

        {/* Question Input & Execute */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-8"
        >
          <div className="glass rounded-2xl p-6 border border-primary/20">
            <label className="block text-sm font-semibold text-foreground mb-3">
              所求何事？请描述您想占卜的问题
            </label>
            <div className="flex flex-col sm:flex-row gap-4">
              <Textarea
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="例如：近期事业上有个重要决策，不知该如何选择？或：想问问这段感情能否修成正果？"
                className="min-h-[100px] flex-1 rounded-xl border-2 border-border/50 bg-background/80 px-4 py-3 text-base outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20 placeholder:text-muted-foreground/60 resize-none"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault()
                    handleSubmit()
                  }
                }}
              />
              <div className="sm:self-end">
              <Magnetic strength={0.2}>
                <Button
                  size="lg"
                  onClick={handleSubmit}
                  disabled={isStreaming}
                  className="gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-amber-600 px-8 text-lg font-bold hover:from-violet-500 hover:to-amber-500 shadow-xl shadow-violet-900/20 w-full sm:w-auto"
                >
                  {isStreaming ? (
                    <>
                      <Clock className="h-5 w-5 animate-spin" />
                      起局中...
                    </>
                  ) : (
                    <>
                      <Grid3X3 className="h-5 w-5" />
                      起局
                    </>
                  )}
                </Button>
              </Magnetic>
              </div>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              至少输入 5 个字符，诚心发问方能感应天机
            </p>
          </div>
        </motion.div>

        {/* AI Response Area */}
        <div className="mt-12">
          <AIResponse
            response={response}
            isStreaming={isStreaming}
            error={error}
            onStop={stop}
            onReset={() => {
              reset()
              setQuestion("")
            }}
          />
        </div>
      </div>
    </div>
  )
}
