import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import OpenAI from 'openai'
import { openai } from '@/lib/openai'
import { chargeCredits, logToolUsage, refundCredits } from '@/lib/credits'
import { toolCost } from '@/lib/tools'

const COST_PER_TOKEN = 0.00002

/** Oturumdaki kullanıcı id'si; yoksa null. */
export async function getUserId(): Promise<string | null> {
  const session = await getServerSession(authOptions)
  return session?.user?.id ?? null
}

export function jsonError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status })
}

/**
 * Kredi düş → işi çalıştır → kullanım kaydet. İş hata verirse kredi iade edilir.
 * `work` dönen `tokens` değeri analytics'e yazılır.
 */
export async function withCredits<T>(
  userId: string,
  toolId: string,
  work: () => Promise<{ data: T; tokens: number }>
) {
  const cost = toolCost(toolId)
  const remaining = await chargeCredits(userId, cost)
  if (remaining === null) {
    return jsonError(`Yetersiz kredi. Bu araç ${cost} kredi tüketir.`, 402)
  }

  try {
    const { data, tokens } = await work()
    await logToolUsage(userId, toolId, tokens, tokens * COST_PER_TOKEN)
    return NextResponse.json({ success: true, result: data, creditsRemaining: remaining })
  } catch (err) {
    console.error(`${toolId} hatası, kredi iade ediliyor:`, err)
    await refundCredits(userId, cost)
    if (err instanceof OpenAI.APIError && (err.code === 'insufficient_quota' || err.code === 'credit_balance_exhausted')) {
      return jsonError('AI hizmeti şu an kullanılamıyor (kota doldu). Krediniz iade edildi; lütfen yöneticiye bildirin.', 503)
    }
    if (err instanceof OpenAI.APIError && err.status === 429) {
      return jsonError('AI hizmeti şu an yoğun. Krediniz iade edildi; birkaç dakika sonra tekrar deneyin.', 503)
    }
    return jsonError('İşlem başarısız oldu, krediniz iade edildi. Lütfen tekrar deneyin.', 500)
  }
}

/** gpt-4o'dan JSON yanıt ister ve ayrıştırır. */
export async function completeJson<T>(
  system: string,
  user: string,
  temperature = 0.6
): Promise<{ data: T; tokens: number }> {
  const completion = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: user },
    ],
    temperature,
    response_format: { type: 'json_object' },
  })
  const data = JSON.parse(completion.choices[0].message.content || '{}') as T
  return { data, tokens: completion.usage?.total_tokens ?? 0 }
}
