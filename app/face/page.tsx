"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { ScanFace, Upload, Sun, Maximize, SmilePlus, ArrowLeft, X, Sparkles } from "lucide-react"
import Link from "next/link"
import { useAIStream } from "@/hooks/useAIStream"
import { AIResponse } from "@/components/home/ai-response"
import { toast } from "sonner"
import Magnetic from "@/components/ui/magnetic"

const tips = [
  { icon: Sun, title: "光线充足", sub: "确保面部清晰可见" },
  { icon: Maximize, title: "正面拍摄", sub: "保持面部正对镜头" },
  { icon: SmilePlus, title: "表情自然", sub: "放松面部肌肉" },
]

export default function FacePage() {
  const [image, setImage] = useState<string | null>(null)
  const { response, isStreaming, error, sendMessage, reset, stop } = useAIStream({
    type: "face",
    context: "你是一位精通相术的命理师。请通过分析用户上传的面部照片，解读其面相特征（如五官、神态、骨骼等），分析其性格特质、事业财运、婚姻感情以及近期的运势走向。请给出口语化且专业的解读建议。\n\n最后请按照以下格式提供总结：\n[运势得分：数字]\n[关键词：词语1，词语2，词语3]",
  })

  const handleSubmit = () => {
    if (!image) {
      toast.error("请先上传您的面部照片")
      return
    }
    sendMessage("请根据这张面相照片，为我分析面相特征、性格特质以及近期的运势走向。", undefined, image)
    toast.success("AI 正在扫描面部特征，请稍候...")
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("照片大小不能超过 5MB")
        return
      }
      const reader = new FileReader()
      reader.onloadend = () => {
        setImage(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-6 py-8">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/" className="text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <h1 className="text-2xl font-bold">面相分析</h1>
      </div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="mt-2 text-muted-foreground"
      >
        上传照片，让 AI 解读你的命运密码
      </motion.p>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-8">
          {/* Upload Area */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            {image ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="relative group rounded-2xl overflow-hidden aspect-square border-2 border-primary/20 bg-card luxury-shadow"
              >
                <img src={image} alt="Face" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                  <Button 
                    variant="destructive" 
                    size="icon" 
                    className="rounded-full scale-90 group-hover:scale-100 transition-transform"
                    onClick={() => setImage(null)}
                  >
                    <X className="h-5 w-5" />
                  </Button>
                </div>
                {/* Scanning line effect when streaming */}
                {isStreaming && (
                  <motion.div 
                    initial={{ top: 0 }}
                    animate={{ top: "100%" }}
                    transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                    className="absolute left-0 right-0 h-1 bg-primary/60 shadow-[0_0_15px_oklch(0.7_0.2_285)] z-20"
                  />
                )}
              </motion.div>
            ) : (
              <label className="group cursor-pointer block aspect-square">
                <div className="flex h-full flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed border-border/50 bg-card/30 p-12 transition-all hover:border-primary/30 hover:bg-primary/5">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary transition-transform group-hover:scale-110">
                    <Upload className="h-6 w-6" />
                  </div>
                  <div className="text-center">
                    <p className="font-semibold text-lg">选择照片</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      支持 JPG、PNG 格式 (最大 5MB)
                    </p>
                  </div>
                </div>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileChange}
                />
              </label>
            )}
          </motion.div>

          <Magnetic strength={0.2}>
            <Button
              size="lg"
              className="w-full gap-2 rounded-2xl bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-500 shadow-xl shadow-primary/20 font-bold"
              onClick={handleSubmit}
              disabled={!image || isStreaming}
            >
              {isStreaming ? (
                <>
                  <Sparkles className="h-5 w-5 animate-spin" />
                  正在解析面相...
                </>
              ) : (
                <>
                  <ScanFace className="h-5 w-5" />
                  开始面相分析
                </>
              )}
            </Button>
          </Magnetic>

          {/* Tips */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="glass rounded-2xl p-6"
          >
            <h3 className="mb-4 text-sm font-semibold flex items-center gap-2">
              <Sun className="h-4 w-4 text-primary" />
              拍摄建议
            </h3>
            <div className="grid grid-cols-3 gap-4">
              {tips.map((tip) => {
                const Icon = tip.icon
                return (
                  <div key={tip.title} className="text-center">
                    <Icon className="mx-auto h-5 w-5 text-primary/60" />
                    <p className="mt-2 text-xs font-bold">{tip.title}</p>
                    <p className="text-[10px] text-muted-foreground mt-1 leading-tight">{tip.sub}</p>
                  </div>
                )
              })}
            </div>
          </motion.div>
        </div>

        {/* AI Response Area */}
        <div className="min-h-[400px]">
          <AnimatePresence mode="wait">
            {!response && !isStreaming && !error ? (
              <motion.div 
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-full flex flex-col items-center justify-center text-center p-8 rounded-3xl border border-dashed border-white/5 bg-white/5"
              >
                <div className="h-20 w-20 rounded-full bg-primary/5 flex items-center justify-center mb-6">
                  <ScanFace className="h-10 w-10 text-muted-foreground/40" />
                </div>
                <h3 className="text-lg font-bold text-muted-foreground/60">等待面相上传</h3>
                <p className="text-sm text-muted-foreground/40 mt-2 max-w-[200px]">上传照片后，AI 将为您深度解读面部蕴含的命运信息</p>
              </motion.div>
            ) : (
              <AIResponse
                key="response"
                response={response}
                isStreaming={isStreaming}
                error={error}
                onStop={stop}
                onReset={() => {
                  reset()
                  setImage(null)
                }}
              />
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
