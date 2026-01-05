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

    // Son 7 gün
    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

    // Son 30 gün
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

    // Toplam kullanım
    const totalUsage = await prisma.analytics.count({
      where: { userId: session.user.id },
    })

    // Token ve maliyet
    const usageStats = await prisma.analytics.aggregate({
      where: { userId: session.user.id },
      _sum: {
        tokensUsed: true,
        cost: true,
      },
    })

    // Araç kullanım dağılımı
    const toolUsage = await prisma.analytics.groupBy({
      by: ['toolName'],
      where: { userId: session.user.id },
      _count: true,
      orderBy: {
        _count: {
          toolName: 'desc',
        },
      },
    })

    // Son 7 gün aktivite (MongoDB uyumlu)
    const recentData = await prisma.analytics.findMany({
      where: {
        userId: session.user.id,
        createdAt: { gte: sevenDaysAgo }
      },
      select: {
        createdAt: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    // Tarih bazında gruplama
    const activityMap = new Map<string, number>()
    recentData.forEach(item => {
      const date = item.createdAt.toISOString().split('T')[0]
      activityMap.set(date, (activityMap.get(date) || 0) + 1)
    })

    const recentActivity = Array.from(activityMap.entries()).map(([date, count]) => ({
      date,
      count: BigInt(count)
    })).sort((a, b) => b.date.localeCompare(a.date))

    // Ortalama puan
    const articleStats = await prisma.news_articles.aggregate({
      where: {
        userId: session.user.id,
        aiScore: { not: null }
      },
      _avg: {
        aiScore: true,
      },
    })

    // Son 30 gün vs önceki 30 gün karşılaştırması (gelişim oranı)
    const lastMonthCount = await prisma.news_articles.count({
      where: {
        userId: session.user.id,
        createdAt: { gte: thirtyDaysAgo }
      }
    })

    const previousMonthStart = new Date(thirtyDaysAgo)
    previousMonthStart.setDate(previousMonthStart.getDate() - 30)

    const previousMonthCount = await prisma.news_articles.count({
      where: {
        userId: session.user.id,
        createdAt: {
          gte: previousMonthStart,
          lt: thirtyDaysAgo
        }
      }
    })

    const improvementRate = previousMonthCount > 0
      ? ((lastMonthCount - previousMonthCount) / previousMonthCount) * 100
      : lastMonthCount > 0 ? 100 : 0

    return NextResponse.json({
      totalUsage,
      totalTokens: usageStats._sum.tokensUsed || 0,
      totalCost: usageStats._sum.cost || 0,
      toolUsage: toolUsage.map(t => ({
        toolName: t.toolName,
        count: t._count,
      })),
      recentActivity: recentActivity.map(a => ({
        date: a.date,
        count: Number(a.count),
      })),
      averageScore: articleStats._avg.aiScore || 0,
      improvementRate,
    })
  } catch (error) {
    console.error('Analytics yükleme hatası:', error)
    return NextResponse.json(
      { error: 'Analytics yüklenemedi' },
      { status: 500 }
    )
  }
}
