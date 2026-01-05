import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { openai } from '@/lib/openai'

// Question type constants
const QUESTION_TYPES = {
  MULTIPLE_CHOICE: 'multiple_choice',
  TRUE_FALSE: 'true_false',
  FILL_IN_BLANK: 'fill_in_blank',
  OPEN_ENDED: 'open_ended',
} as const

export async function POST(
  req: Request,
  { params }: { params: Promise<{ quizId: string }> }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { answers } = await req.json()
    const { quizId } = await params

    // Quiz ve soruları çek
    const quiz = await prisma.quizzes.findUnique({
      where: { id: quizId },
      include: {
        questions: {
          orderBy: { order: 'asc' }
        }
      }
    })

    if (!quiz) {
      return NextResponse.json(
        { error: 'Quiz bulunamadı' },
        { status: 404 }
      )
    }

    // Quiz attempt oluştur
    const attempt = await prisma.quiz_attempts.create({
      data: {
        userId: session.user.id,
        quizId: quiz.id,
        score: 0,
        totalPoints: 0,
      }
    })

    let totalScore = 0
    let totalPoints = 0
    const results = []

    // Her soruyu değerlendir
    for (const question of quiz.questions) {
      const userAnswer = answers[question.id]?.trim() || ''
      totalPoints += Number(question.points)

      let isCorrect: boolean | null = null
      let aiScore: number | null = null
      let aiFeedback: string | null = null
      let points = 0

      // Boş cevap kontrolü
      if (!userAnswer) {
        isCorrect = false
        points = 0
        // Boş cevabı kaydet ve devam et
        await prisma.answers.create({
          data: {
            attemptId: attempt.id,
            questionId: question.id,
            userAnswer: '',
            isCorrect: false,
            aiScore: question.type === QUESTION_TYPES.OPEN_ENDED ? 0 : null,
            aiFeedback: question.type === QUESTION_TYPES.OPEN_ENDED ? 'Soru cevaplanmadı.' : null,
            points: 0
          }
        })

        results.push({
          questionId: question.id,
          userAnswer: '',
          isCorrect: false,
          aiScore: question.type === QUESTION_TYPES.OPEN_ENDED ? 0 : null,
          aiFeedback: question.type === QUESTION_TYPES.OPEN_ENDED ? 'Soru cevaplanmadı.' : null,
          points: 0
        })

        continue
      }

      // Çoktan seçmeli, Doğru-Yanlış, Boşluk doldurma
      const objectiveTypes: string[] = [QUESTION_TYPES.MULTIPLE_CHOICE, QUESTION_TYPES.TRUE_FALSE, QUESTION_TYPES.FILL_IN_BLANK]
      if (objectiveTypes.includes(question.type)) {
        // Basit string karşılaştırma (case-insensitive)
        const correctAnswer = question.correctAnswer?.trim().toLowerCase()
        const userAnswerLower = userAnswer?.toLowerCase()

        // Boşluk doldurma için fuzzy match
        if (question.type === QUESTION_TYPES.FILL_IN_BLANK) {
          // Basit benzerlik kontrolü
          isCorrect = correctAnswer === userAnswerLower ||
                      correctAnswer?.includes(userAnswerLower || '') ||
                      userAnswerLower?.includes(correctAnswer || '')
        } else {
          isCorrect = correctAnswer === userAnswerLower
        }

        points = isCorrect ? Number(question.points) : 0
      }
      // Açık uçlu - AI değerlendirmesi
      else if (question.type === QUESTION_TYPES.OPEN_ENDED) {
        try {
          const completion = await openai.chat.completions.create({
            model: 'gpt-4o-mini',
            messages: [
              {
                role: 'system',
                content: `Sen bir gazetecilik eğitmenisin. Öğrencinin açık uçlu soruya verdiği cevabı değerlendireceksin.

**SORU:**
${question.question}

**ÖRNEK CEVAP (Referans):**
${question.exampleAnswer || 'Referans cevap yok'}

**DEĞERLENDİRME KRİTERLERİ:**
1. **İçerik Doğruluğu (40%)**: Cevap konuyu doğru anlıyor mu? Temel kavramlar doğru mu?
2. **Detay ve Açıklama (30%)**: Yeterli detay var mı? Örnekler verilmiş mi?
3. **Yapı ve Anlatım (20%)**: Cevap düzenli ve anlaşılır mı?
4. **Analitik Düşünme (10%)**: Eleştirel düşünme ve analiz var mı?

**PUANLAMA:**
- 90-100: Mükemmel, örnek cevaba denk veya daha iyi
- 75-89: Çok iyi, eksiklikler çok az
- 60-74: İyi, temel bilgiler mevcut ama eksiklikler var
- 40-59: Orta, önemli eksiklikler var
- 0-39: Zayıf, temel kavramlar yanlış veya eksik

JSON formatı:
{
  "score": 0-100 arası puan,
  "feedback": "Detaylı geri bildirim (2-3 cümle). Güçlü yönler ve gelişim alanları."
}`
              },
              {
                role: 'user',
                content: `**ÖĞRENCİ CEVABI:**\n${userAnswer || '(Cevap verilmemiş)'}`
              }
            ],
            temperature: 0.3,
            max_tokens: 500,
            response_format: { type: 'json_object' }
          })

          const evaluation = JSON.parse(completion.choices[0].message.content || '{}')
          aiScore = evaluation.score || 0
          aiFeedback = evaluation.feedback || 'Değerlendirme yapılamadı'

          // Puanı hesapla (AI skoru 0-100, soru puanı örn. 5)
          points = ((aiScore ?? 0) / 100) * Number(question.points)

        } catch (aiError) {
          console.error('AI değerlendirme hatası:', aiError)
          // Hata durumunda 0 puan ver
          aiScore = 0
          aiFeedback = 'AI değerlendirmesi yapılamadı. Lütfen öğretmeninize danışın.'
          points = 0
        }
      }

      totalScore += points

      // Cevabı kaydet
      await prisma.answers.create({
        data: {
          attemptId: attempt.id,
          questionId: question.id,
          userAnswer: userAnswer || '',
          isCorrect,
          aiScore,
          aiFeedback,
          points
        }
      })

      results.push({
        questionId: question.id,
        userAnswer,
        isCorrect,
        aiScore,
        aiFeedback,
        points
      })
    }

    // Attempt'i güncelle
    await prisma.quiz_attempts.update({
      where: { id: attempt.id },
      data: {
        score: totalScore,
        totalPoints,
        completedAt: new Date()
      }
    })

    return NextResponse.json({
      attemptId: attempt.id,
      score: totalScore,
      totalPoints,
      results
    })

  } catch (error) {
    console.error('Quiz değerlendirme hatası:', error)
    return NextResponse.json(
      { error: 'Quiz değerlendirilirken bir hata oluştu' },
      { status: 500 }
    )
  }
}
