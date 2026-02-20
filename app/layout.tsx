"use client"

import { Geist, Geist_Mono } from "next/font/google"
import "./globals.css"
import { ThemeProvider } from "@/components/providers/theme-provider"
import { AppLayout } from "@/components/layout/app-layout"
import { usePathname } from "next/navigation"
import { Toaster } from "@/components/ui/sonner"

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const pathname = usePathname()
  const isAdminRoute = pathname?.startsWith("/admin")

  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <head>
        <title>天命 AI - 智能占卜与命理预测</title>
        <meta
          name="description"
          content="融合千年玄学智慧与人工智能，提供八字命理、六爻占卜、塔罗牌、奇门遁甲、面相手相等全方位AI命理分析服务。"
        />
        <meta
          name="keywords"
          content="AI算命,八字,六爻,塔罗牌,奇门遁甲,面相,手相,解梦,运势"
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased relative`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          {/* Global Background Elements */}
          <div className="fluid-bg" />
          <div className="bg-noise fixed inset-0 z-50 pointer-events-none" />
          
          {isAdminRoute ? children : <AppLayout>{children}</AppLayout>}
          <Toaster richColors position="top-center" closeButton />
        </ThemeProvider>
      </body>
    </html>
  )
}
