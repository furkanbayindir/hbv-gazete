import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

const MIN_PASSWORD_LENGTH = 8

const schema = z.object({
  currentPassword: z.string().min(1, 'Mevcut şifrenizi girin'),
  newPassword: z.string().min(MIN_PASSWORD_LENGTH, `Yeni şifre en az ${MIN_PASSWORD_LENGTH} karakter olmalı`).max(200),
})

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const parsed = schema.safeParse(await req.json().catch(() => ({})))
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 })
  }
  const { currentPassword, newPassword } = parsed.data

  try {
    const user = await prisma.users.findUnique({
      where: { id: session.user.id },
      select: { password: true },
    })
    if (!user?.password || !(await bcrypt.compare(currentPassword, user.password))) {
      return NextResponse.json({ error: 'Mevcut şifre hatalı' }, { status: 400 })
    }
    if (await bcrypt.compare(newPassword, user.password)) {
      return NextResponse.json({ error: 'Yeni şifre eskisiyle aynı olamaz' }, { status: 400 })
    }

    await prisma.users.update({
      where: { id: session.user.id },
      data: { password: await bcrypt.hash(newPassword, 10) },
    })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Şifre değiştirme hatası:', error)
    return NextResponse.json({ error: 'Şifre değiştirilemedi' }, { status: 500 })
  }
}
