import { prisma } from '@/lib/prisma'

/**
 * Krediyi atomik olarak düşer. Yeterli kredi yoksa null döner.
 * (Mevcut araçlardaki desenle aynı: `credits >= cost` koşullu update.)
 */
export async function chargeCredits(userId: string, cost: number): Promise<number | null> {
  const updated = await prisma.users
    .update({
      where: { id: userId, credits: { gte: cost } },
      data: { credits: { decrement: cost } },
      select: { credits: true },
    })
    .catch(() => null)
  return updated ? Number(updated.credits) : null
}

/** İşlem başarısız olursa krediyi iade eder. */
export async function refundCredits(userId: string, cost: number): Promise<void> {
  await prisma.users
    .update({ where: { id: userId }, data: { credits: { increment: cost } } })
    .catch((err) => console.error('Kredi iadesi başarısız:', err))
}

/** Kullanım istatistiği kaydı (analytics sayfası bunu okur). */
export async function logToolUsage(
  userId: string,
  toolName: string,
  tokensUsed: number,
  cost: number
): Promise<void> {
  await prisma.analytics
    .create({ data: { userId, toolName, tokensUsed, cost } })
    .catch((err) => console.error('Analytics kaydı başarısız:', err))
}
