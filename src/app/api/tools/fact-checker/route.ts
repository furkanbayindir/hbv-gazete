import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { openai } from '@/lib/openai'

const CREDIT_COST = 1

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { claim } = await req.json()

    if (!claim) {
      return NextResponse.json(
        { error: 'İddia metni gerekli' },
        { status: 400 }
      )
    }

    // Kredi kontrolü
    const user = await prisma.users.findUnique({
      where: { id: session.user.id },
      select: { credits: true },
    })

    // BigInt'i Number'a çevir
    const userCredits = Number(user?.credits || 0)
    
    if (!user || userCredits < CREDIT_COST) {
      return NextResponse.json(
        { error: `Yetersiz kredi. Bu araç ${CREDIT_COST} kredi tüketir.` },
        { status: 400 }
      )
    }

    // Önce krediyi düş (race condition'dan kaçınmak için)
    const updatedUser = await prisma.users.update({
      where: {
        id: session.user.id,
        credits: { gte: CREDIT_COST }
      },
      data: { credits: { decrement: CREDIT_COST } },
      select: { credits: true }
    }).catch(() => null)

    if (!updatedUser) {
      return NextResponse.json(
        { error: 'Yetersiz kredi veya güncelleme hatası.' },
        { status: 400 }
      )
    }

    try {
      // OpenAI ile fact-checking
      const completion = await openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: `Sen bir fact-checking uzmanısın. İddiaları analiz edip doğrulanabilirlik değerlendirmesi yapıyorsun.

MUTLAKA aşağıdaki JSON formatında yanıt ver:
{
  "verifiability": "Doğru" | "Yanlış" | "Kısmen Doğru" | "Doğrulanamadı",
  "verdict": "İddia hakkında kısa açıklama (1-2 cümle)",
  "evidence": ["Kanıt 1", "Kanıt 2", "..."],
  "sources": [
    {"title": "Kaynak adı", "url": "https://ornek.com", "reliability": "Yüksek/Orta/Düşük"}
  ],
  "risks": ["Risk 1", "Risk 2"],
  "recommendations": ["Öneri 1", "Öneri 2"]
}

Kurallar:
- verifiability: İddianın doğruluğunu belirt (Doğru, Yanlış, Kısmen Doğru, Doğrulanamadı)
- verdict: Kısa ve net bir açıklama yaz
- evidence: İddianın neden doğru/yanlış olduğunu açıklayan kanıtlar
- sources: İlgili güvenilir kaynaklar öner (Wikipedia, resmi kurumlar, haber siteleri vb.)
- risks: Yanlış bilgi yayılma riski varsa belirt
- recommendations: Gazetecilere doğrulama önerileri ver

Türkçe yanıt ver.`,
          },
          {
            role: 'user',
            content: `Aşağıdaki iddiayı analiz et ve doğruluğunu kontrol et:

İDDİA: "${claim}"`,
          },
        ],
        temperature: 0.3,
        response_format: { type: 'json_object' },
      })

      const analysis = JSON.parse(completion.choices[0].message.content || '{}')

      // Analytics
      await prisma.analytics.create({
        data: {
          userId: session.user.id,
          toolName: 'fact-checker',
          tokensUsed: completion.usage?.total_tokens || 0,
          cost: ((completion.usage?.total_tokens || 0) * 0.00002),
        },
      })

      return NextResponse.json({
        success: true,
        analysis,
        creditsRemaining: Number(updatedUser.credits),
      })
    } catch (aiError) {
      // OpenAI hatası - Krediyi iade et
      console.error('OpenAI hatası, kredi iade ediliyor:', aiError)
      await prisma.users.update({
        where: { id: session.user.id },
        data: { credits: { increment: CREDIT_COST } }
      })
      throw aiError
    }
  } catch (error) {
    console.error('Fact-check hatası:', error)
    return NextResponse.json(
      { error: 'Analiz başarısız oldu' },
      { status: 500 }
    )
  }
}
