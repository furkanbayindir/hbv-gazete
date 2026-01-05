import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function PUT(req: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { name, email, bio, phone } = await req.json()

    // Kullanıcı bilgilerini güncelle
    const updatedUser = await prisma.users.update({
      where: { id: session.user.id },
      data: {
        name: name || undefined,
        email: email || undefined,
      },
    })

    // Profil bilgilerini güncelle
    await prisma.user_profiles.upsert({
      where: { userId: session.user.id },
      update: {
        bio: bio || null,
        phone: phone || null,
      },
      create: {
        userId: session.user.id,
        bio: bio || null,
        phone: phone || null,
      },
    })

    return NextResponse.json({
      success: true,
      user: updatedUser,
    })
  } catch (error) {
    console.error('Profil güncelleme hatası:', error)
    return NextResponse.json(
      { error: 'Profil güncellenemedi' },
      { status: 500 }
    )
  }
}
