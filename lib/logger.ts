/**
 * 结构化日志系统
 * 生产环境自动静默 console.log,仅记录 error/warn
 */

type LogLevel = "debug" | "info" | "warn" | "error"

interface LogContext {
  userId?: string
  action?: string
  resource?: string
  [key: string]: any
}

class Logger {
  private isDev = process.env.NODE_ENV === "development"

  private log(level: LogLevel, message: string, context?: LogContext) {
    const timestamp = new Date().toISOString()
    const logData = {
      timestamp,
      level,
      message,
      ...context,
    }

    // 生产环境只输出 warn 和 error
    if (!this.isDev && (level === "debug" || level === "info")) {
      return
    }

    // 格式化输出
    const prefix = `[${timestamp}] [${level.toUpperCase()}]`
    const contextStr = context ? ` ${JSON.stringify(context)}` : ""

    switch (level) {
      case "error":
        console.error(`${prefix} ${message}${contextStr}`)
        // TODO: 这里可以集成 Sentry 等错误追踪服务
        break
      case "warn":
        console.warn(`${prefix} ${message}${contextStr}`)
        break
      case "info":
        console.info(`${prefix} ${message}${contextStr}`)
        break
      case "debug":
        console.log(`${prefix} ${message}${contextStr}`)
        break
    }
  }

  debug(message: string, context?: LogContext) {
    this.log("debug", message, context)
  }

  info(message: string, context?: LogContext) {
    this.log("info", message, context)
  }

  warn(message: string, context?: LogContext) {
    this.log("warn", message, context)
  }

  error(message: string, error?: Error | unknown, context?: LogContext) {
    const errorContext: LogContext = {
      ...context,
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
    }
    this.log("error", message, errorContext)
  }
}

export const logger = new Logger()
