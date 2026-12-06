import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { MAX_SEMESTER, MIN_SEMESTER } from '@/lib/semester'
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library'

const registerSchema = z.object({
  email: z.string().email('Geçerli bir email adresi giriniz'),
  name: z.string().min(2, 'İsim en az 2 karakter olmalı'),
  password: z.string().min(8, 'Şifre en az 8 karakter olmalı'),
  studentNumber: z.string().min(5, 'Öğrenci numarası geçersiz'),
  semester: z.preprocess(
    (a) => {
      if (a === null || a === undefined || a === '') return null
      const n = typeof a === 'number' ? a : parseInt(String(a), 10)
      return Number.isNaN(n) ? null : n
    },
    z.number().int().min(MIN_SEMESTER, 'Geçersiz sınıf').max(MAX_SEMESTER, 'Geçersiz sınıf').nullable()
  ).optional(),
})

export async function POST(req: Request) {
  try {
    const body = await req.json()

    // Validasyon
    const validatedData = registerSchema.parse(body)

    // Kullanıcı var mı kontrol et
    const existingUser = await prisma.users.findFirst({
      where: {
        OR: [
          { email: validatedData.email },
          { studentNumber: validatedData.studentNumber },
        ],
      },
    })

    if (existingUser) {
      return NextResponse.json(
        { error: 'Bu email veya öğrenci numarası zaten kullanılıyor' },
        { status: 400 }
      )
    }

    // Şifreyi hashle
    const hashedPassword = await bcrypt.hash(validatedData.password, 10)

    // Kullanıcı oluştur
    const user = await prisma.users.create({
      data: {
        email: validatedData.email,
        name: validatedData.name,
        password: hashedPassword,
        studentNumber: validatedData.studentNumber,
        semester: validatedData.semester ?? 1, // Varsayılan 1. sınıf
        semesterUpdatedAt: new Date(),
        credits: 500, // Başlangıç kredisi
      },
    })

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.issues[0].message },
        { status: 400 }
      )
    } else if (error instanceof PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
            return NextResponse.json(
                { error: 'Bu email veya öğrenci numarası zaten kullanılıyor' },
                { status: 400 }
            )
        }
        return NextResponse.json(
            { error: `Veritabanı hatası: ${error.message}` },
            { status: 500 }
        )
    }

    console.error('Kayıt hatası:', error)
    return NextResponse.json(
        { error: 'Kayıt sırasında beklenmeyen bir hata oluştu' },
        { status: 500 }
    )
  }
}
