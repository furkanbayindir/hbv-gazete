import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import DashboardNav from '@/components/dashboard/DashboardNav'
import { SemesterReminder } from '@/components/dashboard/SemesterReminder'
import { needsSemesterUpdate } from '@/lib/semester'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/login')
  }

  // Ad, sınıf, kredi ve rol oturum çerezinde eski kalabilir; veritabanından tazele
  // (hata durumunda oturumdaki değerler kullanılır).
  let user: {
    name: string
    semester: bigint
    semesterUpdatedAt: Date | null
    credits: bigint
    role: string
  } | null = null
  try {
    user = await Promise.race([
      prisma.users.findUnique({
        where: { id: session.user.id },
        select: { name: true, semester: true, semesterUpdatedAt: true, credits: true, role: true },
      }),
      new Promise<null>((_, reject) =>
        setTimeout(() => reject(new Error('Database timeout')), 3000)
      ),
    ])
  } catch {
    console.warn('Database connection failed, using session data')
  }

  const navUser = {
    name: user?.name ?? session.user.name ?? '',
    semester: Number(user?.semester ?? session.user.semester ?? 1),
    credits: Number(user?.credits ?? session.user.credits ?? 0),
    isAdmin: user?.role === 'admin',
  }
  const showSemesterReminder = user ? needsSemesterUpdate(user.semester, user.semesterUpdatedAt) : false

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <DashboardNav user={navUser} />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {showSemesterReminder && <SemesterReminder current={navUser.semester} />}
        {children}
      </main>
    </div>
  )
}
