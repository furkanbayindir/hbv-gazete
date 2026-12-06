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

    const { interviewee, topic, context } = await req.json()

    if (!interviewee || !topic) {
      return NextResponse.json(
        { error: 'Röportaj yapılacak kişi ve konu gerekli' },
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
      // OpenAI ile röportaj hazırlığı
      const completion = await openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: `Sen deneyimli bir gazetecisin. Röportaj hazırlığı için yardım ediyorsun.

Sağlaman gerekenler:
1. 15-20 kaliteli soru (temel/detay/takip soruları)
2. Kişi/kurum hakkında arka plan bilgisi
3. Hassas konular ve yaklaşım önerileri
4. Röportaj taktikleri
5. Beklenmeyen durumlar için alternatif sorular

JSON formatında şu yapıda döndür:
{
  "questions": ["Soru 1", "Soru 2", ...], // 15-20 soru
  "background": "Kişi/kurum hakkında detaylı arka plan bilgisi",
  "sensitiveTopics": ["Hassas konu 1", "Hassas konu 2", ...],
  "tactics": ["Taktik 1", "Taktik 2", ...],
  "followUpQuestions": ["Takip sorusu 1", "Takip sorusu 2", ...]
}`,
          },
          {
            role: 'user',
            content: `RÖPORTAJ YAPILACAK: ${interviewee}
KONU: ${topic}
${context ? `EK BİLGİ: ${context}` : ''}`,
          },
        ],
        temperature: 0.7,
        response_format: { type: 'json_object' },
      })

      const analysis = JSON.parse(completion.choices[0].message.content || '{}')

      // Analytics
      await prisma.analytics.create({
        data: {
          userId: session.user.id,
          toolName: 'interview-prep',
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
    console.error('Röportaj hazırlık hatası:', error)
    return NextResponse.json(
      { error: 'Analiz başarısız oldu' },
      { status: 500 }
    )
  }
}
