import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import {
  Newspaper,
  CheckCircle,
  Mic,
  Scale,
  Camera,
  BarChart3,
  TrendingUp,
  Award,
  Target,
} from 'lucide-react'

const AI_TOOLS = [
  {
    id: 'news-editor',
    name: 'Haber Editörü',
    description: '8 kritere göre haber analizi',
    icon: Newspaper,
    color: 'bg-blue-500',
    credits: 3,
  },
  {
    id: 'fact-checker',
    name: 'Doğruluk Kontrolü',
    description: 'İddia doğrulama ve kaynak önerileri',
    icon: CheckCircle,
    color: 'bg-green-500',
    credits: 1,
  },
  {
    id: 'interview-prep',
    name: 'Röportaj Asistanı',
    description: 'Soru önerisi ve arka plan araştırması',
    icon: Mic,
    color: 'bg-purple-500',
    credits: 2,
  },
  {
    id: 'legal-scanner',
    name: 'Hukuki Tarayıcı',
    description: 'Basın hukuku kontrolü',
    icon: Scale,
    color: 'bg-red-500',
    credits: 2,
  },
  {
    id: 'photo-critique',
    name: 'Fotoğraf Eleştirisi',
    description: 'Kompozisyon ve etik analizi',
    icon: Camera,
    color: 'bg-amber-500',
    credits: 2,
  },
  {
    id: 'data-analysis',
    name: 'Veri Analizi',
    description: 'Araştırmacı gazetecilik için analiz',
    icon: BarChart3,
    color: 'bg-indigo-500',
    credits: 2,
  },
]

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)

  if (!session?.user?.id) {
    return null
  }

  // Kullanıcı verilerini getir (hata durumunda mock data kullan)
  let user = null
  try {
    // 3 saniye timeout ile database sorgusu
    user = await Promise.race([
      prisma.users.findUnique({
        where: { id: session.user.id },
        include: {
          profile: true,
          pattern: true,
          articles: {
            take: 5,
            orderBy: { createdAt: 'desc' },
          },
          _count: {
            select: { articles: true },
          },
        },
      }),
      new Promise<null>((_, reject) => 
        setTimeout(() => reject(new Error('Database timeout')), 3000)
      )
    ]) as any
  } catch (error) {
    console.warn('Database connection failed, using mock data')
    // Mock data for offline mode
    user = {
      id: session.user.id,
      email: session.user.email,
      name: session.user.name,
      semester: session.user.semester || 1,
      credits: session.user.credits || 100,
      profile: null,
      pattern: null,
      articles: [],
      _count: { articles: 0 },
    } as any
  }

  // BigInt değerlerini Number'a dönüştür
  const userCredits = Number(user?.credits || 0)
  const userSemester = Number(user?.semester || 1)
  const articleCount = Number(user?._count?.articles || 0)

  const interests = user?.profile?.interests
    ? (typeof user.profile.interests === 'string' ? JSON.parse(user.profile.interests) : user.profile.interests)
    : []

  const pattern = user?.pattern?.patternData
    ? (typeof user.pattern.patternData === 'string' ? JSON.parse(user.pattern.patternData) : user.pattern.patternData)
    : null

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg p-8 text-white">
        <h1 className="text-3xl font-bold mb-2">
          Hoş Geldin, {session.user.name}! 👋
        </h1>
        <p className="text-blue-100">
          {userSemester}. sınıf öğrencisi • {userCredits} kredi kaldı
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Toplam Haber</CardTitle>
            <Newspaper className="h-4 w-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{articleCount}</div>
            <p className="text-xs text-gray-500 mt-1">Son 30 günde yazıldı</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Kalan Kredi</CardTitle>
            <Award className="h-4 w-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{userCredits}</div>
            <p className="text-xs text-gray-500 mt-1">
              ~{Math.floor(userCredits / 10)} analiz
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Aktif Dönem</CardTitle>
            <TrendingUp className="h-4 w-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{userSemester}. Sınıf</div>
            <p className="text-xs text-gray-500 mt-1">Gazetecilik Bölümü</p>
          </CardContent>
        </Card>
      </div>

      {/* İlgi Alanları */}
      {interests.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>İlgi Alanlarınız</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {interests.map((interest: string) => (
                <span
                  key={interest}
                  className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm"
                >
                  {interest}
                </span>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* AI Önerileri */}
      {pattern?.recommendations && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Target className="h-5 w-5 mr-2 text-indigo-600" />
              AI Önerileriniz
            </CardTitle>
            <CardDescription>
              Profilinize göre kişiselleştirilmiş öneriler
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {pattern.recommendations.slice(0, 3).map((rec: string, idx: number) => (
                <li key={idx} className="flex items-start">
                  <span className="text-indigo-600 mr-2">•</span>
                  <span className="text-gray-700">{rec}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* AI Tools Grid */}
      <div>
        <h2 className="text-2xl font-bold mb-4">AI Araçlar</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {AI_TOOLS.map((tool) => {
            const Icon = tool.icon
            return (
              <Card key={tool.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className={`${tool.color} p-3 rounded-lg`}>
                      <Icon className="h-6 w-6 text-white" />
                    </div>
                    <span className="text-sm font-medium text-gray-500">
                      {tool.credits} kredi
                    </span>
                  </div>
                  <CardTitle className="mt-4">{tool.name}</CardTitle>
                  <CardDescription>{tool.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Link href={`/dashboard/tools/${tool.id}`}>
                    <Button className="w-full">Kullan</Button>
                  </Link>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>

      {/* Son Haberler */}
      {user?.articles && user.articles.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Son Haberleriniz</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {user.articles.map((article: any) => (
                <div
                  key={article.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div>
                    <h3 className="font-medium">{article.title}</h3>
                    <p className="text-sm text-gray-500">
                      {new Date(article.createdAt).toLocaleDateString('tr-TR')}
                    </p>
                  </div>
                  {article.aiScore && (
                    <div className="text-right">
                      <div className="text-lg font-bold text-blue-600">
                        {Number(article.aiScore)}/100
                      </div>
                      <div className="text-xs text-gray-500">AI Skoru</div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
