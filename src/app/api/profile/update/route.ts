import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { z } from 'zod'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { MAX_SEMESTER, MIN_SEMESTER } from '@/lib/semester'

// Gönderilmeyen alanlar değişmez (ör. sınıf hatırlatıcısı sadece `semester` yollar).
const updateSchema = z.object({
  name: z.string().trim().min(2, 'İsim en az 2 karakter olmalı').max(100).optional(),
  email: z.string().trim().toLowerCase().email('Geçerli bir e-posta adresi girin').optional(),
  semester: z.coerce.number().int().min(MIN_SEMESTER, 'Geçersiz sınıf').max(MAX_SEMESTER, 'Geçersiz sınıf').optional(),
  bio: z.string().max(1000).nullable().optional(),
  phone: z.string().max(30).nullable().optional(),
})

export async function PUT(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    const userId = session.user.id

    const parsed = updateSchema.safeParse(await req.json().catch(() => ({})))
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 })
    }
    const { name, email, semester, bio, phone } = parsed.data

    if (email) {
      const taken = await prisma.users.findFirst({
        where: { email, NOT: { id: userId } },
        select: { id: true },
      })
      if (taken) {
        return NextResponse.json({ error: 'Bu e-posta başka bir hesapta kullanılıyor' }, { status: 409 })
      }
    }

    const updatedUser = await prisma.users.update({
      where: { id: userId },
      data: {
        ...(name ? { name } : {}),
        ...(email ? { email } : {}),
        ...(semester !== undefined ? { semester, semesterUpdatedAt: new Date() } : {}),
      },
      select: { id: true, name: true, email: true, semester: true },
    })

    if (bio !== undefined || phone !== undefined) {
      const profileData = {
        ...(bio !== undefined ? { bio: bio || null } : {}),
        ...(phone !== undefined ? { phone: phone || null } : {}),
      }
      await prisma.user_profiles.upsert({
        where: { userId },
        update: profileData,
        create: { userId, ...profileData },
      })
    }

    return NextResponse.json({
      success: true,
      user: { ...updatedUser, semester: Number(updatedUser.semester) },
    })
  } catch (error) {
    console.error('Profil güncelleme hatası:', error)
    return NextResponse.json({ error: 'Profil güncellenemedi' }, { status: 500 })
  }
}
