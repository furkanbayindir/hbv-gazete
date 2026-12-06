import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin } from '@/lib/admin'

export async function GET() {
  const auth = await requireAdmin()
  if ('response' in auth) return auth.response

  // Şifre alanı asla seçilmez.
  const [users, usage] = await Promise.all([
    prisma.users.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        studentNumber: true,
        semester: true,
        semesterUpdatedAt: true,
        credits: true,
        role: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.analytics.groupBy({ by: ['userId'], _count: { _all: true } }),
  ])

  const usageByUser = new Map(usage.map((u) => [u.userId, u._count._all]))

  return NextResponse.json({
    users: users.map((u) => ({
      ...u,
      semester: Number(u.semester),
      credits: Number(u.credits),
      toolUses: usageByUser.get(u.id) ?? 0,
    })),
  })
}
