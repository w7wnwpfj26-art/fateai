"use client"

import { motion } from "framer-motion"
import { Info, Shield, Globe, Zap, Users } from "lucide-react"

const stats = [
  { value: "100万+", label: "全球用户" },
  { value: "95%", label: "准确率" },
  { value: "50+", label: "服务国家" },
]

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-sm text-primary">
          <Info className="h-4 w-4" />
          关于我们
        </div>
        <h1 className="text-3xl font-bold sm:text-4xl">
          <span className="gradient-text">传承千年智慧，引领未来占卜</span>
        </h1>
        <p className="mt-4 text-muted-foreground leading-relaxed">
          致力于将传统玄学智慧与现代人工智能技术完美融合，
          为全球用户提供精准、专业的命理分析和人生指导服务。
        </p>
      </motion.div>

      {/* Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="mt-12 grid grid-cols-3 gap-6"
      >
        {stats.map((stat) => (
          <div key={stat.label} className="text-center">
            <p className="text-3xl font-bold gradient-text">{stat.value}</p>
            <p className="mt-1 text-sm text-muted-foreground">{stat.label}</p>
          </div>
        ))}
      </motion.div>

      {/* Advantages */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="mt-12 grid gap-4 sm:grid-cols-2"
      >
        {[
          {
            icon: Globe,
            title: "全球玄学体系",
            desc: "融合东西方占卜精髓，涵盖八字、六爻、塔罗、奇门等多种体系",
          },
          {
            icon: Zap,
            title: "AI智能分析",
            desc: "运用先进AI算法，提供个性化精准分析",
          },
          {
            icon: Users,
            title: "24小时在线",
            desc: "随时随地获得人生指导服务",
          },
          {
            icon: Shield,
            title: "隐私安全",
            desc: "严格保护用户隐私，确保信息安全可靠",
          },
        ].map((item) => {
          const Icon = item.icon
          return (
            <div key={item.title} className="glass rounded-xl p-5">
              <Icon className="h-6 w-6 text-primary" />
              <h3 className="mt-3 font-semibold">{item.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{item.desc}</p>
            </div>
          )
        })}
      </motion.div>
    </div>
  )
}
