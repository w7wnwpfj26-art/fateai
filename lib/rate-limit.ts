/**
 * API 速率限制
 * 防止滥用和 DDoS 攻击
 */

import { ApiError } from "./api-utils"
import { logger } from "./logger"

interface RateLimitConfig {
  windowMs: number // 时间窗口(毫秒)
  maxRequests: number // 最大请求数
}

// 内存存储(生产环境建议使用 Redis)
const requestStore = new Map<string, number[]>()

/**
 * 清理过期记录
 */
function cleanup() {
  const now = Date.now()
  for (const [key, timestamps] of requestStore.entries()) {
    const validTimestamps = timestamps.filter((t) => now - t < 60000) // 保留1分钟内的
    if (validTimestamps.length === 0) {
      requestStore.delete(key)
    } else {
      requestStore.set(key, validTimestamps)
    }
  }
}

// 每30秒清理一次
setInterval(cleanup, 30000)

/**
 * 速率限制检查
 */
export async function checkRateLimit(
  identifier: string, // IP地址或用户ID
  config: RateLimitConfig
): Promise<void> {
  const now = Date.now()
  const timestamps = requestStore.get(identifier) || []

  // 过滤出时间窗口内的请求
  const recentRequests = timestamps.filter(
    (timestamp) => now - timestamp < config.windowMs
  )

  // 超过限制
  if (recentRequests.length >= config.maxRequests) {
    const oldestRequest = Math.min(...recentRequests)
    const resetTime = oldestRequest + config.windowMs
    const waitSeconds = Math.ceil((resetTime - now) / 1000)

    logger.warn("速率限制触发", {
      identifier,
      requests: recentRequests.length,
      limit: config.maxRequests,
    })

    throw new ApiError(
      429,
      `请求过于频繁,请 ${waitSeconds} 秒后重试`,
      "RATE_LIMIT_EXCEEDED"
    )
  }

  // 记录本次请求
  recentRequests.push(now)
  requestStore.set(identifier, recentRequests)
}

/**
 * 获取客户端标识(IP地址)
 */
export function getClientIdentifier(request: Request): string {
  // 优先从 Vercel/Cloudflare 等平台获取真实 IP
  const forwardedFor = request.headers.get("x-forwarded-for")
  const realIp = request.headers.get("x-real-ip")
  const cfConnectingIp = request.headers.get("cf-connecting-ip")

  return (
    cfConnectingIp ||
    realIp ||
    forwardedFor?.split(",")[0] ||
    "unknown"
  )
}

/**
 * 预设的速率限制配置
 */
export const RATE_LIMITS = {
  // AI 接口: 每分钟10次
  AI: {
    windowMs: 60 * 1000,
    maxRequests: 10,
  },
  // 管理接口: 每分钟30次
  ADMIN: {
    windowMs: 60 * 1000,
    maxRequests: 30,
  },
  // 一般接口: 每分钟60次
  GENERAL: {
    windowMs: 60 * 1000,
    maxRequests: 60,
  },
  // 登录接口: 每15分钟5次
  LOGIN: {
    windowMs: 15 * 60 * 1000,
    maxRequests: 5,
  },
}
