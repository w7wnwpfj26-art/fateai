"use client"

import { motion } from "framer-motion"
import Link from "next/link"
import { Heart } from "lucide-react"

const books = [
  {
    id: "passion",
    title: "激情与性张力",
    subtitle: "Passion & Desire",
    question: "你们是灵魂伴侣，还是肉体沉沦？",
    color: "from-rose-900 to-rose-950",
    border: "border-rose-800/40",
    accent: "text-rose-300",
  },
  {
    id: "karma",
    title: "虐恋与宿命",
    subtitle: "Karma & Toxic",
    question: "相爱相杀，是前世欠下的债吗？",
    color: "from-zinc-800 to-zinc-950",
    border: "border-zinc-700/40",
    accent: "text-zinc-300",
  },
  {
    id: "destiny",
    title: "正缘与归宿",
    subtitle: "Destiny & Marriage",
    question: "Ta会是那个陪你走到最后的人吗？",
    color: "from-amber-800 to-amber-950",
    border: "border-amber-700/40",
    accent: "text-amber-300",
  },
  {
    id: "wealth",
    title: "搞钱合伙人",
    subtitle: "Wealth Partner",
    question: "和Ta在一起，是发财还是破财？",
    color: "from-emerald-800 to-emerald-950",
    border: "border-emerald-700/40",
    accent: "text-emerald-300",
  },
  {
    id: "family",
    title: "家族能量场",
    subtitle: "Family Dynamics",
    question: "谁是家里的'王'？谁在默默付出？",
    color: "from-indigo-800 to-indigo-950",
    border: "border-indigo-700/40",
    accent: "text-indigo-300",
  },
]

export default function RelationsPage() {
  return (
    <div className="relative min-h-full bg-gradient-to-b from-amber-50/30 via-background to-background dark:from-amber-950/10">
      <div className="mx-auto max-w-5xl px-6 py-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-rose-500/20 bg-rose-500/5 px-4 py-1.5 text-sm text-rose-500">
            <Heart className="h-4 w-4" />
            关系密码
          </div>
          <h1 className="text-3xl font-bold sm:text-4xl">
            关系密码<span className="gradient-text">藏书阁</span>
          </h1>
          <p className="mt-3 max-w-lg mx-auto text-muted-foreground">
            「看透关系本质，解锁命运密码」<br />
            从八字合盘到灵魂拷问，每一本都是你不敢面对的真相
          </p>
        </motion.div>

        {/* Books Grid */}
        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {books.map((book, i) => (
            <motion.div
              key={book.id}
              initial={{ opacity: 0, y: 30, rotateY: -15 }}
              animate={{ opacity: 1, y: 0, rotateY: 0 }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
            >
              <Link href={`/relations/${book.id}`} className="group block">
                <div
                  className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${book.color} ${book.border} border-2 p-6 shadow-xl transition-all duration-300 group-hover:scale-[1.02] group-hover:shadow-2xl`}
                  style={{ minHeight: "220px" }}
                >
                  {/* Decorative line */}
                  <div className="absolute right-4 top-4 text-xs font-mono opacity-40 text-white/50">
                    —— 请选择你的剧本 ——
                  </div>

                  <div className="flex h-full flex-col justify-end">
                    <h3 className="text-xl font-bold text-white">
                      {book.title}
                    </h3>
                    <p className={`mt-1 text-xs font-mono uppercase tracking-wider ${book.accent}`}>
                      {book.subtitle}
                    </p>
                    <p className="mt-3 text-sm text-white/70">
                      {book.question}
                    </p>
                  </div>

                  {/* Subtle pattern */}
                  <div className="absolute inset-0 opacity-5 mix-blend-overlay">
                    <div
                      className="h-full w-full"
                      style={{
                        backgroundImage:
                          "repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(255,255,255,0.1) 10px, rgba(255,255,255,0.1) 11px)",
                      }}
                    />
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )
}
