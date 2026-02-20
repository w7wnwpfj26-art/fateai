"use client"

import { motion, AnimatePresence } from "framer-motion"
import { Sparkles, StopCircle, RotateCw, AlertCircle, Square } from "lucide-react"
import { Button } from "@/components/ui/button"
import ReactMarkdown from "react-markdown"
import { ReactNode, useMemo } from "react"

interface MarkdownComponentProps {
  children?: ReactNode;
}

interface AIResponseProps {
  response: string
  isStreaming: boolean
  error: string | null
  onStop: () => void
  onReset: () => void
}

export function AIResponse({
  response,
  isStreaming,
  error,
  onStop,
  onReset,
}: AIResponseProps) {
  // Parse score and keywords from response
  const parsedData = useMemo(() => {
    const scoreMatch = response.match(/\[(综合评分|运势得分|得分)：(\d+)\]/)
    const keywordsMatch = response.match(/\[(关键词|核心词)：(.*?)\]/)
    
    return {
      score: scoreMatch ? parseInt(scoreMatch[2]) : null,
      keywords: keywordsMatch ? keywordsMatch[2].split(/[，, ]+/).filter(Boolean) : [],
      cleanResponse: response
        .replace(/\[(综合评分|运势得分|得分)：(\d+)\]/g, "")
        .replace(/\[(关键词|核心词)：(.*?)\]/g, "")
        .trim()
    }
  }, [response])

  if (error) {
    const isApiKeyError = /missing api key|API key|api key/i.test(error)
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mx-auto mt-8 max-w-3xl"
      >
        <div className="premium-card rounded-[32px] p-8 border-destructive/20 bg-destructive/5 overflow-hidden">
          <div className="flex items-center gap-4 mb-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-destructive/10">
              <AlertCircle className="h-6 w-6 text-destructive" />
            </div>
            <div>
              <p className="text-sm font-black uppercase tracking-widest text-destructive">天机受阻</p>
              <p className="text-xs text-muted-foreground mt-1">
                {isApiKeyError ? "请配置 AI 密钥" : "Connection Interrupted"}
              </p>
            </div>
          </div>
          <p className="text-sm font-medium text-muted-foreground leading-relaxed">
            {error}
          </p>
          {isApiKeyError && (
            <p className="mt-4 text-xs text-muted-foreground/80 rounded-xl bg-muted/30 p-4 border border-border/50">
              <strong>解决方法：</strong>在项目根目录的 <code className="px-1.5 py-0.5 rounded bg-muted">.env.local</code> 中配置至少一个 AI 密钥后重启开发服务。
              <br />
              例如：<code className="px-1.5 py-0.5 rounded bg-muted">OPENAI_API_KEY=sk-xxx</code>（OpenAI）或 <code className="px-1.5 py-0.5 rounded bg-muted">DEEPSEEK_API_KEY=sk-xxx</code>（DeepSeek）。
            </p>
          )}
          <Button 
            onClick={onReset} 
            variant="outline" 
            className="mt-8 gap-3 rounded-2xl border-destructive/20 hover:bg-destructive/10 transition-all duration-300"
          >
            <RotateCw className="h-4 w-4" />
            <span className="text-xs font-bold uppercase tracking-widest">重新召唤</span>
          </Button>
        </div>
      </motion.div>
    )
  }

  if (!response && !isStreaming) return null

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto mt-16 max-w-4xl pb-32"
    >
      <AnimatePresence>
        {isStreaming && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="mb-6 flex items-center gap-3 rounded-2xl bg-primary/5 px-6 py-4 border border-primary/10"
          >
            <div className="relative flex h-8 w-8 items-center justify-center">
              <Sparkles className="h-5 w-5 text-primary animate-pulse" />
              <motion.div
                className="absolute inset-0 rounded-full border-2 border-primary/20 border-t-primary"
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-bold tracking-wider text-primary">正在洞察天机...</span>
              <span className="text-[10px] text-muted-foreground uppercase tracking-widest">AI interpretation in progress</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="premium-card relative overflow-hidden rounded-[40px] shadow-2xl shadow-black/80 ring-1 ring-white/10">
        {/* Animated Background Mesh for Response */}
        <div className="absolute inset-0 z-0 opacity-30">
          <div className="absolute -left-[10%] -top-[10%] h-[400px] w-[400px] rounded-full bg-primary/20 blur-[100px] animate-pulse" />
          <div className="absolute -right-[10%] -bottom-[10%] h-[400px] w-[400px] rounded-full bg-amber-500/10 blur-[100px] animate-pulse" style={{ animationDelay: "1s" }} />
        </div>

        <div className="relative z-10 p-10 lg:p-16">
          <div className="mb-12 flex items-center justify-between">
            <div className="flex items-center gap-5">
              <div className="relative">
                <div className="absolute inset-0 animate-ping rounded-2xl bg-primary/20" />
                <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-primary shadow-2xl shadow-primary/40">
                  <Sparkles className="h-7 w-7 text-primary-foreground" />
                </div>
              </div>
              <div>
                <h2 className="text-xl font-black tracking-tight text-foreground">命理导师 · 启示录</h2>
                <div className="flex items-center gap-2 mt-1">
                  <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/50">Cosmic Link Active</p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {isStreaming && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onStop}
                  className="h-10 gap-2 rounded-xl bg-white/5 px-4 text-xs font-bold uppercase tracking-widest hover:bg-white/10 transition-all"
                >
                  <Square className="h-3 w-3 fill-current" />
                  Stop Reading
                </Button>
              )}
              <Button
                variant="ghost"
                size="icon"
                onClick={onReset}
                className="h-10 w-10 rounded-xl bg-white/5 hover:bg-white/10 transition-all"
              >
                <RotateCw className="h-4 w-4 text-muted-foreground" />
              </Button>
            </div>
          </div>
          
          {/* Structured Insights (Score & Keywords) */}
          {(parsedData.score !== null || parsedData.keywords.length > 0) && (
            <div className="mb-12 grid grid-cols-1 md:grid-cols-3 gap-6">
              {parsedData.score !== null && (
                <div className="md:col-span-1 glass rounded-3xl p-6 flex flex-col items-center justify-center relative overflow-hidden group">
                  <div className="absolute inset-0 bg-primary/5 group-hover:bg-primary/10 transition-colors" />
                  <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 mb-2 relative z-10">综合运势评分</span>
                  <div className="text-5xl font-black text-primary relative z-10 text-glow-primary">
                    {parsedData.score}
                  </div>
                  <div className="mt-4 w-full h-1 bg-white/5 rounded-full overflow-hidden relative z-10">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${parsedData.score}%` }}
                      transition={{ duration: 1.5, ease: "easeOut" }}
                      className="h-full bg-gradient-to-r from-primary to-amber-500 shadow-[0_0_10px_oklch(0.7_0.2_285)]"
                    />
                  </div>
                </div>
              )}
              {parsedData.keywords.length > 0 && (
                <div className="md:col-span-2 glass rounded-3xl p-6 relative overflow-hidden group">
                  <div className="absolute inset-0 bg-white/[0.02] group-hover:bg-white/[0.04] transition-colors" />
                  <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 mb-4 block relative z-10">命理核心关键词</span>
                  <div className="flex flex-wrap gap-2 relative z-10">
                    {parsedData.keywords.map((word, i) => (
                      <span 
                        key={i}
                        className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-xs font-bold text-foreground/80 hover:bg-primary/10 hover:border-primary/30 transition-all cursor-default"
                      >
                        {word}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="prose prose-invert max-w-none">
            <div className="space-y-8 text-lg font-medium leading-[1.8] text-muted-foreground/90">
              <ReactMarkdown
                components={{
                  p: ({ children }: MarkdownComponentProps) => <p className="mb-6 last:mb-0 selection:bg-primary/30">{children}</p>,
                  h1: ({ children }: MarkdownComponentProps) => <h1 className="luxury-text mt-12 mb-6 text-4xl text-foreground text-glow-primary">{children}</h1>,
                  h2: ({ children }: MarkdownComponentProps) => <h2 className="luxury-text mt-10 mb-5 text-2xl text-foreground/90">{children}</h2>,
                  h3: ({ children }: MarkdownComponentProps) => <h3 className="font-black mt-8 mb-4 text-xl text-foreground/80">{children}</h3>,
                  strong: ({ children }: MarkdownComponentProps) => <strong className="font-black text-primary px-1">{children}</strong>,
                  ul: ({ children }: MarkdownComponentProps) => <ul className="space-y-4 my-8 list-none pl-0">{children}</ul>,
                  li: ({ children }: MarkdownComponentProps) => (
                    <li className="flex gap-4 items-start group">
                      <div className="mt-2.5 h-1.5 w-1.5 rounded-full bg-primary/40 ring-4 ring-primary/5 transition-all group-hover:bg-primary group-hover:scale-125" />
                      <span className="flex-1">{children}</span>
                    </li>
                  ),
                  blockquote: ({ children }: MarkdownComponentProps) => (
                    <blockquote className="border-l-4 border-primary/20 bg-primary/5 px-8 py-6 rounded-r-3xl my-10 italic text-muted-foreground/80">
                      {children}
                    </blockquote>
                  ),
                }}
              >
                {parsedData.cleanResponse}
              </ReactMarkdown>
              {isStreaming && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ repeat: Infinity, duration: 0.8, ease: "easeInOut" }}
                  className="inline-block h-6 w-1.5 translate-y-1 bg-primary rounded-full shadow-[0_0_10px_oklch(0.7_0.2_285_/_0.5)]"
                />
              )}
            </div>
          </div>

          <div className="mt-16 flex items-center justify-between border-t border-white/5 pt-8">
            <div className="flex gap-4">
              <Button variant="ghost" size="sm" className="h-10 rounded-xl bg-white/5 px-5 text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:bg-white/10">
                Save Insight
              </Button>
              <Button variant="ghost" size="sm" className="h-10 rounded-xl bg-white/5 px-5 text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:bg-white/10">
                Share Destiny
              </Button>
            </div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/30">
              Generated by JD-AI-Metaphysics v2.0
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
