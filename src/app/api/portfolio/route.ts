import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const articles = await prisma.news_articles.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        title: true,
        content: true,
        aiScore: true,
        feedback: true,
        status: true,
        createdAt: true,
      },
    })

    return NextResponse.json({ articles })
  } catch (error) {
    console.error('Portfolio yükleme hatası:', error)
    return NextResponse.json(
      { error: 'Portfolio yüklenemedi' },
      { status: 500 }
    )
  }
}
