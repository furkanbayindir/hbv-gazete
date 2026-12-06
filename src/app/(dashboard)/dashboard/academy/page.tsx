import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { GraduationCap, BookOpen, Clock, ArrowRight, Trophy } from 'lucide-react'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

async function getCourses() {
  const courses = await prisma.courses.findMany({
    where: { isActive: true },
    include: {
      quizzes: {
        where: { isActive: true },
        include: {
          _count: {
            select: { questions: true }
          }
        }
      }
    },
    orderBy: { order: 'asc' }
  })

  return courses
}

async function getUserProgress(userId: string) {
  const attempts = await prisma.quiz_attempts.findMany({
    where: {
      userId,
      completedAt: { not: null }
    },
    select: {
      quizId: true,
      score: true,
      totalPoints: true
    }
  })

  return attempts
}

export default async function AcademyPage() {
  const session = await getServerSession(authOptions)
  const courses = await getCourses()
  const userProgress = session?.user?.id ? await getUserProgress(session.user.id) : []

  // Progress map for quick lookup
  const progressMap = new Map(
    userProgress.map(p => [p.quizId, { score: p.score, totalPoints: p.totalPoints }])
  )

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold mb-2">Akademi</h1>
        <p className="text-muted-foreground">
          Gazetecilik bilginizi geliştirin, testlere katılın, ilerlemenizi takip edin
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="bg-blue-100 dark:bg-blue-900/40 p-3 rounded-lg">
                <BookOpen className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <div className="text-2xl font-bold">{courses.length}</div>
                <div className="text-sm text-muted-foreground">Aktif Ders</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="bg-green-100 dark:bg-green-900/40 p-3 rounded-lg">
                <Trophy className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <div className="text-2xl font-bold">{userProgress.length}</div>
                <div className="text-sm text-muted-foreground">Tamamlanan Quiz</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="bg-amber-100 dark:bg-amber-900/40 p-3 rounded-lg">
                <GraduationCap className="h-6 w-6 text-amber-600 dark:text-amber-400" />
              </div>
              <div>
                <div className="text-2xl font-bold">
                  {userProgress.length > 0
                    ? Math.round(
                        (userProgress.reduce((sum, p) => sum + p.score, 0) /
                          userProgress.reduce((sum, p) => sum + Number(p.totalPoints), 0)) *
                          100
                      )
                    : 0}
                  %
                </div>
                <div className="text-sm text-muted-foreground">Ortalama Başarı</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Courses */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold">Dersler</h2>

        {courses.map((course) => (
          <Card key={course.id} className="overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-blue-50 dark:from-blue-950/40 to-indigo-50 dark:to-indigo-950/40 border-b">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-xl flex items-center gap-2">
                    <GraduationCap className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                    {course.title}
                  </CardTitle>
                  {course.description && (
                    <CardDescription className="mt-2">{course.description}</CardDescription>
                  )}
                </div>
                <Badge variant="secondary">
                  {course.quizzes.length} Quiz
                </Badge>
              </div>
            </CardHeader>

            <CardContent className="pt-6">
              <div className="space-y-3">
                {course.quizzes.length === 0 ? (
                  <p className="text-sm text-muted-foreground italic">Henüz quiz eklenmemiş</p>
                ) : (
                  course.quizzes.map((quiz) => {
                    const progress = progressMap.get(quiz.id)
                    const percentage = progress
                      ? Math.round((progress.score / Number(progress.totalPoints)) * 100)
                      : null

                    return (
                      <Link
                        key={quiz.id}
                        href={`/dashboard/academy/${course.slug}/${quiz.id}`}
                      >
                        <div className="flex items-center justify-between p-4 rounded-lg border hover:border-blue-300 dark:hover:border-blue-700 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-all group">
                          <div className="flex-1">
                            <div className="font-semibold text-foreground group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                              {quiz.title}
                            </div>
                            {quiz.description && (
                              <div className="text-sm text-muted-foreground mt-1">
                                {quiz.description}
                              </div>
                            )}
                            <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                              <div className="flex items-center gap-1">
                                <BookOpen className="h-4 w-4" />
                                <span>{quiz._count.questions} Soru</span>
                              </div>
                              {percentage !== null && (
                                <Badge
                                  variant={percentage >= 70 ? 'default' : 'secondary'}
                                  className="text-xs"
                                >
                                  %{percentage} Başarı
                                </Badge>
                              )}
                            </div>
                          </div>

                          <div className="ml-4">
                            <div className="flex items-center text-blue-600 dark:text-blue-400 group-hover:translate-x-1 transition-transform">
                              {percentage !== null ? 'Tekrar Çöz' : 'Başla'}
                              <ArrowRight className="h-4 w-4 ml-1" />
                            </div>
                          </div>
                        </div>
                      </Link>
                    )
                  })
                )}
              </div>
            </CardContent>
          </Card>
        ))}

        {courses.length === 0 && (
          <Card>
            <CardContent className="pt-6 text-center py-12">
              <GraduationCap className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">Henüz aktif ders bulunmuyor</p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Info */}
      <Card className="bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800">
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <div className="bg-blue-100 dark:bg-blue-900/40 p-2 rounded-lg">
              <BookOpen className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-1">Akademi Hakkında</h3>
              <div className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
                <p>• Her quiz çoktan seçmeli, doğru-yanlış, boşluk doldurma ve açık uçlu sorular içerir</p>
                <p>• Açık uçlu sorular yapay zeka tarafından değerlendirilir ve detaylı geri bildirim alırsınız</p>
                <p>• İlerlemeniz otomatik olarak kaydedilir ve tekrar quiz çözebilirsiniz</p>
                <p>• Başarılı quizler portföyünüze eklenir</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
