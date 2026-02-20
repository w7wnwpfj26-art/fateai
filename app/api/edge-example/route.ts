/**
 * Edge Runtime 示例 API
 * 部署在全球 CDN 边缘节点,响应速度更快
 */

import { NextResponse } from "next/server"

// 启用 Edge Runtime
export const runtime = "edge"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const city = searchParams.get("city") || "unknown"

  // 获取请求地理位置信息 (Vercel Edge 特性)
  const country = request.headers.get("x-vercel-ip-country") || "unknown"
  const region = request.headers.get("x-vercel-ip-country-region") || "unknown"
  const cityHeader = request.headers.get("x-vercel-ip-city") || city

  return NextResponse.json({
    message: "Edge Runtime 响应",
    location: {
      country,
      region,
      city: cityHeader,
    },
    timestamp: new Date().toISOString(),
    // Edge Runtime 特点
    features: {
      lowLatency: true,
      globalDeployment: true,
      limitedNodeAPIs: true,
    },
  })
}
