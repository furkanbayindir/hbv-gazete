import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

/**
 * Oturumdaki kullanıcı yönetici mi? Rol oturum çerezinden değil veritabanından okunur,
 * böylece yetki verme/geri alma anında etkili olur.
 */
export async function getAdminId(): Promise<string | null> {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return null
  const user = await prisma.users.findUnique({
    where: { id: session.user.id },
    select: { role: true },
  })
  return user?.role === 'admin' ? session.user.id : null
}

/** API rotaları için: yönetici değilse 403 yanıtı döner. */
export async function requireAdmin(): Promise<{ adminId: string } | { response: NextResponse }> {
  const adminId = await getAdminId()
  if (!adminId) {
    return { response: NextResponse.json({ error: 'Yetkiniz yok' }, { status: 403 }) }
  }
  return { adminId }
}
