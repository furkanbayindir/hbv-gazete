import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json()

    // Kullanıcıyı bul
    const user = await prisma.users.findUnique({
      where: { email },
    })

    if (!user) {
      return NextResponse.json({
        success: false,
        error: 'Kullanıcı bulunamadı',
        email: email,
      })
    }

    // Şifre var mı?
    if (!user.password) {
      return NextResponse.json({
        success: false,
        error: 'Kullanıcının şifresi yok',
        userId: user.id,
        email: user.email,
      })
    }

    // Şifreyi kontrol et
    const isPasswordValid = await bcrypt.compare(password, user.password)

    return NextResponse.json({
      success: true,
      passwordMatch: isPasswordValid,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        hasPassword: !!user.password,
        passwordHash: user.password.substring(0, 20) + '...',
      },
      debug: {
        inputPassword: password,
        inputPasswordLength: password.length,
        hashLength: user.password.length,
      },
    })
  } catch (error) {
    console.error('Test Login Error:', error)
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      },
      { status: 500 }
    )
  }
}

