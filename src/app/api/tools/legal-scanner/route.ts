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

    const { text } = await req.json()

    if (!text) {
      return NextResponse.json(
        { error: 'Metin gerekli' },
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
      // OpenAI ile hukuki analiz
      const completion = await openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: `Sen bir basın hukuku uzmanısın. Metinleri Türk Basın Kanunu ve ilgili mevzuata göre analiz ediyorsun.

Kontrol etmen gerekenler:
1. HAKARET: Kişilik haklarına saldırı
2. İFTİRA: Asılsız suçlamalar
3. KİŞİLİK HAKLARI: Özel hayat, şeref, onur ihlali
4. TELİF HAKKI: Kaynak gösterimi, alıntı kuralları
5. MAHREMİYET: Kişisel veri ve gizlilik
6. AYRIMCILIK: Nefret söylemi, ayrımcı ifadeler

JSON formatında şu yapıda döndür:
{
  "overallRisk": "Düşük/Orta/Yüksek",
  "risks": {
    "Hakaret": {
      "level": "Düşük/Orta/Yüksek",
      "description": "Risk açıklaması",
      "problematicPhrases": ["ifade1", "ifade2"]
    },
    ... diğer risk kategorileri ...
  },
  "suggestions": ["Öneri 1", "Öneri 2", ...]
}

Not: overallRisk alanı MUTLAKA doldurulmalı ve Düşük, Orta veya Yüksek değerlerinden biri olmalıdır.`,
          },
          {
            role: 'user',
            content: `METİN:\n${text}`,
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
          toolName: 'legal-scanner',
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
    console.error('Hukuki tarama hatası:', error)
    return NextResponse.json(
      { error: 'Analiz başarısız oldu' },
      { status: 500 }
    )
  }
}
