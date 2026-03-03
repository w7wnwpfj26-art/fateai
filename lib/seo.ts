/**
 * SEO 元数据配置
 */

import { Metadata } from "next"

export const siteConfig = {
  name: "FateAI",
  title: "FateAI - Where Ancient Wisdom Meets AI",
  description:
    "AI-powered divination platform combining ancient Eastern wisdom with modern AI. Features Tarot, I Ching, Bazi, Qimen Dunjia, and Dream interpretation.",
  url: process.env.NEXT_PUBLIC_APP_URL || "https://fateai.dev",
  keywords: [
    "FateAI",
    "AI divination",
    "Tarot",
    "I Ching",
    "Bazi",
    "fortune telling",
    "astrology",
    "Qimen Dunjia",
    "dream interpretation",
    "open source",
  ],
  ogImage: "/og-image.png",
}

/**
 * 生成页面 metadata
 */
export function generateMetadata(
  title?: string,
  description?: string,
  keywords?: string[]
): Metadata {
  const pageTitle = title
    ? `${title} - ${siteConfig.name}`
    : siteConfig.title

  return {
    title: pageTitle,
    description: description || siteConfig.description,
    keywords: [...siteConfig.keywords, ...(keywords || [])],
    authors: [{ name: siteConfig.name }],
    creator: siteConfig.name,
    publisher: siteConfig.name,
    openGraph: {
      type: "website",
      locale: "zh_CN",
      url: siteConfig.url,
      title: pageTitle,
      description: description || siteConfig.description,
      siteName: siteConfig.name,
      images: [
        {
          url: siteConfig.ogImage,
          width: 1200,
          height: 630,
          alt: siteConfig.name,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: pageTitle,
      description: description || siteConfig.description,
      images: [siteConfig.ogImage],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    icons: {
      icon: "/favicon.ico",
      apple: "/apple-touch-icon.png",
    },
    manifest: "/site.webmanifest",
  }
}

/**
 * 功能页面 metadata 配置
 */
export const pageMetadata = {
  home: generateMetadata(
    "六爻问卜",
    "传统六爻起卦,AI智能解读,洞悉天机",
    ["六爻起卦", "AI问卜"]
  ),
  dream: generateMetadata(
    "AI解梦",
    "结合周公解梦与现代心理学,AI深度解析梦境含义",
    ["解梦", "周公解梦", "梦境分析"]
  ),
  tarot: generateMetadata(
    "塔罗占卜",
    "三牌阵塔罗牌占卜,探索过去现在未来",
    ["塔罗牌", "塔罗占卜", "三牌阵"]
  ),
  qimen: generateMetadata(
    "奇门遁甲",
    "奇门遁甲排盘,AI多维度解析",
    ["奇门遁甲", "奇门排盘"]
  ),
  lifeBook: generateMetadata(
    "八字命书",
    "生辰八字命理分析,感情事业财运详解",
    ["八字", "命理", "生辰八字"]
  ),
  relations: generateMetadata(
    "关系合盘",
    "双人命理合盘分析,测算感情、合作、家族能量",
    ["合盘", "关系分析", "配对"]
  ),
  fortune: generateMetadata(
    "今日灵签",
    "每日一签,趋吉避凶",
    ["灵签", "求签", "运势"]
  ),
  face: generateMetadata(
    "面相分析",
    "AI智能面相解读",
    ["面相", "相术"]
  ),
  palm: generateMetadata(
    "手相分析",
    "掌纹解读,预知命运",
    ["手相", "掌纹"]
  ),
  community: generateMetadata(
    "玄友圈",
    "命理爱好者交流社区",
    ["社区", "交流"]
  ),
  membership: generateMetadata(
    "会员中心",
    "开通会员,享受更多服务",
    ["会员", "套餐"]
  ),
}
