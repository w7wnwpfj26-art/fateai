"use client"

import { useState, useCallback, useRef } from "react"

interface UseAIStreamOptions {
  type?: string
  model?: string
  context?: string
}

interface UseAIStreamReturn {
  response: string
  isStreaming: boolean
  error: string | null
  sendMessage: (question: string, extraContext?: string, imageUrl?: string) => Promise<void>
  reset: () => void
  stop: () => void
}

export function useAIStream(options: UseAIStreamOptions = {}): UseAIStreamReturn {
  const [response, setResponse] = useState("")
  const [isStreaming, setIsStreaming] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const abortControllerRef = useRef<AbortController | null>(null)

  const sendMessage = useCallback(
    async (question: string, extraContext?: string, imageUrl?: string) => {
      setResponse("")
      setError(null)
      setIsStreaming(true)

      abortControllerRef.current = new AbortController()

      try {
        const combinedContext = [options.context, extraContext]
          .filter(Boolean)
          .join("\n\n")

        const res = await fetch("/api/ai/stream", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: options.type || "liuyao",
            question,
            model: options.model || "gpt-4o",
            context: combinedContext || undefined,
            imageUrl,
          }),
          signal: abortControllerRef.current.signal,
        })

        if (!res.ok) {
          const errorData = await res.json()
          throw new Error(errorData.error || "请求失败")
        }

        const reader = res.body?.getReader()
        if (!reader) throw new Error("无法读取响应")

        const decoder = new TextDecoder()
        let fullText = ""

        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          const chunk = decoder.decode(value, { stream: true })
          const lines = chunk
            .split("\n")
            .filter((line) => line.startsWith("data: "))

          for (const line of lines) {
            try {
              const data = JSON.parse(line.slice(6))

              if (data.error) {
                setError(data.error)
                setIsStreaming(false)
                return
              }

              if (data.token) {
                fullText += data.token
                setResponse(fullText)
              }

              if (data.done) {
                setIsStreaming(false)
                return
              }
            } catch {
              // Skip malformed JSON
            }
          }
        }

        setIsStreaming(false)
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          // User stopped the stream
          setIsStreaming(false)
          return
        }
        setError(err instanceof Error ? err.message : "未知错误")
        setIsStreaming(false)
      }
    },
    [options.type, options.model]
  )

  const reset = useCallback(() => {
    setResponse("")
    setError(null)
    setIsStreaming(false)
  }, [])

  const stop = useCallback(() => {
    abortControllerRef.current?.abort()
    setIsStreaming(false)
  }, [])

  return { response, isStreaming, error, sendMessage, reset, stop }
}
