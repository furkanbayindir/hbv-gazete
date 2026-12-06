'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Mic, Sparkles, HelpCircle, AlertTriangle, Lightbulb, Users } from 'lucide-react'

export default function InterviewPrepPage() {
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    interviewee: '',
    topic: '',
    context: '',
  })
  const [result, setResult] = useState<any>(null)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')
    setResult(null)

    try {
      const res = await fetch('/api/tools/interview-prep', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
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

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg p-6 text-white">
        <div className="flex items-center gap-4">
          <div className="bg-white/20 p-4 rounded-lg backdrop-blur">
            <Mic className="h-8 w-8" />
          </div>
          <div>
            <h1 className="text-3xl font-bold">Röportaj Asistanı</h1>
            <p className="text-purple-100 mt-1">AI destekli röportaj hazırlığı ve soru önerileri</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Form */}
        <Card className="border-2 dark:border-gray-700">
          <CardHeader className="bg-gray-50 dark:bg-gray-800">
            <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-white">
              <Users className="h-5 w-5 text-purple-600 dark:text-purple-400" />
              Röportaj Bilgileri
            </CardTitle>
            <CardDescription className="text-gray-600 dark:text-gray-300">
              Röportaj yapacağınız kişi ve konu hakkında bilgi verin
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Röportaj Yapılacak Kişi */}
              <div className="space-y-2">
                <Label htmlFor="interviewee" className="text-base font-semibold">
                  Röportaj Yapılacak Kişi/Kurum <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="interviewee"
                  placeholder="Örn: Prof. Dr. Ahmet Yılmaz, Eğitim Bakanı"
                  value={formData.interviewee}
                  onChange={(e) => setFormData({ ...formData, interviewee: e.target.value })}
                  required
                  className="text-base"
                />
                <p className="text-xs text-muted-foreground">
                  Kişinin adı, unvanı veya kurum adını girin
                </p>
              </div>

              {/* Konu */}
              <div className="space-y-2">
                <Label htmlFor="topic" className="text-base font-semibold">
                  Röportaj Konusu <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="topic"
                  placeholder="Örn: Eğitimde dijital dönüşüm, Yeni müfredat çalışmaları"
                  value={formData.topic}
                  onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                  required
                  className="text-base"
                />
                <p className="text-xs text-muted-foreground">
                  Röportajın ana temasını belirtin
                </p>
              </div>

              {/* Ek Bilgi/Bağlam */}
              <div className="space-y-2">
                <Label htmlFor="context" className="text-base font-semibold">
                  Ek Bilgi ve Bağlam
                </Label>
                <Textarea
                  id="context"
                  placeholder="Röportajın amacı, hedef kitle, özel durumlar veya dikkat edilmesi gereken noktalar..."
                  value={formData.context}
                  onChange={(e) => setFormData({ ...formData, context: e.target.value })}
                  rows={5}
                  className="resize-none"
                />
                <p className="text-xs text-muted-foreground">
                  Röportaj hakkında ek detaylar (opsiyonel)
                </p>
              </div>

              {error && (
                <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-200 p-4 rounded-lg">
                  <p className="text-sm">{error}</p>
                </div>
              )}

              {/* Submit Button */}
              <Button
                type="submit"
                className="w-full h-12 text-base bg-purple-600 hover:bg-purple-700"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Sparkles className="h-5 w-5 mr-2 animate-spin" />
                    AI Hazırlık Yapıyor...
                  </>
                ) : (
                  <>
                    <Mic className="h-5 w-5 mr-2" />
                    Röportaj Hazırlığı Yap (2 Kredi)
                  </>
                )}
              </Button>

              {/* Info Box */}
              <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-lg p-4">
                <p className="text-sm text-amber-800 dark:text-amber-200">
                  <strong>💰 Maliyet:</strong> 2 kredi • Detaylı soru listesi, arka plan araştırması ve taktikler
                </p>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Sonuçlar */}
        <div className="space-y-4">
          {result && (
            <>
              {/* Genel Bilgi */}
              <Card className="border-2 border-purple-200 dark:border-purple-800 bg-purple-50 dark:bg-purple-950/40">
                <CardContent className="pt-6">
                  <div className="text-center">
                    <div className="text-lg font-semibold text-purple-900 dark:text-purple-100">
                      Hazırlık Tamamlandı!
                    </div>
                    <p className="text-sm text-purple-700 dark:text-purple-300 mt-2">
                      Kalan Kredi: <strong>{result.creditsRemaining}</strong>
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Sorular */}
              {result.analysis.questions && result.analysis.questions.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-purple-700 dark:text-purple-300">
                      <HelpCircle className="h-5 w-5" />
                      Önerilen Sorular ({result.analysis.questions.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {result.analysis.questions.map((q: any, i: number) => (
                        <div
                          key={i}
                          className="p-3 bg-muted rounded-lg border border-border"
                        >
                          <div className="flex items-start gap-3">
                            <span className="flex-shrink-0 w-6 h-6 bg-purple-600 text-white rounded-full flex items-center justify-center text-xs font-bold">
                              {i + 1}
                            </span>
                            <div className="flex-1">
                              <p className="text-sm font-medium text-foreground">
                                {typeof q === 'string' ? q : q.question || q.text}
                              </p>
                              {typeof q === 'object' && q.type && (
                                <span className="inline-block mt-1 px-2 py-0.5 text-xs bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 rounded">
                                  {q.type}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Arka Plan Bilgisi */}
              {result.analysis.background && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-blue-700 dark:text-blue-300">
                      <Users className="h-5 w-5" />
                      Arka Plan Bilgisi
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-sm text-muted-foreground whitespace-pre-line">
                      {typeof result.analysis.background === 'string'
                        ? result.analysis.background
                        : JSON.stringify(result.analysis.background, null, 2)}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Hassas Konular */}
              {result.analysis.sensitiveTopics && result.analysis.sensitiveTopics.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-amber-700 dark:text-amber-300">
                      <AlertTriangle className="h-5 w-5" />
                      Hassas Konular ve Yaklaşım
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 text-sm">
                      {result.analysis.sensitiveTopics.map((topic: any, i: number) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-amber-600 dark:text-amber-400 mt-0.5">⚠</span>
                          <span className="text-muted-foreground">
                            {typeof topic === 'string' ? topic : topic.topic || JSON.stringify(topic)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}

              {/* Röportaj Taktikleri */}
              {result.analysis.tactics && result.analysis.tactics.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-green-700 dark:text-green-300">
                      <Lightbulb className="h-5 w-5" />
                      Röportaj Taktikleri
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 text-sm">
                      {result.analysis.tactics.map((tactic: string, i: number) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-green-600 dark:text-green-400">✓</span>
                          <span className="text-muted-foreground">{tactic}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}

              {/* Alternatif/Takip Soruları */}
              {result.analysis.followUpQuestions && result.analysis.followUpQuestions.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <HelpCircle className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                      Alternatif ve Takip Soruları
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 text-sm">
                      {result.analysis.followUpQuestions.map((q: string, i: number) => (
                        <li key={i} className="flex items-start gap-2 text-muted-foreground">
                          <span className="text-indigo-600 dark:text-indigo-400">→</span>
                          <span>{q}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}

              {/* Yeni Hazırlık Butonu */}
              <Button
                onClick={() => {
                  setResult(null)
                  setFormData({ interviewee: '', topic: '', context: '' })
                }}
                variant="outline"
                className="w-full"
              >
                Yeni Röportaj Hazırlığı
              </Button>
            </>
          )}

          {!result && (
            <Card className="border-dashed border-2">
              <CardContent className="pt-6">
                <div className="text-center text-muted-foreground py-12">
                  <Mic className="h-16 w-16 mx-auto mb-4 opacity-50" />
                  <p className="text-lg font-medium">Röportaj bilgilerini girin</p>
                  <p className="text-sm mt-2">AI size kapsamlı bir hazırlık paketi sunacak</p>
                  <div className="mt-6 grid grid-cols-2 gap-4 text-left max-w-md mx-auto">
                    <div className="bg-purple-50 dark:bg-purple-950/40 p-3 rounded-lg">
                      <HelpCircle className="h-5 w-5 text-purple-600 dark:text-purple-400 mb-2" />
                      <p className="text-xs font-semibold text-purple-900 dark:text-purple-100">15-20 Soru</p>
                      <p className="text-xs text-purple-700 dark:text-purple-300">Temel, detay ve takip soruları</p>
                    </div>
                    <div className="bg-blue-50 dark:bg-blue-950/40 p-3 rounded-lg">
                      <Users className="h-5 w-5 text-blue-600 dark:text-blue-400 mb-2" />
                      <p className="text-xs font-semibold text-blue-900 dark:text-blue-100">Arka Plan</p>
                      <p className="text-xs text-blue-700 dark:text-blue-300">Kişi/kurum araştırması</p>
                    </div>
                    <div className="bg-amber-50 dark:bg-amber-950/40 p-3 rounded-lg">
                      <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400 mb-2" />
                      <p className="text-xs font-semibold text-amber-900 dark:text-amber-100">Hassas Konular</p>
                      <p className="text-xs text-amber-700 dark:text-amber-300">Dikkat edilmesi gerekenler</p>
                    </div>
                    <div className="bg-green-50 dark:bg-green-950/40 p-3 rounded-lg">
                      <Lightbulb className="h-5 w-5 text-green-600 dark:text-green-400 mb-2" />
                      <p className="text-xs font-semibold text-green-900 dark:text-green-100">Taktikler</p>
                      <p className="text-xs text-green-700 dark:text-green-300">Röportaj stratejileri</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
