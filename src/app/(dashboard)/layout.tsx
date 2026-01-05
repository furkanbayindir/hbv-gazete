import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import DashboardNav from '@/components/dashboard/DashboardNav'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/login')
  }

  // Veritabanından güncel kredi bilgisini al (hata durumunda session'dan kullan)
  let user = null
  try {
    // 3 saniye timeout ile database sorgusu
    user = await Promise.race([
      prisma.users.findUnique({
        where: { id: session.user.id },
        select: { credits: true },
      }),
      new Promise<null>((_, reject) => 
        setTimeout(() => reject(new Error('Database timeout')), 3000)
      )
    ]) as any
  } catch (error) {
    console.warn('Database connection failed, using session data')
  }

  // Session'daki krediyi güncel değerle değiştir
  const sessionWithUpdatedCredits = {
    ...session,
    user: {
      ...session.user,
      credits: user?.credits ?? session.user.credits,
    },
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <DashboardNav session={sessionWithUpdatedCredits} />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  )
}
