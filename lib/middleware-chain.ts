/**
 * 中间件链式调用架构
 * 支持可组合的中间件管道
 */

import { NextRequest, NextResponse } from "next/server"
import { logger } from "./logger"

export type MiddlewareHandler = (
  request: NextRequest,
  context: MiddlewareContext
) => Promise<NextResponse | null>

export interface MiddlewareContext {
  [key: string]: any
}

/**
 * 中间件链
 */
export class MiddlewareChain {
  private middlewares: MiddlewareHandler[] = []

  use(middleware: MiddlewareHandler) {
    this.middlewares.push(middleware)
    return this
  }

  async execute(request: NextRequest): Promise<NextResponse> {
    const context: MiddlewareContext = {}

    for (const middleware of this.middlewares) {
      try {
        const response = await middleware(request, context)
        // 如果中间件返回响应,终止链
        if (response) {
          return response
        }
      } catch (error) {
        logger.error("中间件执行失败", error, {
          path: request.nextUrl.pathname,
        })
        return new NextResponse("Internal Server Error", { status: 500 })
      }
    }

    // 所有中间件通过,继续请求
    return NextResponse.next()
  }
}

// ============ 预设中间件 ============

/**
 * 日志中间件
 */
export const loggerMiddleware: MiddlewareHandler = async (request) => {
  logger.info("请求", {
    method: request.method,
    path: request.nextUrl.pathname,
    ip: request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip"),
  })
  return null
}

/**
 * CORS 中间件
 */
export const corsMiddleware: MiddlewareHandler = async (request) => {
  if (request.method === "OPTIONS") {
    return new NextResponse(null, {
      status: 200,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
      },
    })
  }
  return null
}

/**
 * 安全头中间件
 */
export const securityHeadersMiddleware: MiddlewareHandler = async () => {
  const response = NextResponse.next()
  
  response.headers.set("X-Frame-Options", "DENY")
  response.headers.set("X-Content-Type-Options", "nosniff")
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin")
  response.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=()"
  )
  
  return null
}

/**
 * 示例:创建中间件链
 */
export function createMiddleware() {
  return new MiddlewareChain()
    .use(loggerMiddleware)
    .use(corsMiddleware)
    .use(securityHeadersMiddleware)
}
