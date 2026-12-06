'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  FileText,
  Award,
  Eye,
  Calendar,
  Filter,
  Download
} from 'lucide-react'

interface Article {
  id: string
  title: string
  content: string
  category: string
  score: number
  createdAt: string
  toolName: string
}

export default function PortfolioPage() {
  const [articles, setArticles] = useState<Article[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<string>('all')

  useEffect(() => {
    fetchArticles()
  }, [])

  const fetchArticles = async () => {
    try {
      const res = await fetch('/api/portfolio')
      if (res.ok) {
        const data = await res.json()
        setArticles(data.articles || [])
      }
    } catch (error) {
      console.error('Portfolio yüklenemedi:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredArticles = filter === 'all'
    ? articles
    : articles.filter(a => a.toolName === filter)

  const stats = {
    total: articles.length,
    avgScore: articles.length > 0
      ? (articles.reduce((acc, a) => acc + (a.score || 0), 0) / articles.length).toFixed(1)
      : '0',
    categories: [...new Set(articles.map(a => a.category))].length,
    thisMonth: articles.filter(a => {
      const date = new Date(a.createdAt)
      const now = new Date()
      return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear()
    }).length
  }

  const toolNames: Record<string, string> = {
    'news-editor': 'Haber Editörü',
    'fact-checker': 'Doğruluk Kontrolü',
    'interview-prep': 'Röportaj Asistanı',
    'legal-scanner': 'Hukuki Risk',
    'photo-critique': 'Fotoğraf Eleştirisi',
    'data-analysis': 'Veri Analizi'
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted-foreground">Yükleniyor...</div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header - HBVfolio Branding */}
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-6 shadow-sm">
        <div className="flex items-center gap-4">
          <Image 
            src="/hbv_amblem.png" 
            alt="HBV Logo" 
            width={56} 
            height={56}
            className="rounded-lg"
          />
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              HBV<span className="text-red-500">folio</span>
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              <em>"Gerçeğin peşinde, geleceğin gazetecileri"</em>
            </p>
          </div>
        </div>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-3 ml-[72px]">
          Yapay zeka destekli çalışmalarınız • Profesyonel gelişiminizin dijital arşivi
        </p>
      </div>

      {/* İstatistikler */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Toplam Çalışma
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              <span className="text-2xl font-bold">{stats.total}</span>
            </div>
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
              <Award className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
              <span className="text-2xl font-bold">{stats.avgScore}</span>
              <span className="text-sm text-muted-foreground">/10</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Kategori Sayısı
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Eye className="h-5 w-5 text-purple-600 dark:text-purple-400" />
              <span className="text-2xl font-bold">{stats.categories}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Bu Ay
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-green-600 dark:text-green-400" />
              <span className="text-2xl font-bold">{stats.thisMonth}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filtreler */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              <CardTitle className="text-lg">Filtrele</CardTitle>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            <Button
              variant={filter === 'all' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilter('all')}
            >
              Tümü ({articles.length})
            </Button>
            {Object.entries(toolNames).map(([key, name]) => {
              const count = articles.filter(a => a.toolName === key).length
              if (count === 0) return null
              return (
                <Button
                  key={key}
                  variant={filter === key ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setFilter(key)}
                >
                  {name} ({count})
                </Button>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Çalışmalar Listesi */}
      {filteredArticles.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <FileText className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-muted-foreground mb-2">
              Henüz çalışma yok
            </h3>
            <p className="text-muted-foreground mb-4">
              AI araçlarını kullanarak ilk çalışmanızı oluşturun
            </p>
            <Button onClick={() => window.location.href = '/dashboard/tools'}>
              Araçlara Git
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredArticles.map((article) => (
            <Card key={article.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="outline" className="text-xs">
                        {toolNames[article.toolName] || article.toolName}
                      </Badge>
                      {article.category && (
                        <Badge variant="secondary" className="text-xs">
                          {article.category}
                        </Badge>
                      )}
                    </div>
                    <CardTitle className="text-xl mb-2">
                      {article.title || 'Başlıksız Çalışma'}
                    </CardTitle>
                    <CardDescription className="flex items-center gap-4 text-sm">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {new Date(article.createdAt).toLocaleDateString('tr-TR')}
                      </span>
                      {article.score && (
                        <span className="flex items-center gap-1">
                          <Award className="h-3 w-3" />
                          Puan: {article.score}/10
                        </span>
                      )}
                    </CardDescription>
                  </div>
                  {article.score && (
                    <div className={`
                      px-4 py-2 rounded-lg text-center
                      ${article.score >= 8 ? 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300' :
                        article.score >= 6 ? 'bg-yellow-100 dark:bg-yellow-900/40 text-yellow-700 dark:text-yellow-300' :
                        'bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300'}
                    `}>
                      <div className="text-2xl font-bold">{article.score}</div>
                      <div className="text-xs">puan</div>
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground line-clamp-3 mb-4">
                  {article.content}
                </p>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">
                    <Eye className="h-4 w-4 mr-2" />
                    Detay
                  </Button>
                  <Button variant="outline" size="sm">
                    <Download className="h-4 w-4 mr-2" />
                    İndir
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
