"use client"

import { useState, useRef, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { ParticleBg } from "@/components/home/particle-bg"
import { FeatureCard } from "@/components/home/feature-card"
import {
  Send,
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
} from "lucide-react"
import { useAIStream } from "@/hooks/useAIStream"
import { AIResponse } from "@/components/home/ai-response"
import { shakeHexagram, formatHexagramInfo } from "@/lib/fortune/liuyao"
import { cn } from "@/lib/utils"
import Magnetic from "@/components/ui/magnetic"

const suggestions = [
  "今年我的事业运势如何？",
  "我和TA的感情能长久吗？",
  "近期有没有财运到来？",
  "我适合什么行业发展？",
  "今年会遇到贵人吗？",
]

const features = [
  {
    title: "奇门遁甲",
    description: "兵家奇术的战略智慧，洞察天机",
    href: "/qimen",
    icon: <Grid3X3 className="h-5 w-5" />,
    badge: "PRO",
    gradient: "bg-gradient-to-br from-amber-500/5 to-transparent",
  },
  {
    title: "塔罗牌",
    description: "探索内心，三牌阵指引前路方向",
    href: "/tarot",
    icon: <Layers className="h-5 w-5" />,
    badge: "NEW",
    gradient: "bg-gradient-to-br from-violet-500/5 to-transparent",
  },
  {
    title: "解梦",
    description: "AI 深度解析梦境奥秘与潜意识",
    href: "/dream",
    icon: <Moon className="h-5 w-5" />,
    badge: "NEW",
    gradient: "bg-gradient-to-br from-indigo-500/5 to-transparent",
  },
  {
    title: "八字命书",
    description: "100,000+ 字全方位命理深度解读",
    href: "/life-book",
    icon: <BookOpen className="h-5 w-5" />,
    gradient: "bg-gradient-to-br from-emerald-500/5 to-transparent",
  },
  {
    title: "关系合盘",
    description: "揭秘人际关系与情感密码",
    href: "/relations",
    icon: <Heart className="h-5 w-5" />,
    badge: "HOT",
    gradient: "bg-gradient-to-br from-rose-500/5 to-transparent",
  },
  {
    title: "流年运势",
    description: "从日运到大运，了解每个周期的命运轨迹",
    href: "/life-book/fortune",
    icon: <CalendarDays className="h-5 w-5" />,
    gradient: "bg-gradient-to-br from-sky-500/5 to-transparent",
  },
  {
    title: "面相分析",
    description: "AI 智能识别面部特征，解读命运密码",
    href: "/face",
    icon: <ScanFace className="h-5 w-5" />,
    badge: "体验",
    gradient: "bg-gradient-to-br from-pink-500/5 to-transparent",
  },
  {
    title: "手相分析",
    description: "上传手掌照片，揭示掌纹中的命运轨迹",
    href: "/palm",
    icon: <Hand className="h-5 w-5" />,
    badge: "体验",
    gradient: "bg-gradient-to-br from-orange-500/5 to-transparent",
  },
  {
    title: "人生K线",
    description: "运势可视化图表，像看股票一样看运势",
    href: "/life-kline",
    icon: <TrendingUp className="h-5 w-5" />,
    gradient: "bg-gradient-to-br from-teal-500/5 to-transparent",
  },
  {
    title: "今日灵签",
    description: "每日一签，开启好运之门",
    href: "/fortune",
    icon: <Sparkles className="h-5 w-5" />,
    badge: "免费",
    gradient: "bg-gradient-to-br from-yellow-500/5 to-transparent",
  },
]

import { toast } from "sonner"

export default function HomePage() {
  const [query, setQuery] = useState("")
  const [currentSuggestion, setCurrentSuggestion] = useState(0)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSuggestion((prev) => (prev + 1) % suggestions.length)
    }, 3000)
    return () => clearInterval(interval)
  }, [])

  const { response, isStreaming, error, sendMessage, reset, stop } = useAIStream({
    type: "liuyao",
  })

  const handleSubmit = () => {
    if (query.trim().length < 5) {
      toast.error("问题太短了，请至少输入5个字符以诚心感应")
      return
    }
    if (isStreaming) return
    
    // 摇卦并发送AI请求
    const yaos = shakeHexagram()
    const hexagramInfo = formatHexagramInfo(yaos)
    const enhancedContext = `${hexagramInfo}\n\n请在回复的最后，按照以下格式提供结构化总结：\n[综合评分：数字]\n[关键词：词语1，词语2，词语3]`
    sendMessage(query, enhancedContext)
    toast.success("已成功感应天机，正在为您解读...")
  }

  return (
    <div className="relative min-h-full overflow-hidden mesh-gradient">
      {/* Background Patterns */}
      <div className="absolute inset-0 z-0 bg-grid bg-grid-mask opacity-40" />
      <div className="bg-noise absolute inset-0 z-0 mix-blend-soft-light" />

      {/* Particle Background */}
      <ParticleBg />

      {/* Enhanced Background gradient orbs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-[10%] top-[10%] h-[600px] w-[600px] rounded-full bg-violet-600/10 blur-[120px] animate-pulse" />
        <div className="absolute -right-[10%] top-[20%] h-[600px] w-[600px] rounded-full bg-amber-500/10 blur-[120px] animate-pulse" style={{ animationDelay: "2s" }} />
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-6 py-20 lg:py-32">
        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
          className="text-center"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="mb-10 inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/5 px-6 py-2.5 text-[10px] font-black uppercase tracking-[0.3em] text-primary/80 backdrop-blur-2xl ring-1 ring-white/5"
          >
            <div className="h-1.5 w-1.5 rounded-full bg-primary animate-ping" />
            AI POWERED METAPHYSICS
          </motion.div>

          <h1 className="luxury-text text-6xl tracking-tighter sm:text-7xl lg:text-9xl">
            <span className="gradient-text pb-4 inline-block">命运在此揭晓</span>
          </h1>
          
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.8 }}
            className="mx-auto mt-8 max-w-2xl"
          >
            <p className="text-xl leading-relaxed text-muted-foreground/60 font-medium">
              融合千年智慧与尖端 AI
              <span className="mx-3 text-white/10">|</span>
              探索未知的命运轨迹
            </p>
          </motion.div>
        </motion.div>

        {/* Input Section */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.6 }}
          className="mx-auto mt-16 max-w-3xl"
        >
          <div className="premium-card relative group overflow-hidden rounded-[40px] p-2 shadow-2xl shadow-black/80 ring-1 ring-white/10">
            <div className="border-beam" />
            <div className="relative rounded-[32px] bg-background/20 p-4 backdrop-blur-3xl">
              <textarea
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="在此输入您的困惑，或是想占卜的问题..."
                rows={4}
                className="w-full resize-none bg-transparent px-6 py-6 text-xl font-medium outline-none placeholder:text-muted-foreground/30 leading-relaxed"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault()
                    handleSubmit()
                  }
                }}
              />
              <div className="flex items-center justify-between border-t border-white/5 px-6 py-4">
                <div className="flex items-center gap-6">
                  <div className="flex flex-col">
                    <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40">Characters</span>
                    <span className="text-sm font-bold text-muted-foreground/80">{query.length} / 500</span>
                  </div>
                  {query.length > 0 && query.length < 5 && (
                    <span className="text-[10px] font-black uppercase tracking-widest text-amber-500/60 animate-pulse bg-amber-500/10 px-2 py-1 rounded-md">
                      Min 5 required
                    </span>
                  )}
                </div>
                <Magnetic strength={0.2}>
                  <Button
                    size="lg"
                    onClick={handleSubmit}
                    disabled={query.trim().length < 5 || isStreaming}
                    className={cn(
                      "h-14 gap-4 rounded-2xl px-10 text-sm font-black uppercase tracking-widest transition-all duration-500",
                      "bg-primary text-primary-foreground shadow-2xl shadow-primary/20 hover:shadow-primary/40 hover:scale-[1.02]",
                      "disabled:opacity-30 disabled:grayscale"
                    )}
                  >
                    {isStreaming ? (
                      <>
                        <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        <span>Reading Cosmos</span>
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        <span>Invoke AI</span>
                      </>
                    )}
                  </Button>
                </Magnetic>
              </div>
            </div>
          </div>

          {/* Suggestion Pills */}
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <AnimatePresence mode="wait">
              <motion.p
                key={currentSuggestion}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
                className="text-sm text-muted-foreground"
              >
                试试问：
              </motion.p>
            </AnimatePresence>
            {suggestions.map((s, i) => (
              <button
                key={i}
                onClick={() => setQuery(s)}
                className="rounded-full border border-border/50 bg-card/50 px-3 py-1 text-xs text-muted-foreground backdrop-blur-sm transition-all hover:border-primary/30 hover:text-primary"
              >
                {s}
              </button>
            ))}
          </div>
        </motion.div>

        {/* AI Response */}
        <AIResponse
          response={response}
          isStreaming={isStreaming}
          error={error}
          onStop={stop}
          onReset={() => {
            reset()
            setQuery("")
          }}
        />

        {/* Features Grid */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="mt-16"
        >
          <h2 className="mb-6 text-center text-xl font-semibold">
            <span className="gradient-text">热门功能</span>
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, index) => (
              <FeatureCard key={feature.href} {...feature} index={index} />
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
