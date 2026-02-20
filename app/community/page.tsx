"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Search,
  PenSquare,
  Heart,
  MessageCircle,
  Share2,
} from "lucide-react"
import { toast } from "sonner"

const categories = [
  { id: "all", label: "全部" },
  { id: "mine", label: "我的" },
  { id: "divination", label: "占卜分享" },
  { id: "love", label: "感情姻缘" },
  { id: "career", label: "事业财运" },
  { id: "study", label: "学业考试" },
  { id: "life", label: "生活杂谈" },
]

const mockPosts = [
  {
    id: 1,
    author: "玄学爱好者",
    avatar: "玄",
    time: "2小时前",
    content:
      "刚在天命AI上做了一次六爻占卜，问了下事业方向，结果分析得非常详细！推荐大家试试。",
    likes: 12,
    comments: 3,
    tag: "占卜分享",
  },
  {
    id: 2,
    author: "缘来如此",
    avatar: "缘",
    time: "5小时前",
    content:
      "关系合盘的分析太准了！和男朋友做了正缘分析，说的跟我们的情况一模一样，特别是关于沟通方式的建议。",
    likes: 28,
    comments: 8,
    tag: "感情姻缘",
  },
  {
    id: 3,
    author: "大运当头",
    avatar: "运",
    time: "昨天",
    content:
      "2026年运势报告出来了，说今年是贵人年，已经感觉到了！年初就遇到了一个很好的合作伙伴。",
    likes: 45,
    comments: 15,
    tag: "事业财运",
  },
]

export default function CommunityPage() {
  const [activeCategory, setActiveCategory] = useState("all")
  const [sortBy, setSortBy] = useState<"latest" | "hot">("latest")
  const [searchQuery, setSearchQuery] = useState("")

  const handlePost = () => {
    toast.info("玄友圈发帖功能即将上线，敬请期待！")
  }

  const handleLike = (id: number) => {
    toast.success("点赞成功")
  }

  const handleComment = (id: number) => {
    toast.info("评论功能即将上线")
  }

  const handleShare = (id: number) => {
    if (navigator.share) {
      navigator.share({
        title: "天命 AI 玄友圈",
        text: "分享自天命 AI 玄友圈",
        url: window.location.href,
      }).then(() => toast.success("分享成功")).catch(() => toast.info("分享已取消"))
    } else {
      navigator.clipboard.writeText(window.location.href)
      toast.success("链接已复制到剪贴板")
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-2xl font-bold">
            <span className="gradient-text">玄友圈</span>
          </h1>
          <p className="text-sm text-muted-foreground">分享你的占卜体验</p>
        </div>
        <Button onClick={handlePost} className="gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-violet-700 hover:from-violet-500 hover:to-violet-600">
          <PenSquare className="h-4 w-4" />
          发帖
        </Button>
      </motion.div>

      {/* Categories */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mt-6 flex flex-wrap gap-2"
      >
        {categories.map((cat) => (
          <Button
            key={cat.id}
            variant={activeCategory === cat.id ? "default" : "outline"}
            size="sm"
            onClick={() => setActiveCategory(cat.id)}
            className={
              activeCategory === cat.id
                ? "bg-primary"
                : ""
            }
          >
            {cat.label}
          </Button>
        ))}
      </motion.div>

      {/* Sort & Search */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="mt-4 flex items-center gap-3"
      >
        <div className="flex gap-1">
          <Button
            variant={sortBy === "latest" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setSortBy("latest")}
          >
            最新
          </Button>
          <Button
            variant={sortBy === "hot" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setSortBy("hot")}
          >
            热门
          </Button>
        </div>
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="搜索帖子..."
            className="pl-9 rounded-lg"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </motion.div>

      {/* Posts */}
      <div className="mt-6 space-y-4">
        {mockPosts.map((post, i) => (
          <motion.div
            key={post.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + i * 0.08 }}
            className="glass rounded-2xl p-5"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-amber-500 text-sm font-bold text-white">
                {post.avatar}
              </div>
              <div>
                <p className="text-sm font-semibold">{post.author}</p>
                <p className="text-xs text-muted-foreground">{post.time}</p>
              </div>
              <Badge
                variant="outline"
                className="ml-auto text-[10px]"
              >
                {post.tag}
              </Badge>
            </div>

            <p className="mt-3 text-sm leading-relaxed">{post.content}</p>

            <div className="mt-4 flex items-center gap-4">
              <button onClick={() => handleLike(post.id)} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-rose-500 transition-colors">
                <Heart className="h-4 w-4" />
                {post.likes}
              </button>
              <button onClick={() => handleComment(post.id)} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors">
                <MessageCircle className="h-4 w-4" />
                {post.comments}
              </button>
              <button onClick={() => handleShare(post.id)} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors">
                <Share2 className="h-4 w-4" />
                分享
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
