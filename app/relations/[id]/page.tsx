"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import Link from "next/link"
import { Heart, ArrowLeft, Send } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { useAIStream } from "@/hooks/useAIStream"
import { AIResponse } from "@/components/home/ai-response"
import { toast } from "sonner"
import { useParams } from "next/navigation"
import { shakeHexagram, formatHexagramInfo } from "@/lib/fortune/liuyao"

const BOOKS: Record<string, { title: string; subtitle: string; question: string; color: string }> = {
  passion: {
    title: "激情与性张力",
    subtitle: "Passion & Desire",
    question: "你们是灵魂伴侣，还是肉体沉沦？",
    color: "from-rose-900 to-rose-950",
  },
  karma: {
    title: "虐恋与宿命",
    subtitle: "Karma & Toxic",
    question: "相爱相杀，是前世欠下的债吗？",
    color: "from-zinc-800 to-zinc-950",
  },
  destiny: {
    title: "正缘与归宿",
    subtitle: "Destiny & Marriage",
    question: "Ta会是那个陪你走到最后的人吗？",
    color: "from-amber-800 to-amber-950",
  },
  wealth: {
    title: "搞钱合伙人",
    subtitle: "Wealth Partner",
    question: "和Ta在一起，是发财还是破财？",
    color: "from-emerald-800 to-emerald-950",
  },
  family: {
    title: "家族能量场",
    subtitle: "Family Dynamics",
    question: "谁是家里的'王'？谁在默默付出？",
    color: "from-indigo-800 to-indigo-950",
  },
}

export default function RelationDetailPage() {
  const params = useParams()
  const id = params?.id as string
  const book = id && BOOKS[id]
  const [query, setQuery] = useState("")

  const { response, isStreaming, error, sendMessage, reset, stop } = useAIStream({
    type: "relations",
  })

  if (!book) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-16 text-center">
        <div className="glass rounded-2xl p-12">
          <h2 className="text-xl font-bold text-white">
            未找到该关系主题
          </h2>
          <p className="mt-3 text-muted-foreground">
            请返回藏书阁选择其他主题
          </p>
          <Link href="/relations">
            <Button variant="outline" className="mt-6 gap-2">
              <ArrowLeft className="h-4 w-4" />
              返回藏书阁
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  const handleSubmit = () => {
    if (query.trim().length < 5) {
      toast.error("请至少输入5个字符，描述你们的关系或困惑")
      return
    }
    const yaos = shakeHexagram()
    const hexagramInfo = formatHexagramInfo(yaos)
    const context = `${book.title}（${book.subtitle}）\n核心问题：${book.question}\n\n起卦信息：\n${hexagramInfo}`
    sendMessage(query, context)
    toast.success("正在为您分析关系密码...")
  }

  return (
    <div className="relative min-h-full bg-gradient-to-b from-amber-50/30 via-background to-background dark:from-amber-950/10">
      <div className="mx-auto max-w-4xl px-6 py-8">
        <Link
          href="/relations"
          className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          返回藏书阁
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`rounded-2xl bg-gradient-to-br ${book.color} border-2 border-white/10 p-8 mb-8`}
        >
          <div className="flex items-center gap-3 mb-2">
            <Heart className="h-6 w-6 text-white/80" />
            <span className="text-xs font-mono uppercase tracking-wider text-white/60">
              {book.subtitle}
            </span>
          </div>
          <h1 className="text-2xl font-bold text-white">{book.title}</h1>
          <p className="mt-2 text-white/70">{book.question}</p>
        </motion.div>

        {!response && !isStreaming && !error && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <p className="text-sm text-muted-foreground mb-3">
              描述你们的关系现状、困惑或想了解的问题，AI 将结合六爻起卦为您深度解读
            </p>
            <Textarea
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="例如：我们刚在一起三个月，感觉彼此性格有些差异，但相处还算愉快。想知道这段感情能走多远？"
              className="min-h-[120px] rounded-xl border-border/50 bg-card/50 resize-none"
            />
            <Button
              onClick={handleSubmit}
              disabled={isStreaming}
              className="mt-4 gap-2 rounded-xl bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500"
            >
              <Send className="h-4 w-4" />
              开始分析
            </Button>
          </motion.div>
        )}

        <AIResponse
          response={response}
          isStreaming={isStreaming}
          error={error}
          onStop={stop}
          onReset={reset}
        />
      </div>
    </div>
  )
}
