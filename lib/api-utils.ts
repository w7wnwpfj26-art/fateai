/**
 * API 工具函数:统一错误处理、响应格式
 */

import { NextResponse } from "next/server"
import { logger } from "./logger"

export class ApiError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public code?: string
  ) {
    super(message)
    this.name = "ApiError"
  }
}

/**
 * 统一成功响应
 */
export function apiSuccess<T = any>(data: T, status = 200) {
  return NextResponse.json(
    {
      success: true,
      data,
    },
    { status }
  )
}

/**
 * 统一错误响应
 */
export function apiError(
  message: string,
  statusCode = 500,
  code?: string
) {
  return NextResponse.json(
    {
      success: false,
      error: {
        message,
        code: code || `ERROR_${statusCode}`,
      },
    },
    { status: statusCode }
  )
}

/**
 * 包装 API Handler,自动捕获异常
 */
export function withApiHandler<T = any>(
  handler: (request: Request, context?: any) => Promise<NextResponse<T>>
) {
  return async (request: Request, context?: any) => {
    try {
      return await handler(request, context)
    } catch (error) {
      // 已知的 API 错误
      if (error instanceof ApiError) {
        logger.warn("API 业务错误", {
          path: request.url,
          statusCode: error.statusCode,
          message: error.message,
          code: error.code,
        })
        return apiError(error.message, error.statusCode, error.code)
      }

      // 未知错误
      logger.error("API 服务器错误", error, {
        path: request.url,
        method: request.method,
      })

      return apiError(
        process.env.NODE_ENV === "development"
          ? (error as Error).message
          : "服务器内部错误,请稍后重试",
        500
      )
    }
  }
}

/**
 * 鉴权中间件
 */
export async function requireAdminAuth(request: Request): Promise<boolean> {
  const token = request.headers.get("cookie")?.match(/admin-auth=([^;]+)/)?.[1]
  const expected = process.env.ADMIN_SESSION_TOKEN

  if (!token || token !== expected) {
    throw new ApiError(401, "未授权访问", "UNAUTHORIZED")
  }

  return true
}

/**
 * 请求参数校验
 */
export function validateParams<T extends Record<string, any>>(
  params: any,
  required: (keyof T)[]
): asserts params is T {
  for (const key of required) {
    if (params[key] === undefined || params[key] === null || params[key] === "") {
      throw new ApiError(400, `缺少必填参数: ${String(key)}`, "MISSING_PARAM")
    }
  }
}
