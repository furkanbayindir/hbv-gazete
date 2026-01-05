import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const users = await prisma.users.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        password: true, // Sadece debug için
        studentNumber: true,
        semester: true,
        role: true,
        credits: true,
        createdAt: true,
      },
    })

    return NextResponse.json({
      success: true,
      count: users.length,
      users: users,
    })
  } catch (error) {
    console.error('Debug API Error:', error)
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error',
        details: error 
      },
      { status: 500 }
    )
  }
}

