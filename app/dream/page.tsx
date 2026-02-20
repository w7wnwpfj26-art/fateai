"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Moon, Sparkles } from "lucide-react"
import { useAIStream } from "@/hooks/useAIStream"
import { AIResponse } from "@/components/home/ai-response"
import { toast } from "sonner"
import Magnetic from "@/components/ui/magnetic"

export default function DreamPage() {
  const [dreamText, setDreamText] = useState("")
  const { response, isStreaming, error, sendMessage, reset, stop } = useAIStream({
    type: "dream",
    context: "请根据用户描述的梦境内容进行详细解析。请结合传统解梦智慧（如《周公解梦》）和现代心理学（如荣格、弗洛伊德）进行深度解读，提供象征意义、潜意识提示及建议。\n\n最后请按照以下格式提供总结：\n[运势得分：数字]\n[关键词：词语1，词语2，词语3]",
  })

  const handleSubmit = () => {
    if (dreamText.trim().length < 10) {
      toast.error("请详细描述你的梦境，至少输入10个字符")
      return
    }
    sendMessage(dreamText)
    toast.success("梦境解析已启动，请静候启示...")
  }

  return (
    <div className="relative min-h-full overflow-hidden">
      {/* Starry background */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-indigo-950/30 via-violet-950/20 to-background">
        {/* Stars */}
        {[...Array(50)].map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full bg-white"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 60}%`,
              width: `${Math.random() * 2 + 1}px`,
              height: `${Math.random() * 2 + 1}px`,
              opacity: Math.random() * 0.5 + 0.2,
              animation: `shimmer ${2 + Math.random() * 3}s ease-in-out infinite`,
              animationDelay: `${Math.random() * 3}s`,
            }}
          />
        ))}
      </div>

      {/* Glow orbs */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/4 top-10 h-60 w-60 rounded-full bg-indigo-500/8 blur-[100px]" />
        <div className="absolute right-1/4 top-40 h-40 w-40 rounded-full bg-violet-500/8 blur-[80px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-4xl px-6 py-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-indigo-500/20 bg-indigo-500/5 px-4 py-1.5 text-sm text-indigo-400">
            <Moon className="h-4 w-4" />
            解梦 · AI梦境分析
          </div>

          <h1 className="text-3xl font-bold sm:text-4xl">
            <span className="gradient-text">探索梦境的奥秘</span>
          </h1>
          <p className="mt-3 text-muted-foreground">
            结合传统解梦智慧与现代分析，为你揭示梦境深层含义
          </p>
        </motion.div>

        {/* Dream Input */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mt-10 mx-auto max-w-2xl"
        >
          <div className="glass rounded-2xl p-6">
            <h3 className="mb-3 text-sm font-semibold text-foreground/80">
              描述你的梦境
            </h3>
            <Textarea
              value={dreamText}
              onChange={(e) => setDreamText(e.target.value)}
              placeholder="请详细描述你的梦境内容，包括场景、人物、事件、感受等..."
              rows={6}
              className="resize-none border-0 bg-transparent text-base focus-visible:ring-0"
            />
            <div className="mt-3 flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                建议 10 字以上 · {dreamText.length}/1000
              </span>
              <Magnetic strength={0.2}>
                <Button
                  onClick={handleSubmit}
                  disabled={dreamText.trim().length < 10 || isStreaming}
                  className="gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500"
                >
                  <Sparkles className="h-4 w-4" />
                  开始解析
                </Button>
              </Magnetic>
            </div>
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
              setDreamText("")
            }}
          />
        </div>
      </div>
    </div>
  )
}
