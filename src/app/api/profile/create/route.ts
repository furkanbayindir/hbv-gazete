import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { analyzeUserProfile } from '@/lib/openai'

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const { interests, goals, learningStyle, preferences } = body

    // Önce mevcut profil var mı kontrol et
    const existingProfile = await prisma.user_profiles.findUnique({
      where: { userId: session.user.id }
    })

    if (existingProfile) {
      return NextResponse.json(
        { error: 'Profil zaten mevcut' },
        { status: 400 }
      )
    }

    // AI ile öğrenme örüntüsü oluştur
    let aiAnalysis = null
    try {
      aiAnalysis = await analyzeUserProfile({
        interests,
        goals,
        learningStyle,
        preferences,
      })
    } catch (aiError) {
      console.error('AI analiz hatası:', aiError)
      // AI hatası olsa bile devam et
    }

    // Unique slug oluştur (kullanıcı ID'sinin son 8 karakteri + timestamp)
    const timestamp = Date.now().toString(36)
    const userIdShort = session.user.id.slice(-8)
    const slug = `${userIdShort}-${timestamp}`

    // Transaction ile tüm kayıtları oluştur (ya hepsi başarılı olur ya hiçbiri)
    const result = await prisma.$transaction(async (tx) => {
      // UserProfile oluştur
      const profile = await tx.user_profiles.create({
        data: {
          userId: session.user.id,
          interests: JSON.stringify(interests),
          goals: JSON.stringify(goals),
          learningStyle,
          visualLearner: preferences.visual,
          auditoryLearner: preferences.auditory,
          practicalLearner: preferences.practical,
          theoreticalFocus: preferences.theoretical,
        },
      })

      // LearningPattern oluştur
      await tx.learning_patterns.create({
        data: {
          userId: session.user.id,
          patternData: JSON.stringify(aiAnalysis || {}),
          strengths: JSON.stringify(aiAnalysis?.strengths || []),
          weaknesses: JSON.stringify(aiAnalysis?.weaknesses || []),
          recommendations: JSON.stringify(aiAnalysis?.recommendations || []),
          learningSpeed: 5, // Varsayılan
        },
      })

      // Portfolio oluştur
      await tx.portfolios.create({
        data: {
          userId: session.user.id,
          slug: slug,
        },
      })

      return profile
    })

    return NextResponse.json({ success: true, profile: result })
  } catch (error) {
    console.error('Profil oluşturma hatası:', error)
    return NextResponse.json(
      { error: 'Profil oluşturma başarısız' },
      { status: 500 }
    )
  }
}
