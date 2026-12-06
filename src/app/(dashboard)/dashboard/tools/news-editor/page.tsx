'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Newspaper, Sparkles, TrendingUp, TrendingDown, CheckCircle, AlertCircle, Info, BookOpen } from 'lucide-react'

const CATEGORIES = [
  'Güncel',
  'Siyaset',
  'Ekonomi',
  'Spor',
  'Teknoloji',
  'Kültür-Sanat',
  'Sağlık',
  'Eğitim',
  'Çevre',
  'Yerel',
]

// Kriter başlıkları için kullanıcı dostu isimler
const CRITERIA_LABELS: Record<string, string> = {
  haberDegeri: 'Haber Değeri',
  '5n1k': '5N+1K Kuralı',
  lede: 'Haber Girişi',
  yapiUygunlugu: 'Yapı Uygunluğu',
  kaynak: 'Kaynak ve Kurum',
  dilUslup: 'Dil ve Üslup',
  objektivite: 'Objektiflik',
  hukukiRisk: 'Hukuki Risk',
}

export default function NewsEditorPage() {
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    spot: '',
    category: '',
    content: '',
  })
  const [result, setResult] = useState<any>(null)
  const [error, setError] = useState('')
  const [charCount, setCharCount] = useState({ title: 0, spot: 0, content: 0 })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')
    setResult(null)

    try {
      const res = await fetch('/api/tools/news-editor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: formData.title,
          category: formData.category,
          spot: formData.spot,
          content: formData.content,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Analiz başarısız')
      }

      setResult(data)
    } catch (err: any) {
      setError(err.message || 'Bir hata oluştu')
    } finally {
      setIsLoading(false)
    }
  }

  const updateCharCount = (field: 'title' | 'spot' | 'content', value: string) => {
    setCharCount({ ...charCount, [field]: value.length })
    setFormData({ ...formData, [field]: value })
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'bg-green-500'
    if (score >= 60) return 'bg-yellow-500'
    return 'bg-red-500'
  }

  const getScoreBadge = (score: number) => {
    if (score >= 90) return { text: 'Mükemmel', color: 'bg-green-100 dark:bg-green-900/40 text-green-800 dark:text-green-200' }
    if (score >= 80) return { text: 'Çok İyi', color: 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300' }
    if (score >= 70) return { text: 'İyi', color: 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300' }
    if (score >= 60) return { text: 'Orta', color: 'bg-yellow-100 dark:bg-yellow-900/40 text-yellow-700 dark:text-yellow-300' }
    return { text: 'Geliştirilmeli', color: 'bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300' }
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg p-6 text-white">
        <div className="flex items-center gap-4">
          <div className="bg-white/20 p-4 rounded-lg backdrop-blur">
            <Newspaper className="h-8 w-8" />
          </div>
          <div>
            <h1 className="text-3xl font-bold">AI Haber Editörü</h1>
            <p className="text-blue-100 mt-1">HBV Özet Haber Yazım Kılavuzu'na göre 8 kriterde AI analiz</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Ana Form - Sol Panel */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-2 dark:border-gray-700">
            <CardHeader className="bg-gray-50 dark:bg-gray-800">
              <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-white">
                <Newspaper className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                Haber İçeriği
              </CardTitle>
              <CardDescription className="text-gray-600 dark:text-gray-300">
                Haberinizin tüm detaylarını girin
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Başlık */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="title" className="text-base font-semibold">
                      Başlık <span className="text-red-500">*</span>
                    </Label>
                    <span className={`text-xs ${charCount.title > 150 ? 'text-red-500 font-semibold' : 'text-muted-foreground'}`}>
                      {charCount.title}/150 karakter
                    </span>
                  </div>
                  <Input
                    id="title"
                    placeholder="Haberin çekici ve bilgilendirici başlığını yazın"
                    value={formData.title}
                    onChange={(e) => updateCharCount('title', e.target.value)}
                    maxLength={150}
                    required
                    className="text-lg font-medium"
                  />
                  <p className="text-xs text-muted-foreground">
                    💡 Maksimum 150 karakter, kısa ve net olmalı
                  </p>
                </div>

                {/* Kategori */}
                <div className="space-y-2">
                  <Label htmlFor="category" className="text-base font-semibold">
                    Kategori <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    value={formData.category}
                    onValueChange={(value) => setFormData({ ...formData, category: value })}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Haber kategorisi seçin" />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map((cat) => (
                        <SelectItem key={cat} value={cat}>
                          {cat}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Spot (Özet) */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="spot" className="text-base font-semibold">
                      Spot (Özet) <span className="text-red-500">*</span>
                    </Label>
                    <span className={`text-xs ${charCount.spot < 250 || charCount.spot > 500 ? 'text-amber-600 dark:text-amber-400 font-semibold' : 'text-muted-foreground'}`}>
                      {charCount.spot}/500 karakter
                    </span>
                  </div>
                  <Textarea
                    id="spot"
                    placeholder="Haberin özetini yazın (250-500 karakter)"
                    value={formData.spot}
                    onChange={(e) => updateCharCount('spot', e.target.value)}
                    maxLength={500}
                    rows={5}
                    required
                    className="resize-none"
                  />
                  <p className="text-xs text-muted-foreground">
                    📌 Önerilen: 250-500 karakter arası, öz ve net özet
                  </p>
                </div>

                {/* İçerik */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="content" className="text-base font-semibold">
                      Haber İçeriği <span className="text-red-500">*</span>
                    </Label>
                    <span className="text-xs text-muted-foreground">
                      {charCount.content} karakter
                    </span>
                  </div>
                  <Textarea
                    id="content"
                    placeholder="MAHREÇ + 5N1K ile başlayın: ANKARA - İletişim Başkanlığı bugün... (Giriş max 250 karakter)"
                    value={formData.content}
                    onChange={(e) => updateCharCount('content', e.target.value)}
                    rows={18}
                    required
                    className="font-mono text-sm leading-relaxed"
                  />
                  <div className="flex items-start gap-2 p-3 bg-blue-50 dark:bg-blue-950/40 rounded-lg border border-blue-200 dark:border-blue-800">
                    <Info className="h-4 w-4 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
                    <div className="text-xs text-blue-800 dark:text-blue-200 space-y-1">
                      <div><strong>HBV Özet Haber Yazım Kuralları:</strong></div>
                      <div>• Mahreç (Yer) ile başlayın: ANKARA, İSTANBUL vb.</div>
                      <div>• Giriş paragrafı: Max 250 karakter, 5N+1K eksiksiz</div>
                      <div>• <strong>Yapı seçimi:</strong> Ters piramit (geleneksel), Düz piramit (röportaj), Dörtgen (ekonomi), Kronolojik (tören)</div>
                      <div>• Kısa cümleler, aktif fiil, objektif dil</div>
                    </div>
                  </div>
                </div>

                {/* İlk Oluşturma Tarihi */}
                <div className="space-y-2">
                  <Label className="text-sm text-muted-foreground">İlk Oluşturma Tarihi</Label>
                  <div className="text-sm text-muted-foreground bg-muted p-3 rounded border">
                    {new Date().toLocaleDateString('tr-TR', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </div>
                </div>

                {error && (
                  <div className="flex items-start gap-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-200 p-4 rounded-lg">
                    <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold">Hata</p>
                      <p className="text-sm">{error}</p>
                    </div>
                  </div>
                )}

                {/* Submit Button */}
                <Button
                  type="submit"
                  className="w-full h-12 text-base"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Sparkles className="h-5 w-5 mr-2 animate-spin" />
                      Yapay Zeka Analiz Ediyor...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="h-5 w-5 mr-2" />
                      AI ile Analiz Et (3 Kredi)
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Sağ Panel - Bilgiler ve Sonuçlar */}
        <div className="space-y-4">
          {/* Kredi Bilgisi */}
          <Card className="border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40">
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                <div className="bg-amber-100 dark:bg-amber-900/40 p-2 rounded-lg">
                  <Sparkles className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-amber-900 dark:text-amber-100">Maliyet</h3>
                  <p className="text-sm text-amber-700 dark:text-amber-300 mt-1">
                    Bu araç <strong>3 kredi</strong> tüketir
                  </p>
                  <p className="text-xs text-amber-600 dark:text-amber-400 mt-2">
                    Detaylı AI analizi ve geri bildirim
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Analiz Kriterleri */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">HBV Analiz Kriterleri</CardTitle>
              <CardDescription className="text-xs">Özet Haber Yazım Kılavuzu</CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/dashboard/docs">
                <Button variant="outline" size="sm" className="w-full mb-4 bg-blue-50 dark:bg-blue-950/40 hover:bg-blue-100 dark:hover:bg-blue-900/40 border-blue-200 dark:border-blue-800">
                  <BookOpen className="h-4 w-4 mr-2" />
                  Detaylı Dokümantasyon
                </Button>
              </Link>
              <div className="space-y-3">
                <ul className="space-y-2 text-sm">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
                    <span>Haber Değeri (Güncellik, Etki)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
                    <span>5N+1K Kuralı (Eksiksiz)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
                    <span>Haber Girişi (Mahreç + 250 kar.)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <div className="font-semibold">Yapı Uygunluğu</div>
                      <div className="text-xs text-muted-foreground mt-1 space-y-0.5">
                        <div>• Ters Piramit (Geleneksel)</div>
                        <div>• Düz Piramit (Röportaj)</div>
                        <div>• Dörtgen (Ekonomi)</div>
                        <div>• Kronolojik (Tören)</div>
                      </div>
                    </div>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
                    <span>Kaynak ve Kurum Adı</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
                    <span>Dil (Kısa cümle, Aktif fiil)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
                    <span>Objektiflik (Tarafsızlık)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
                    <span>Hukuki Risk (Basın Kanunu)</span>
                  </li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Genel Skor */}
          {result && (
            <Card className="border-2 border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/40">
              <CardHeader>
                <CardTitle className="text-center">AI Değerlendirme Skoru</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center space-y-4">
                  <div className="relative inline-block">
                    <svg className="w-32 h-32">
                      <circle
                        cx="64"
                        cy="64"
                        r="56"
                        stroke="#e5e7eb"
                        strokeWidth="12"
                        fill="none"
                      />
                      <circle
                        cx="64"
                        cy="64"
                        r="56"
                        stroke={
                          result.score >= 80
                            ? '#22c55e'
                            : result.score >= 60
                              ? '#eab308'
                              : '#ef4444'
                        }
                        strokeWidth="12"
                        fill="none"
                        strokeDasharray={`${(result.score / 100) * 352} 352`}
                        strokeLinecap="round"
                        transform="rotate(-90 64 64)"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-4xl font-bold">{result.score}</span>
                      <span className="text-sm text-muted-foreground">/100</span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div
                      className={`inline-block px-4 py-2 rounded-full text-sm font-semibold ${getScoreBadge(result.score).color
                        }`}
                    >
                      {getScoreBadge(result.score).text}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Kalan Kredi: <strong>{result.creditsRemaining}</strong>
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Detaylı Analiz Sonuçları - Alt Panel */}
      {result && (
        <div className="space-y-6">
          <div className="border-t-4 border-blue-600 pt-6">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <Sparkles className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              Detaylı Yapay Zeka Analizi
            </h2>
          </div>

          {/* Kriter Kartları */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {result.analysis.criteria &&
              Object.entries(result.analysis.criteria).map(
                ([key, value]: [string, any], index) => (
                  <Card key={key} className="hover:shadow-lg transition-shadow">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-base flex items-center gap-2">
                          <span className="bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">
                            {index + 1}
                          </span>
                          {CRITERIA_LABELS[key] || value.name || key}
                        </CardTitle>
                        <div className="flex items-center gap-2">
                          <div className={`w-16 h-2 rounded-full ${getScoreColor(value.score)}`}>
                            <div className="h-full bg-white/30 rounded-full" />
                          </div>
                          <span className="text-2xl font-bold text-muted-foreground">
                            {value.score}
                          </span>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {value.strengths && value.strengths.length > 0 && (
                        <div>
                          <p className="text-xs font-bold text-green-700 dark:text-green-300 mb-2 flex items-center gap-1">
                            <TrendingUp className="h-3 w-3" />
                            Güçlü Yönler
                          </p>
                          <ul className="space-y-1">
                            {value.strengths.map((s: string, i: number) => (
                              <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                                <span className="text-green-600 dark:text-green-400">✓</span>
                                <span>{s}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {value.improvements && value.improvements.length > 0 && (
                        <div>
                          <p className="text-xs font-bold text-amber-700 dark:text-amber-300 mb-2 flex items-center gap-1">
                            <TrendingDown className="h-3 w-3" />
                            Gelişim Alanları
                          </p>
                          <ul className="space-y-1">
                            {value.improvements.map((s: string, i: number) => (
                              <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                                <span className="text-amber-600 dark:text-amber-400">→</span>
                                <span>{s}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {value.updateExamples && value.updateExamples.length > 0 && (
                        <div className="bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 rounded-lg p-3 mt-2">
                          <p className="text-xs font-bold text-blue-700 dark:text-blue-300 mb-2 flex items-center gap-1">
                            <Sparkles className="h-3 w-3" />
                            Nasıl Güncellenebilir?
                          </p>
                          <ul className="space-y-2">
                            {value.updateExamples.map((example: string, i: number) => (
                              <li key={i} className="text-xs text-blue-900 dark:text-blue-100 leading-relaxed">
                                <span className="font-medium">{i + 1}.</span> {example}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )
              )}
          </div>

          {/* Genel Öneriler */}
          {result.analysis.recommendations && (
            <Card className="border-2 border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-950/40">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-green-800 dark:text-green-200">
                  <CheckCircle className="h-6 w-6" />
                  AI Önerileri ve İyileştirmeler
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {result.analysis.recommendations.map((rec: string, i: number) => (
                    <li key={i} className="flex items-start gap-3 text-muted-foreground">
                      <span className="bg-green-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">
                        {i + 1}
                      </span>
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {/* Yeni Analiz Butonu */}
          <div className="flex gap-4">
            <Button
              onClick={() => {
                setResult(null)
                setFormData({ title: '', spot: '', category: '', content: '' })
                setCharCount({ title: 0, spot: 0, content: 0 })
              }}
              variant="outline"
              className="flex-1"
            >
              Yeni Haber Yaz
            </Button>
            <Button
              onClick={() => window.print()}
              variant="outline"
              className="flex-1"
            >
              Sonuçları Yazdır
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
