import { NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { requireAdmin } from '@/lib/admin'
import { MAX_SEMESTER, MIN_SEMESTER } from '@/lib/semester'

const schema = z.object({
  name: z.string().trim().min(2, 'İsim en az 2 karakter olmalı').max(100).optional(),
  email: z.string().trim().toLowerCase().email('Geçerli bir e-posta girin').optional(),
  studentNumber: z.string().trim().min(5, 'Öğrenci numarası geçersiz').max(20).optional(),
  semester: z.coerce.number().int().min(MIN_SEMESTER).max(MAX_SEMESTER).optional(),
  credits: z.coerce.number().int().min(0, 'Kredi negatif olamaz').max(100000).optional(),
})

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAdmin()
  if ('response' in auth) return auth.response
  const { id } = await params

  const parsed = schema.safeParse(await req.json().catch(() => ({})))
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 })
  }
  const data = parsed.data

  if (data.email || data.studentNumber) {
    const conflict = await prisma.users.findFirst({
      where: {
        NOT: { id },
        OR: [
          ...(data.email ? [{ email: data.email }] : []),
          ...(data.studentNumber ? [{ studentNumber: data.studentNumber }] : []),
        ],
      },
      select: { email: true },
    })
    if (conflict) {
      const field = conflict.email === data.email ? 'E-posta' : 'Öğrenci numarası'
      return NextResponse.json({ error: `${field} başka bir hesapta kullanılıyor` }, { status: 409 })
    }
  }

  try {
    const user = await prisma.users.update({
      where: { id },
      data: {
        ...(data.name ? { name: data.name } : {}),
        ...(data.email ? { email: data.email } : {}),
        ...(data.studentNumber ? { studentNumber: data.studentNumber } : {}),
        ...(data.semester !== undefined ? { semester: data.semester, semesterUpdatedAt: new Date() } : {}),
        ...(data.credits !== undefined ? { credits: data.credits } : {}),
      },
      select: { id: true },
    })
    return NextResponse.json({ success: true, id: user.id })
  } catch (error) {
    console.error('Yönetici kullanıcı güncelleme hatası:', error)
    return NextResponse.json({ error: 'Kullanıcı güncellenemedi' }, { status: 500 })
  }
}
