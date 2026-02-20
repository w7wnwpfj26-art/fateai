"use client"

import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from "framer-motion"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { ArrowRight } from "lucide-react"
import { cn } from "@/lib/utils"

interface FeatureCardProps {
  title: string
  description: string
  href: string
  icon: React.ReactNode
  badge?: string
  gradient: string
  index: number
}

const badgeVariant: Record<string, string> = {
  NEW: "bg-violet-500/20 text-violet-300 border-violet-500/30",
  PRO: "bg-amber-500/20 text-amber-300 border-amber-500/30",
  HOT: "bg-rose-500/20 text-rose-300 border-rose-500/30",
  "体验": "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
  "免费": "bg-sky-500/20 text-sky-300 border-sky-500/30",
}

export function FeatureCard({
  title,
  description,
  href,
  icon,
  badge,
  gradient,
  index,
}: FeatureCardProps) {
  const x = useMotionValue(0)
  const y = useMotionValue(0)

  const mouseX = useSpring(x, { stiffness: 500, damping: 50 })
  const mouseY = useSpring(y, { stiffness: 500, damping: 50 })

  function onMouseMove({ currentTarget, clientX, clientY }: React.MouseEvent) {
    const { left, top } = currentTarget.getBoundingClientRect()
    x.set(clientX - left)
    y.set(clientY - top)
  }

  const rotateX = useTransform(mouseY, [0, 400], [10, -10])
  const rotateY = useTransform(mouseX, [0, 400], [-10, 10])

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8, delay: index * 0.08 }}
      onMouseMove={onMouseMove}
      style={{
        rotateX,
        rotateY,
        transformStyle: "preserve-3d",
        perspective: 1000,
      }}
    >
      <Link href={href} className="group block h-full">
        <div className="premium-card relative h-full overflow-hidden rounded-[32px] p-8 transition-all duration-500 bg-card/40">
          {/* Spot Light Effect */}
          <motion.div
            className="pointer-events-none absolute -inset-px rounded-[32px] opacity-0 transition duration-300 group-hover:opacity-100"
            style={{
              background: useMotionTemplate`
                radial-gradient(
                  450px circle at ${mouseX}px ${mouseY}px,
                  oklch(0.7 0.2 285 / 0.12),
                  transparent 80%
                )
              `,
            }}
          />

          {/* Background gradient glow */}
          <div
            className={cn(
              "absolute -inset-24 opacity-0 blur-3xl transition-opacity duration-1000 group-hover:opacity-10",
              gradient.replace("bg-gradient-to-br", "bg")
            )}
          />

          <div 
            className="relative z-10 flex h-full flex-col"
            style={{ transform: "translateZ(50px)" }}
          >
            <div className="flex items-start justify-between mb-8">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/20 transition-all duration-700 group-hover:scale-110 group-hover:bg-primary/20 group-hover:ring-primary/40 group-hover:rotate-6">
                {icon}
              </div>
              {badge && (
                <Badge
                  variant="outline"
                  className={cn(
                    "px-3 py-1 text-[10px] font-black tracking-widest uppercase",
                    badgeVariant[badge] || ""
                  )}
                >
                  {badge}
                </Badge>
              )}
            </div>

            <div className="flex-1">
              <h3 className="text-2xl font-bold tracking-tight mb-2 group-hover:text-primary transition-colors">
                {title}
              </h3>
              <p className="text-sm text-muted-foreground/60 leading-relaxed font-medium">
                {description}
              </p>
            </div>

            <div className="mt-8 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-primary/0 transition-all duration-500 group-hover:text-primary/100">
              立即开启 <ArrowRight className="h-3 w-3" />
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  )
}
