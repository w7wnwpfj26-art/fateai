"use client"

import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Check, Zap, Star } from "lucide-react"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

const plans = [
  {
    id: "daily",
    name: "日会员",
    price: "19.9",
    unit: "天",
    description: "体验会员，每日100灵值",
    coins: 100,
    features: ["每日100灵值", "体验所有功能", "24小时有效"],
    popular: false,
  },
  {
    id: "monthly",
    name: "月度会员",
    price: "49.9",
    unit: "月",
    description: "按月订阅，灵活使用",
    coins: 1100,
    daily: "1.66",
    features: [
      "每月1100灵值(含100赠送)",
      "六爻占卜",
      "塔罗解读",
      "命书解读",
      "面相手相",
      "无限追问",
    ],
    popular: false,
  },
  {
    id: "monthly-max",
    name: "月MAX",
    price: "249.5",
    unit: "月",
    description: "尊享会员，每月5000灵值",
    coins: 5600,
    daily: "8.32",
    features: [
      "每月5600灵值(含600赠送)",
      "六爻占卜",
      "塔罗解读",
      "命书解读",
      "面相手相",
      "无限追问",
      "专属客服",
      "优先体验新功能",
    ],
    popular: true,
  },
  {
    id: "yearly",
    name: "年度会员",
    price: "499",
    unit: "年",
    description: "全年畅享，超值之选",
    coins: 13200,
    daily: "1.37",
    features: [
      "全年13200灵值(含1200赠送)",
      "六爻占卜",
      "塔罗解读",
      "命书解读",
      "面相手相",
      "无限追问",
      "超值优惠",
    ],
    popular: false,
  },
]

export default function MembershipPage() {
  const handlePurchase = (planId: string, price: string) => {
    toast.info(`支付功能即将上线，敬请期待！\n您选择的套餐：¥${price}`)
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <h1 className="text-3xl font-bold sm:text-4xl">
          升级会员解锁{" "}
          <span className="gradient-text">无限AI解读</span>
        </h1>
      </motion.div>

      {/* Plans Grid */}
      <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {plans.map((plan, i) => (
          <motion.div
            key={plan.id}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="relative"
          >
            {plan.popular && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <Badge className="bg-gradient-to-r from-amber-500 to-violet-500 text-white border-0 px-3">
                  <Star className="mr-1 h-3 w-3" />
                  最受欢迎
                </Badge>
              </div>
            )}
            <div
              className={cn(
                "flex h-full flex-col rounded-2xl border p-6 transition-all",
                plan.popular
                  ? "border-primary/50 bg-gradient-to-b from-primary/5 to-transparent shadow-lg shadow-primary/5"
                  : "border-border/50 bg-card/50"
              )}
            >
              <div className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-primary" />
                <h3 className="text-lg font-bold">{plan.name}</h3>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {plan.description}
              </p>

              <div className="mt-4">
                <span className="text-3xl font-bold">¥{plan.price}</span>
                <span className="text-muted-foreground">/{plan.unit}</span>
              </div>

              {plan.daily && (
                <p className="mt-1 text-xs text-muted-foreground">
                  平均每天 ¥{plan.daily}
                </p>
              )}

              <ul className="mt-6 flex-1 space-y-2">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2 text-sm">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    {feature}
                  </li>
                ))}
              </ul>

              <Button
                onClick={() => handlePurchase(plan.id, plan.price)}
                className={cn(
                  "mt-6 w-full rounded-xl",
                  plan.popular
                    ? "bg-gradient-to-r from-violet-600 to-amber-500 text-white hover:from-violet-500 hover:to-amber-400"
                    : ""
                )}
                variant={plan.popular ? "default" : "outline"}
              >
                立即购买 ¥{plan.price}
              </Button>
            </div>
          </motion.div>
        ))}
      </div>

      {/* FAQ */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="mt-16"
      >
        <h2 className="mb-6 text-center text-xl font-bold">常见问题</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {[
            {
              q: "会员有什么特权？",
              a: "会员可以无限制使用所有AI解读功能，享受优先客服支持，获得更深入的占卜分析。",
            },
            {
              q: "支持哪些支付方式？",
              a: "支持微信支付、支付宝等多种支付方式，安全便捷。",
            },
            {
              q: "会员权益立即生效吗？",
              a: "支付成功后会员权益立即生效，灵值自动发放，您可以马上享受所有特权。",
            },
            {
              q: "如何取消会员？",
              a: "会员到期后自动停止，无需手动取消。如有问题可联系客服处理。",
            },
          ].map((faq) => (
            <div
              key={faq.q}
              className="glass rounded-xl p-4"
            >
              <h3 className="font-semibold">{faq.q}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{faq.a}</p>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  )
}
