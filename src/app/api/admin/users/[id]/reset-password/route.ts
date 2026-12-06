import { NextResponse } from 'next/server'
import { randomInt } from 'crypto'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { requireAdmin } from '@/lib/admin'

// Karışabilecek karakterler (0/O, 1/l/I) çıkarıldı.
const ALPHABET = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'

function temporaryPassword(length = 10) {
  return Array.from({ length }, () => ALPHABET[randomInt(ALPHABET.length)]).join('')
}

/** Geçici şifre üretir; düz metin sadece bu yanıtta bir kez döner, saklanmaz. */
export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAdmin()
  if ('response' in auth) return auth.response
  const { id } = await params

  const password = temporaryPassword()
  try {
    await prisma.users.update({
      where: { id },
      data: { password: await bcrypt.hash(password, 10) },
    })
    return NextResponse.json({ success: true, temporaryPassword: password })
  } catch (error) {
    console.error('Şifre sıfırlama hatası:', error)
    return NextResponse.json({ error: 'Şifre sıfırlanamadı' }, { status: 500 })
  }
}
