"use client"

import { useState, useMemo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { TrendingUp, Plus, Calendar, Star, Info, ChevronRight, Zap, Sparkles } from "lucide-react"
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  ReferenceLine
} from "recharts"
import Magnetic from "@/components/ui/magnetic"
import { toast } from "sonner"

const HOURS = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"]

// Mock data for life stages
const MOCK_KLINE_DATA = [
  { age: 10, value: 65, label: "幼年期", detail: "学业初启，家庭和睦" },
  { age: 20, value: 45, label: "求学期", detail: "压力倍增，迷茫探索" },
  { age: 25, value: 78, label: "事业起步", detail: "机遇降临，锋芒毕露" },
  { age: 30, value: 55, label: "沉淀期", detail: "家庭责任，稳中求进" },
  { age: 35, value: 88, label: "黄金期", detail: "事业巅峰，财运亨通" },
  { age: 45, value: 72, label: "平稳期", detail: "守成发展，身心安康" },
  { age: 55, value: 60, label: "传承期", detail: "提携后辈，颐养天年" },
  { age: 65, value: 82, label: "晚福期", detail: "德高望重，福泽后代" },
]

export default function LifeKlinePage() {
  const [activeStage, setActiveStage] = useState(MOCK_KLINE_DATA[2])
  const [isCreated, setIsCreated] = useState(false)
  const [birthInfo, setBirthInfo] = useState({ year: "", month: "", day: "", hour: "" })
  const [showForm, setShowForm] = useState(false)

  const chartColor = "oklch(0.7 0.2 285)"

  const handleCreate = () => setShowForm(true)

  const handleSubmitBirth = () => {
    const { year, month, day, hour } = birthInfo
    if (!year || !month || !day || !hour) {
      toast.error("请完整填写生辰信息")
      return
    }
    const y = parseInt(year), m = parseInt(month), d = parseInt(day)
    if (y < 1900 || y > 2030 || m < 1 || m > 12 || d < 1 || d > 31) {
      toast.error("请填写有效的生辰日期")
      return
    }
    setShowForm(false)
    setIsCreated(true)
    toast.success("运势图谱已生成")
  }

  const birthLabel = birthInfo.year && birthInfo.month && birthInfo.day && birthInfo.hour
    ? `${birthInfo.year}年${birthInfo.month}月${birthInfo.day}日 ${HOURS[parseInt(birthInfo.hour)]}时`
    : "请填写生辰信息"

  return (
    <div className="mx-auto max-w-6xl px-6 py-12 pb-32">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-xl bg-primary/10">
              <TrendingUp className="h-6 w-6 text-primary" />
            </div>
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-primary/60">Destiny Analytics</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-black luxury-text">人生运势 K 线</h1>
          <p className="mt-4 text-muted-foreground max-w-md">
            基于生辰八字与流年大运，深度解析您一生的运势起伏趋势，预见机遇与挑战。
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex gap-4"
        >
          <Magnetic strength={0.2}>
            <Button
              onClick={handleCreate}
              className="h-14 px-8 gap-3 rounded-2xl bg-primary hover:bg-primary/90 shadow-2xl shadow-primary/20 transition-all active:scale-95"
            >
              <Plus className="h-5 w-5" />
              <span className="font-bold tracking-wide">生成我的 K 线图</span>
            </Button>
          </Magnetic>
        </motion.div>
      </div>

      <AnimatePresence mode="wait">
        {!isCreated ? (
          <motion.div
            key="empty"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="premium-card rounded-[40px] p-16 text-center border-dashed border-white/10"
          >
            <div className="max-w-sm mx-auto">
              <div className="relative mb-8">
                <div className="absolute inset-0 animate-pulse bg-primary/20 blur-3xl rounded-full" />
                <TrendingUp className="relative mx-auto h-20 w-20 text-muted-foreground/20" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-foreground/80">尚未开启命运图谱</h3>
              <p className="text-sm text-muted-foreground mb-8">
                请输入您的生辰信息，系统将为您推演一生的能量场震荡曲线。
              </p>
              {showForm ? (
                <div className="text-left space-y-4">
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <Label className="text-xs">年</Label>
                      <Input
                        type="number"
                        placeholder="1990"
                        value={birthInfo.year}
                        onChange={(e) => setBirthInfo((p) => ({ ...p, year: e.target.value }))}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label className="text-xs">月</Label>
                      <Input
                        type="number"
                        placeholder="6"
                        value={birthInfo.month}
                        onChange={(e) => setBirthInfo((p) => ({ ...p, month: e.target.value }))}
                        min={1}
                        max={12}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label className="text-xs">日</Label>
                      <Input
                        type="number"
                        placeholder="15"
                        value={birthInfo.day}
                        onChange={(e) => setBirthInfo((p) => ({ ...p, day: e.target.value }))}
                        min={1}
                        max={31}
                        className="mt-1"
                      />
                    </div>
                  </div>
                  <div>
                    <Label className="text-xs">时辰</Label>
                    <select
                      value={birthInfo.hour}
                      onChange={(e) => setBirthInfo((p) => ({ ...p, hour: e.target.value }))}
                      className="mt-1 w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                    >
                      <option value="">选择时辰</option>
                      {HOURS.map((h, i) => (
                        <option key={h} value={i}>{h}时</option>
                      ))}
                    </select>
                  </div>
                  <div className="flex gap-2">
                    <Button onClick={handleSubmitBirth} className="flex-1">
                      <Sparkles className="h-4 w-4 mr-2" />
                      生成图谱
                    </Button>
                    <Button variant="outline" onClick={() => setShowForm(false)}>
                      取消
                    </Button>
                  </div>
                </div>
              ) : (
                <Magnetic strength={0.3}>
                  <Button 
                    variant="outline" 
                    onClick={handleCreate}
                    className="rounded-xl border-white/10 hover:bg-white/5 px-8"
                  >
                    <Sparkles className="h-4 w-4 mr-2" />
                    立即排盘
                  </Button>
                </Magnetic>
              )}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="chart"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="grid grid-cols-1 lg:grid-cols-4 gap-8"
          >
            {/* Main Chart Area */}
            <div className="lg:col-span-3 space-y-8">
              <div className="premium-card rounded-[40px] p-8 lg:p-12 overflow-hidden group">
                <div className="flex items-center justify-between mb-12">
                  <div>
                    <h3 className="text-lg font-bold flex items-center gap-2">
                      <Star className="h-4 w-4 text-amber-500 fill-amber-500" />
                      全周期运势波频
                    </h3>
                    <p className="text-xs text-muted-foreground">数据推演基于：{birthLabel}</p>
                  </div>
                  <div className="flex gap-2">
                    {["10年", "30年", "终身"].map((t) => (
                      <button key={t} className="px-4 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest bg-white/5 hover:bg-white/10 transition-colors">
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="h-[400px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={MOCK_KLINE_DATA}
                      margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                      onMouseMove={(data: any) => {
                        if (data && data.activePayload && data.activePayload.length > 0) {
                          setActiveStage(data.activePayload[0].payload)
                        }
                      }}
                    >
                      <defs>
                        <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={chartColor} stopOpacity={0.4}/>
                          <stop offset="95%" stopColor={chartColor} stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.03)" />
                      <XAxis 
                        dataKey="age" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 12 }}
                        unit="岁"
                      />
                      <YAxis hide domain={[0, 100]} />
                      <Tooltip 
                        content={({ active, payload }) => {
                          if (active && payload && payload.length) {
                            return (
                              <div className="glass p-4 rounded-2xl border-primary/20 shadow-2xl">
                                <p className="text-xs font-black text-primary mb-1 uppercase tracking-widest">
                                  {payload[0].payload.label}
                                </p>
                                <p className="text-2xl font-black">{payload[0].value}</p>
                              </div>
                            )
                          }
                          return null
                        }}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="value" 
                        stroke={chartColor} 
                        strokeWidth={4}
                        fillOpacity={1} 
                        fill="url(#colorValue)" 
                        animationDuration={2000}
                      />
                      <ReferenceLine 
                        x={activeStage.age} 
                        stroke="rgba(255,255,255,0.1)" 
                        strokeDasharray="5 5" 
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Detail Info Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="glass rounded-[32px] p-8 flex gap-6 items-start group">
                  <div className="h-14 w-14 rounded-2xl bg-amber-500/10 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                    <Zap className="h-7 w-7 text-amber-500" />
                  </div>
                  <div>
                    <h4 className="text-sm font-black uppercase tracking-widest text-muted-foreground mb-2">当前阶段提示</h4>
                    <p className="text-lg font-bold leading-snug">{activeStage.label}：{activeStage.detail}</p>
                  </div>
                </div>
                <div className="glass rounded-[32px] p-8 flex gap-6 items-start group">
                  <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                    <Calendar className="h-7 w-7 text-primary" />
                  </div>
                  <div>
                    <h4 className="text-sm font-black uppercase tracking-widest text-muted-foreground mb-2">关键年份预警</h4>
                    <p className="text-lg font-bold leading-snug">
                      {activeStage.age + 3} 岁左右将迎来能量场转折，宜动不宜静。
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Sidebar Stats */}
            <div className="space-y-6">
              <div className="premium-card rounded-[32px] p-8 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10">
                  <Info className="h-12 w-12" />
                </div>
                <h4 className="text-xs font-black uppercase tracking-widest text-muted-foreground mb-6">核心命盘指数</h4>
                <div className="space-y-6">
                  {[
                    { label: "贵人能量", val: 88, color: "bg-primary" },
                    { label: "财富量级", val: 75, color: "bg-amber-500" },
                    { label: "事业张力", val: 92, color: "bg-emerald-500" },
                    { label: "情感稳定性", val: 64, color: "bg-rose-500" },
                  ].map((stat) => (
                    <div key={stat.label}>
                      <div className="flex justify-between items-end mb-2">
                        <span className="text-xs font-bold text-foreground/70">{stat.label}</span>
                        <span className="text-xs font-black">{stat.val}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${stat.val}%` }}
                          transition={{ duration: 1, delay: 0.5 }}
                          className={`h-full ${stat.color} shadow-[0_0_10px_currentColor]`}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="glass rounded-[32px] p-8">
                <h4 className="text-xs font-black uppercase tracking-widest text-muted-foreground mb-4">流年关键点</h4>
                <div className="space-y-4">
                  {[35, 42, 58].map((age) => (
                    <div key={age} className="flex items-center justify-between group cursor-pointer">
                      <div className="flex items-center gap-3">
                        <div className="h-2 w-2 rounded-full bg-primary" />
                        <span className="text-sm font-bold">{age} 岁</span>
                      </div>
                      <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:translate-x-1 transition-transform" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
