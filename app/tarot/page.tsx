"use client"

import { useState, useRef, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Layers, Sparkles, RotateCw, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { AIResponse } from "@/components/home/ai-response"

const tarotCards = [
  "愚者", "魔术师", "女祭司", "女皇", "皇帝", "教皇",
  "恋人", "战车", "力量", "隐者", "命运之轮", "正义",
  "倒吊人", "死神", "节制", "恶魔", "塔", "星星",
  "月亮", "太阳", "审判", "世界",
]

const positions = ["过去", "现在", "未来"]

export default function TarotPage() {
  const [question, setQuestion] = useState("")
  const [phase, setPhase] = useState<"input" | "selecting" | "reading">("input")
  const [selectedCards, setSelectedCards] = useState<string[]>([])
  const [flippedCards, setFlippedCards] = useState<boolean[]>([false, false, false])
  
  // AI Reading states
  const [aiResponse, setAiResponse] = useState("")
  const [isStreaming, setIsStreaming] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const abortControllerRef = useRef<AbortController | null>(null)

  const startReading = () => {
    if (question.trim().length < 5) {
      toast.error("问题太短了，请至少输入5个字符以诚心感应")
      return
    }
    setPhase("selecting")
    // Randomly select 3 cards
    const shuffled = [...tarotCards].sort(() => Math.random() - 0.5)
    setSelectedCards(shuffled.slice(0, 3))
    setFlippedCards([false, false, false])
    setAiResponse("")
    setError(null)
  }

  const flipCard = (index: number) => {
    if (flippedCards[index]) return
    const newFlipped = [...flippedCards]
    newFlipped[index] = true
    setFlippedCards(newFlipped)

    if (newFlipped.every(Boolean)) {
      setTimeout(() => {
        setPhase("reading")
        fetchAIInterpretation()
      }, 1000)
    }
  }

  const fetchAIInterpretation = async () => {
    setIsStreaming(true)
    setError(null)
    setAiResponse("")
    
    abortControllerRef.current = new AbortController()

    try {
      const response = await fetch("/api/ai/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "tarot",
          question,
          context: `用户抽中的三张牌阵是：过去 - ${selectedCards[0]}，现在 - ${selectedCards[1]}，未来 - ${selectedCards[2]}。请结合牌阵位置和牌义进行详细解读。\n\n最后请按照以下格式提供总结：\n[运势得分：数字]\n[关键词：词语1，词语2，词语3]`,
        }),
        signal: abortControllerRef.current.signal,
      })

      if (!response.ok) {
        throw new Error("天机连接失败，请稍后再试")
      }

      const reader = response.body?.getReader()
      if (!reader) throw new Error("无法读取天机感应")

      const decoder = new TextDecoder()
      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const chunk = decoder.decode(value)
        const lines = chunk.split("\n")

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const data = JSON.parse(line.slice(6))
              if (data.token) {
                setAiResponse((prev) => prev + data.token)
              }
              if (data.done) {
                setIsStreaming(false)
              }
              if (data.error) {
                throw new Error(data.error)
              }
            } catch (e) {
              console.error("解析天机出错:", e)
            }
          }
        }
      }
    } catch (err: any) {
      if (err.name === "AbortError") return
      setError(err.message || "天机中断，请重新召唤")
      setIsStreaming(false)
      toast.error("天机感应中断")
    }
  }

  const stopReading = () => {
    abortControllerRef.current?.abort()
    setIsStreaming(false)
  }

  const reset = () => {
    stopReading()
    setPhase("input")
    setSelectedCards([])
    setFlippedCards([false, false, false])
    setQuestion("")
    setAiResponse("")
    setError(null)
  }

  useEffect(() => {
    return () => stopReading()
  }, [])

  return (
    <div className="relative min-h-full bg-gradient-to-b from-amber-50/50 via-background to-background dark:from-amber-950/20">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/3 top-20 h-60 w-60 rounded-full bg-amber-500/5 blur-[100px]" />
        <div className="absolute right-1/3 bottom-20 h-60 w-60 rounded-full bg-violet-500/5 blur-[100px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-3xl px-6 py-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-amber-500/20 bg-amber-500/5 px-4 py-1.5 text-sm text-amber-600 dark:text-amber-400">
            <Layers className="h-4 w-4" />
            心灵指引
          </div>
          <h1 className="text-3xl font-bold sm:text-4xl">
            <span className="gradient-text">塔罗牌占卜</span>
          </h1>
        </motion.div>

        <AnimatePresence mode="wait">
          {phase === "input" && (
            <motion.div
              key="input"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mx-auto mt-10 max-w-lg"
            >
              <div className="glass rounded-2xl p-6">
                <textarea
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="例如：我最近的职业发展会顺遂吗？"
                  rows={3}
                  className="w-full resize-none rounded-xl bg-transparent px-3 py-2 text-base outline-none placeholder:text-muted-foreground/50"
                />
                <Button
                  onClick={startReading}
                  disabled={question.trim().length < 5}
                  className="mt-3 w-full gap-2 rounded-xl bg-gradient-to-r from-amber-600 to-violet-600 text-white hover:from-amber-500 hover:to-violet-500"
                >
                  <Sparkles className="h-4 w-4" />
                  进入静思
                </Button>
              </div>
            </motion.div>
          )}

          {(phase === "selecting" || phase === "reading") && (
            <motion.div
              key="cards"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mt-12"
            >
              <p className="mb-8 text-center text-sm text-muted-foreground">
                {phase === "selecting"
                  ? "点击翻开每张牌，揭示你的命运"
                  : "你的三牌阵已揭示"}
              </p>

              <div className="flex justify-center gap-6 sm:gap-10">
                {selectedCards.map((card, i) => (
                  <div key={i} className="flex flex-col items-center gap-3">
                    <span className="text-xs font-medium text-muted-foreground">
                      {positions[i]}
                    </span>
                    <motion.div
                      onClick={() => flipCard(i)}
                      whileHover={!flippedCards[i] ? { scale: 1.05 } : {}}
                      whileTap={!flippedCards[i] ? { scale: 0.95 } : {}}
                      className="cursor-pointer perspective-1000"
                    >
                      <motion.div
                        animate={{ rotateY: flippedCards[i] ? 180 : 0 }}
                        transition={{ duration: 0.6, type: "spring" }}
                        className="relative h-48 w-32 sm:h-56 sm:w-36"
                        style={{ transformStyle: "preserve-3d" }}
                      >
                        {/* Card Back */}
                        <div
                          className="absolute inset-0 flex items-center justify-center rounded-xl border-2 border-amber-500/30 bg-gradient-to-br from-violet-900 to-indigo-950 shadow-xl"
                          style={{ backfaceVisibility: "hidden" }}
                        >
                          <div className="flex h-20 w-20 items-center justify-center rounded-full border border-amber-500/30">
                            <Sparkles className="h-8 w-8 text-amber-400/50" />
                          </div>
                        </div>

                        {/* Card Front */}
                        <div
                          className="absolute inset-0 flex flex-col items-center justify-center rounded-xl border-2 border-amber-400/40 bg-gradient-to-br from-amber-50 to-white p-4 shadow-xl dark:from-amber-950/80 dark:to-indigo-950/80"
                          style={{
                            backfaceVisibility: "hidden",
                            transform: "rotateY(180deg)",
                          }}
                        >
                          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-violet-500 shadow-lg">
                            <Layers className="h-6 w-6 text-white" />
                          </div>
                          <span className="text-lg font-bold gradient-text">
                            {card}
                          </span>
                          <span className="mt-1 text-xs text-muted-foreground">
                            {positions[i]}之位
                          </span>
                        </div>
                      </motion.div>
                    </motion.div>
                  </div>
                ))}
              </div>

              {phase === "reading" && (
                <div className="mx-auto mt-12 w-full max-w-4xl">
                  <div className="mb-10 flex flex-col items-center justify-center space-y-4">
                    <div className="flex gap-4">
                      {selectedCards.map((card, i) => (
                        <div key={i} className="flex items-center gap-2 rounded-full bg-primary/5 px-4 py-1.5 border border-primary/10">
                          <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">{positions[i]}</span>
                          <span className="text-sm font-bold text-primary">{card}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <AIResponse 
                    response={aiResponse}
                    isStreaming={isStreaming}
                    error={error}
                    onStop={stopReading}
                    onReset={reset}
                  />
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
