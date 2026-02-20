"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Sparkles, ArrowLeft, RotateCw } from "lucide-react"
import Link from "next/link"

const fortunes = [
  { sign: "上上签", poem: "飞龙在天利见大人，事业腾飞正当时。", advice: "万事顺遂，勇往直前，贵人相助。" },
  { sign: "上签", poem: "春风得意马蹄疾，一日看尽长安花。", advice: "运势上升，把握机会，适合行动。" },
  { sign: "中上签", poem: "守得云开见月明，柳暗花明又一村。", advice: "坚持努力，即将迎来转机。" },
  { sign: "中签", poem: "竹篮打水一场空，但求心安理得时。", advice: "平稳前行，不宜冒进，修身养性。" },
  { sign: "中下签", poem: "前路坎坷须谨慎，三思而后行为妙。", advice: "谨慎行事，避免冲动决策。" },
  { sign: "下签", poem: "暗夜行路灯未明，守旧待时方为上。", advice: "宜守不宜攻，等待时机。" },
]

export default function FortunePage() {
  const [isShaking, setIsShaking] = useState(false)
  const [result, setResult] = useState<typeof fortunes[0] | null>(null)
  const [showResult, setShowResult] = useState(false)

  const drawFortune = () => {
    setIsShaking(true)
    setShowResult(false)
    setResult(null)

    setTimeout(() => {
      setIsShaking(false)
      const random = fortunes[Math.floor(Math.random() * fortunes.length)]
      setResult(random)
      setTimeout(() => setShowResult(true), 300)
    }, 2000)
  }

  const reset = () => {
    setResult(null)
    setShowResult(false)
  }

  const today = new Date()
  const month = today.getMonth() + 1
  const day = today.getDate()

  return (
    <div className="relative min-h-full overflow-hidden bg-gradient-to-b from-amber-950/20 via-background to-background">
      {/* Background decorations */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-10 top-20 h-40 w-40 rounded-full bg-amber-500/5 blur-[80px]" />
        <div className="absolute right-10 bottom-20 h-40 w-40 rounded-full bg-violet-500/5 blur-[80px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-lg px-6 py-8">
        {/* Back button */}
        <Link
          href="/"
          className="mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          返回首页
        </Link>

        <div className="text-center">
          {/* Date */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <div className="inline-flex items-center gap-3 rounded-full border border-amber-500/20 bg-amber-500/5 px-5 py-2">
              <Sparkles className="h-4 w-4 text-amber-500" />
              <span className="text-lg font-bold gradient-text">
                {month}月{day}日
              </span>
              <span className="text-sm text-muted-foreground">今日灵签</span>
            </div>
          </motion.div>

          {/* Fortune stick container */}
          <AnimatePresence mode="wait">
            {!showResult ? (
              <motion.div
                key="container"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="flex flex-col items-center"
              >
                <motion.div
                  animate={
                    isShaking
                      ? {
                          rotate: [-3, 3, -3, 3, -2, 2, -1, 1, 0],
                          y: [0, -5, 0, -5, 0, -3, 0, -2, 0],
                        }
                      : {}
                  }
                  transition={
                    isShaking
                      ? { duration: 2, repeat: 0 }
                      : {}
                  }
                  className="relative mb-8"
                >
                  {/* Stick container visual */}
                  <div className="relative mx-auto flex h-64 w-44 flex-col items-center justify-end rounded-t-[50%] rounded-b-2xl border-2 border-amber-800/40 bg-gradient-to-b from-amber-900/60 to-amber-950/80 p-4 shadow-xl shadow-amber-900/20">
                    {/* Sticks */}
                    {[...Array(8)].map((_, i) => (
                      <motion.div
                        key={i}
                        animate={
                          isShaking
                            ? {
                                rotate: [(i - 4) * 2, (4 - i) * 2, (i - 4) * 2],
                                y: [0, -10 - Math.random() * 20, 0],
                              }
                            : { rotate: (i - 4) * 3 }
                        }
                        transition={
                          isShaking
                            ? {
                                duration: 0.3,
                                repeat: 6,
                                delay: i * 0.05,
                              }
                            : {}
                        }
                        className="absolute top-6"
                        style={{ left: `${30 + i * 10}px` }}
                      >
                        <div className="h-32 w-1.5 rounded-full bg-gradient-to-t from-amber-700 to-amber-200 shadow-sm" />
                      </motion.div>
                    ))}

                    {/* Decorative ring */}
                    <div className="absolute top-[55%] h-4 w-full rounded-full border border-amber-600/30 bg-amber-800/40" />
                  </div>
                </motion.div>

                <Button
                  onClick={drawFortune}
                  disabled={isShaking}
                  size="lg"
                  className="rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 px-8 text-lg font-bold text-white shadow-lg shadow-amber-500/20 hover:from-amber-400 hover:to-amber-500"
                >
                  {isShaking ? (
                    <>
                      <RotateCw className="mr-2 h-5 w-5 animate-spin" />
                      求签中...
                    </>
                  ) : (
                    <>
                      <Sparkles className="mr-2 h-5 w-5" />
                      开启好运
                    </>
                  )}
                </Button>
              </motion.div>
            ) : (
              <motion.div
                key="result"
                initial={{ opacity: 0, y: 30, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.6, type: "spring" }}
                className="mx-auto max-w-sm"
              >
                <div className="glass rounded-2xl p-8 text-center">
                  <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-amber-600 shadow-lg shadow-amber-500/20">
                    <Sparkles className="h-8 w-8 text-white" />
                  </div>

                  <h2 className="text-2xl font-bold gradient-text">
                    {result?.sign}
                  </h2>

                  <div className="my-6 border-t border-b border-border/50 py-4">
                    <p className="text-base italic text-foreground/80">
                      「{result?.poem}」
                    </p>
                  </div>

                  <div className="rounded-xl bg-primary/5 p-4">
                    <p className="text-sm font-medium text-primary">
                      签语解读
                    </p>
                    <p className="mt-2 text-sm text-muted-foreground">
                      {result?.advice}
                    </p>
                  </div>

                  <Button
                    onClick={reset}
                    variant="outline"
                    className="mt-6 gap-2"
                  >
                    <RotateCw className="h-4 w-4" />
                    再抽一签
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
