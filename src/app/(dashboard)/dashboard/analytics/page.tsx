'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  BarChart3,
  TrendingUp,
  Clock,
  Zap,
  Calendar,
  Award,
  Target,
  Activity
} from 'lucide-react'

interface AnalyticsData {
  totalUsage: number
  totalTokens: number
  totalCost: number
  toolUsage: { toolName: string; count: number }[]
  recentActivity: {
    date: string
    count: number
  }[]
  averageScore: number
  improvementRate: number
}

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAnalytics()
  }, [])

  const fetchAnalytics = async () => {
    try {
      const res = await fetch('/api/analytics')
      if (res.ok) {
        const analytics = await res.json()
        setData(analytics)
      }
    } catch (error) {
      console.error('Analytics yüklenemedi:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted-foreground">Yükleniyor...</div>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted-foreground">Veri yüklenemedi</div>
      </div>
    )
  }

  const toolNames: Record<string, string> = {
    'news-editor': 'Haber Editörü',
    'fact-checker': 'Doğruluk Kontrolü',
    'interview-prep': 'Röportaj Asistanı',
    'legal-scanner': 'Hukuki Risk',
    'photo-critique': 'Fotoğraf Eleştirisi',
    'data-analysis': 'Veri Analizi'
  }

  const maxUsage = Math.max(...data.toolUsage.map(t => t.count), 1)

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold mb-2">İstatistikler</h1>
        <p className="text-muted-foreground">
          Kullanım alışkanlıklarınız ve gelişim metrikleriniz
        </p>
      </div>

      {/* Genel Metrikleri */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Toplam Kullanım
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              <span className="text-2xl font-bold">{data.totalUsage}</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">Araç kullanımı</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Token Kullanımı
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
              <span className="text-2xl font-bold">
                {(data.totalTokens / 1000).toFixed(1)}K
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">AI token</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Ortalama Puan
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Award className="h-5 w-5 text-purple-600 dark:text-purple-400" />
              <span className="text-2xl font-bold">
                {data.averageScore.toFixed(1)}
              </span>
              <span className="text-sm text-muted-foreground">/10</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Gelişim Oranı
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-green-600 dark:text-green-400" />
              <span className="text-2xl font-bold">
                {data.improvementRate > 0 ? '+' : ''}{data.improvementRate.toFixed(1)}%
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">Son aya göre</p>
          </CardContent>
        </Card>
      </div>

      {/* Araç Kullanım İstatistikleri */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Araç Kullanım Dağılımı
          </CardTitle>
          <CardDescription>
            En çok kullandığınız AI araçları
          </CardDescription>
        </CardHeader>
        <CardContent>
          {data.toolUsage.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              Henüz araç kullanımı yok
            </div>
          ) : (
            <div className="space-y-4">
              {data.toolUsage.map((tool) => (
                <div key={tool.toolName}>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium">
                      {toolNames[tool.toolName] || tool.toolName}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      {tool.count} kullanım
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all"
                      style={{ width: `${(tool.count / maxUsage) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Son Aktivite */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Son 7 Gün Aktivitesi
          </CardTitle>
          <CardDescription>
            Günlük kullanım trendi
          </CardDescription>
        </CardHeader>
        <CardContent>
          {data.recentActivity.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              Son 7 günde aktivite yok
            </div>
          ) : (
            <div className="space-y-3">
              {data.recentActivity.map((activity, index) => {
                const maxCount = Math.max(...data.recentActivity.map(a => a.count), 1)
                const percentage = (activity.count / maxCount) * 100

                return (
                  <div key={index} className="flex items-center gap-3">
                    <div className="w-24 text-sm text-muted-foreground">
                      {new Date(activity.date).toLocaleDateString('tr-TR', {
                        month: 'short',
                        day: 'numeric'
                      })}
                    </div>
                    <div className="flex-1">
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-8 relative">
                        <div
                          className="bg-gradient-to-r from-blue-500 to-blue-600 h-8 rounded-full flex items-center justify-end pr-3 transition-all"
                          style={{ width: `${percentage}%` }}
                        >
                          {activity.count > 0 && (
                            <span className="text-white text-sm font-semibold">
                              {activity.count}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Hedefler ve Rozetler */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Haftalık Hedefler
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span>5 haber analizi</span>
                <span className="text-muted-foreground">3/5</span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div className="bg-green-600 h-2 rounded-full" style={{ width: '60%' }} />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span>3 röportaj hazırlığı</span>
                <span className="text-muted-foreground">1/3</span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div className="bg-blue-600 h-2 rounded-full" style={{ width: '33%' }} />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span>2 veri analizi</span>
                <span className="text-muted-foreground">2/2</span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div className="bg-green-600 h-2 rounded-full" style={{ width: '100%' }} />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="h-5 w-5" />
              Kazanılan Rozetler
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center">
                <div className="w-16 h-16 mx-auto bg-yellow-100 dark:bg-yellow-900/40 rounded-full flex items-center justify-center mb-2">
                  <Award className="h-8 w-8 text-yellow-600 dark:text-yellow-400" />
                </div>
                <p className="text-xs font-medium">İlk Haber</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 mx-auto bg-blue-100 dark:bg-blue-900/40 rounded-full flex items-center justify-center mb-2">
                  <Zap className="h-8 w-8 text-blue-600 dark:text-blue-400" />
                </div>
                <p className="text-xs font-medium">Hızlı Başlangıç</p>
              </div>
              <div className="text-center opacity-40">
                <div className="w-16 h-16 mx-auto bg-muted rounded-full flex items-center justify-center mb-2">
                  <TrendingUp className="h-8 w-8 text-muted-foreground" />
                </div>
                <p className="text-xs font-medium">Süreklilik</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Maliyet Bilgisi */}
      <Card className="border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/40">
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <div className="bg-blue-100 dark:bg-blue-900/40 p-2 rounded-lg">
              <Clock className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-1">Platform Kullanımı</h3>
              <p className="text-sm text-blue-800 dark:text-blue-200">
                Toplam {data.totalUsage} araç kullanımı ile {(data.totalCost).toFixed(2)} ₺
                değerinde AI hizmeti kullandınız. Bu veriler öğrenme gelişiminizi takip etmek
                için kullanılmaktadır.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
