import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// BigInt değerlerini recursive olarak number'a dönüştür
function convertBigIntToNumber(obj: any): any {
  if (obj === null || obj === undefined) return obj
  if (typeof obj === 'bigint') return Number(obj)
  if (obj instanceof Date) return obj.toISOString()
  if (Array.isArray(obj)) return obj.map(convertBigIntToNumber)
  if (typeof obj === 'object') {
    const result: any = {}
    for (const key in obj) {
      result[key] = convertBigIntToNumber(obj[key])
    }
    return result
  }
  return obj
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // 5 saniye timeout ile veritabanı sorgusu
    const user = await Promise.race([
      prisma.users.findUnique({
        where: { id: session.user.id },
        include: {
          profile: true,
          pattern: true,
          _count: {
            select: { articles: true }
          }
        },
      }),
      new Promise<null>((_, reject) =>
        setTimeout(() => reject(new Error('Veritabanı bağlantı zaman aşımı')), 5000)
      )
    ]) as any

    if (!user) {
      return NextResponse.json({ error: 'Kullanıcı bulunamadı' }, { status: 404 })
    }

    // Tüm BigInt değerlerini dönüştür
    const safeUser = convertBigIntToNumber(user)

    return NextResponse.json(safeUser)
  } catch (error: any) {
    console.error('Profil yükleme hatası:', error)
    const errorMessage = error?.message || 'Profil yüklenemedi'
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    )
  }
}
