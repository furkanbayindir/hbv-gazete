import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
    try {
        const session = await getServerSession(authOptions)

        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const user = await prisma.users.findUnique({
            where: { id: session.user.id },
            select: { credits: true },
        })

        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 })
        }

        // BigInt'i Number'a çevir (JSON serialize için)
        return NextResponse.json({ credits: Number(user.credits) })
    } catch (error) {
        console.error('Kredi sorgulama hatası:', error)
        return NextResponse.json(
            { error: 'Kredi bilgisi alınamadı' },
            { status: 500 }
        )
    }
}
