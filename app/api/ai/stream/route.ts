import { NextRequest } from "next/server"
import { streamChat, type AIModel, type ChatMessage } from "@/lib/ai/provider"
import {
  LIUYAO_SYSTEM_PROMPT,
  LIUYAO_USER_TEMPLATE,
  DREAM_SYSTEM_PROMPT,
  QIMEN_SYSTEM_PROMPT,
  TAROT_SYSTEM_PROMPT,
  FACE_READING_SYSTEM_PROMPT,
  PALM_READING_SYSTEM_PROMPT,
  RELATIONS_SYSTEM_PROMPT,
  LIFEBOOK_SYSTEM_PROMPT,
} from "@/lib/ai/prompts/liuyao"

// 启用 Edge Runtime 加速 AI 流式响应
export const runtime = "edge"

const SYSTEM_PROMPTS: Record<string, string> = {
  liuyao: LIUYAO_SYSTEM_PROMPT,
  dream: DREAM_SYSTEM_PROMPT,
  qimen: QIMEN_SYSTEM_PROMPT,
  tarot: TAROT_SYSTEM_PROMPT,
  face: FACE_READING_SYSTEM_PROMPT,
  palm: PALM_READING_SYSTEM_PROMPT,
  relations: RELATIONS_SYSTEM_PROMPT,
  lifebook: LIFEBOOK_SYSTEM_PROMPT,
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      type = "liuyao",
      question,
      model = "gpt-4o",
      context,
      imageUrl,
    } = body as {
      type: string
      question: string
      model?: AIModel
      context?: string
      imageUrl?: string
    }

    if (!question || question.trim().length < 5) {
      return new Response(JSON.stringify({ error: "天机感应需要至少5个字符的问题，请更详细地描述您的困惑。" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      })
    }

    const systemPrompt = SYSTEM_PROMPTS[type] || LIUYAO_SYSTEM_PROMPT

    // Build user message content
    let userContent: ChatMessage["content"]
    if (imageUrl) {
      // Multimodal message for face/palm reading
      userContent = [
        { type: "text", text: question },
        { type: "image_url", image_url: { url: imageUrl } },
      ]
    } else if (type === "liuyao") {
      userContent = LIUYAO_USER_TEMPLATE(question, context)
    } else if (type === "relations" && context) {
      userContent = `【关系分析主题】\n${context}\n\n【用户描述】\n${question}\n\n请基于以上主题和描述，进行深度关系分析。`
    } else if (type === "lifebook" && context) {
      userContent = `【生辰信息】\n${context}\n\n请基于以上生辰信息，为用户生成八字命书解读。`
    } else if (type === "qimen" && context) {
      userContent = `【奇门起局参数】\n${context}\n\n【用户所求之事】\n${question}\n\n请根据以上参数起局并详细解读。`
    } else {
      userContent = question
    }

    const messages: ChatMessage[] = [
      { role: "system", content: systemPrompt },
      { role: "user", content: userContent },
    ]

    // Create SSE stream
    const encoder = new TextEncoder()
    const stream = new ReadableStream({
      async start(controller) {
        await streamChat(messages, model, {
          onToken: (token) => {
            controller.enqueue(
              encoder.encode(`data: ${JSON.stringify({ token })}\n\n`)
            )
          },
          onComplete: (fullText) => {
            controller.enqueue(
              encoder.encode(
                `data: ${JSON.stringify({ done: true, fullText })}\n\n`
              )
            )
            controller.close()
          },
          onError: (error) => {
            controller.enqueue(
              encoder.encode(
                `data: ${JSON.stringify({ error: error.message })}\n\n`
              )
            )
            controller.close()
          },
        })
      },
    })

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    })
  } catch (error) {
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : "Internal server error",
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    )
  }
}
