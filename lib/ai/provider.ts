// Multi-model AI provider adapter
// Supports OpenAI (primary), DeepSeek, Claude

export type AIModel = "gpt-4o" | "gpt-4o-mini" | "deepseek-chat" | "deepseek-reasoner" | "claude-3-5-sonnet"

export interface AIProviderConfig {
  model: AIModel
  apiKey: string
  baseUrl: string
  maxTokens?: number
  temperature?: number
}

const PROVIDER_CONFIGS: Record<string, { baseUrl: string; headerKey: string }> = {
  openai: {
    baseUrl: "https://api.openai.com/v1",
    headerKey: "Authorization",
  },
  deepseek: {
    baseUrl: "https://api.deepseek.com/v1",
    headerKey: "Authorization",
  },
  anthropic: {
    baseUrl: "https://api.anthropic.com/v1",
    headerKey: "x-api-key",
  },
}

function getBaseUrl(provider: string): string {
  if (provider === "openai") {
    return process.env.OPENAI_BASE_URL || PROVIDER_CONFIGS.openai.baseUrl
  }
  if (provider === "deepseek") {
    return process.env.DEEPSEEK_BASE_URL || PROVIDER_CONFIGS.deepseek.baseUrl
  }
  if (provider === "anthropic") {
    return process.env.ANTHROPIC_BASE_URL || PROVIDER_CONFIGS.anthropic.baseUrl
  }
  return PROVIDER_CONFIGS.openai.baseUrl
}

function getProviderFromModel(model: AIModel): string {
  if (model.startsWith("gpt")) return "openai"
  if (model.startsWith("deepseek")) return "deepseek"
  if (model.startsWith("claude")) return "anthropic"
  return "openai"
}

export interface ChatMessage {
  role: "system" | "user" | "assistant"
  content: string | Array<{ type: string; text?: string; image_url?: { url: string } }>
}

export interface StreamCallbacks {
  onToken: (token: string) => void
  onComplete: (fullText: string) => void
  onError: (error: Error) => void
}

export async function streamChat(
  messages: ChatMessage[],
  model: AIModel = "gpt-4o",
  callbacks: StreamCallbacks,
  options?: { maxTokens?: number; temperature?: number }
) {
  const provider = getProviderFromModel(model)
  const config = PROVIDER_CONFIGS[provider]
  const baseUrl = getBaseUrl(provider)

  const apiKey =
    provider === "openai"
      ? process.env.OPENAI_API_KEY
      : provider === "deepseek"
        ? process.env.DEEPSEEK_API_KEY
        : process.env.ANTHROPIC_API_KEY

  if (!apiKey) {
    callbacks.onError(new Error(`Missing API key for provider: ${provider}`))
    return
  }

  // For Anthropic, use different format
  if (provider === "anthropic") {
    await streamAnthropicChat(messages, model, apiKey, callbacks, options, baseUrl)
    return
  }

  // OpenAI-compatible API (OpenAI & DeepSeek)
  try {
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages,
        stream: true,
        max_tokens: options?.maxTokens ?? 4096,
        temperature: options?.temperature ?? 0.7,
      }),
    })

    if (!response.ok) {
      const error = await response.text()
      callbacks.onError(new Error(`API error: ${response.status} ${error}`))
      return
    }

    const reader = response.body?.getReader()
    if (!reader) {
      callbacks.onError(new Error("No response body"))
      return
    }

    const decoder = new TextDecoder()
    let fullText = ""

    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      const chunk = decoder.decode(value, { stream: true })
      const lines = chunk.split("\n").filter((line) => line.startsWith("data: "))

      for (const line of lines) {
        const data = line.slice(6)
        if (data === "[DONE]") {
          callbacks.onComplete(fullText)
          return
        }

        try {
          const parsed = JSON.parse(data)
          const token = parsed.choices?.[0]?.delta?.content || ""
          if (token) {
            fullText += token
            callbacks.onToken(token)
          }
        } catch {
          // Skip malformed JSON
        }
      }
    }

    callbacks.onComplete(fullText)
  } catch (error) {
    callbacks.onError(error instanceof Error ? error : new Error(String(error)))
  }
}

async function streamAnthropicChat(
  messages: ChatMessage[],
  model: AIModel,
  apiKey: string,
  callbacks: StreamCallbacks,
  options: { maxTokens?: number; temperature?: number } | undefined,
  baseUrl: string
) {
  const systemMessage = messages.find((m) => m.role === "system")
  const chatMessages = messages.filter((m) => m.role !== "system")

  try {
    const response = await fetch(`${baseUrl}/messages`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: model === "claude-3-5-sonnet" ? "claude-3-5-sonnet-20241022" : model,
        max_tokens: options?.maxTokens ?? 4096,
        temperature: options?.temperature ?? 0.7,
        system: typeof systemMessage?.content === "string" ? systemMessage.content : "",
        messages: chatMessages.map((m) => ({
          role: m.role,
          content: m.content,
        })),
        stream: true,
      }),
    })

    if (!response.ok) {
      const error = await response.text()
      callbacks.onError(new Error(`Anthropic API error: ${response.status} ${error}`))
      return
    }

    const reader = response.body?.getReader()
    if (!reader) {
      callbacks.onError(new Error("No response body"))
      return
    }

    const decoder = new TextDecoder()
    let fullText = ""

    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      const chunk = decoder.decode(value, { stream: true })
      const lines = chunk.split("\n").filter((line) => line.startsWith("data: "))

      for (const line of lines) {
        const data = line.slice(6)
        try {
          const parsed = JSON.parse(data)
          if (parsed.type === "content_block_delta") {
            const token = parsed.delta?.text || ""
            if (token) {
              fullText += token
              callbacks.onToken(token)
            }
          }
        } catch {
          // Skip
        }
      }
    }

    callbacks.onComplete(fullText)
  } catch (error) {
    callbacks.onError(error instanceof Error ? error : new Error(String(error)))
  }
}
