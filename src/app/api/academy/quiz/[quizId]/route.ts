import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  req: Request,
  { params }: { params: Promise<{ quizId: string }> }
) {
  try {
    const { quizId } = await params
    const quiz = await prisma.quizzes.findUnique({
      where: { id: quizId },
      include: {
        questions: {
          orderBy: { order: 'asc' },
          select: {
            id: true,
            type: true,
            question: true,
            options: true,
            points: true,
            order: true,
            // correctAnswer ve exampleAnswer gizli (güvenlik)
          }
        }
      }
    })

    if (!quiz) {
      return NextResponse.json(
        { error: 'Quiz bulunamadı' },
        { status: 404 }
      )
    }

    // Options JSON string'i parse et
    const formattedQuiz = {
      ...quiz,
      questions: quiz.questions.map(q => ({
        ...q,
        options: q.options ? JSON.parse(q.options) : null
      }))
    }

    return NextResponse.json(formattedQuiz)
  } catch (error) {
    console.error('Quiz yükleme hatası:', error)
    return NextResponse.json(
      { error: 'Quiz yüklenirken bir hata oluştu' },
      { status: 500 }
    )
  }
}
