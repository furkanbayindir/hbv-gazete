import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { openai } from '@/lib/openai'

const CREDIT_COST = 2

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data, question } = await req.json()

    if (!data || !question) {
      return NextResponse.json(
        { error: 'Veri ve soru gerekli' },
        { status: 400 }
      )
    }

    // Kredi kontrolü
    const user = await prisma.users.findUnique({
      where: { id: session.user.id },
      select: { credits: true },
    })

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
      // OpenAI ile veri analizi
      const completion = await openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: `Sen bir veri analisti ve araştırmacı gazetecisin. Verileri analiz edip haber açısı buluyorsun.

Analiz etmen gerekenler:
1. VERİ ÖZETİ: Ana bulgular ve trendler
2. İSTATİSTİKLER: Ortalama, medyan, min, max, trend
3. BULGULAR: 3-5 ana bulgu (sayısal kanıtlarla)
4. GÖRSELLEŞTİRME ÖNERİLERİ: Hangi grafik türü neden uygun
5. HABER AÇILARI: Veriyi haber haline getirme önerileri
6. VERİ KAYNAKLARI: Ek veri için önerilen kaynaklar
7. METODOLOJİ NOTLARI: Dikkat edilmesi gereken metodolojik konular

JSON formatında şu yapıda döndür:
{
  "summary": "Kısa özet",
  "statistics": {"metric": "value", ...},
  "findings": ["Bulgu 1", "Bulgu 2", ...],
  "visualizationSuggestions": [
    {"type": "Grafik türü", "reason": "Neden uygun"}
  ],
  "storyAngles": ["Haber açısı 1", "Haber açısı 2", ...],
  "dataSources": ["Kaynak 1", "Kaynak 2", ...],
  "methodologyNotes": "Metodolojik notlar"
}`,
          },
          {
            role: 'user',
            content: `VERİ:\n${data}\n\nSORU: ${question}`,
          },
        ],
        temperature: 0.6,
        response_format: { type: 'json_object' },
      })

      const analysis = JSON.parse(completion.choices[0].message.content || '{}')

      // Analytics
      await prisma.analytics.create({
        data: {
          userId: session.user.id,
          toolName: 'data-analysis',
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
    console.error('Veri analiz hatası:', error)
    return NextResponse.json(
      { error: 'Analiz başarısız oldu' },
      { status: 500 }
    )
  }
}
