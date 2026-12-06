'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { CheckCircle, AlertTriangle, Search, ExternalLink } from 'lucide-react'

interface FactCheckResult {
  analysis: {
    verifiability: string
    verdict: string
    evidence: string[]
    sources: Array<{ title: string; url: string; reliability: string }>
    warnings: string[]
    risks?: string[]
    recommendations?: string[]
  }
  creditsRemaining: number
}

export default function FactCheckerPage() {
  const [isLoading, setIsLoading] = useState(false)
  const [claim, setClaim] = useState('')
  const [result, setResult] = useState<FactCheckResult | null>(null)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')
    setResult(null)

    try {
      const res = await fetch('/api/tools/fact-checker', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ claim }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Analiz başarısız')
      }

      setResult(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Bir hata oluştu')
    } finally {
      setIsLoading(false)
    }
  }

  const getVerifiabilityColor = (level: string) => {
    const lvl = level?.toLowerCase()
    if (lvl?.includes('doğru') && !lvl?.includes('kısmen') && !lvl?.includes('yanlış')) return 'text-green-600 dark:text-green-400'
    if (lvl?.includes('kısmen')) return 'text-yellow-600 dark:text-yellow-400'
    if (lvl?.includes('yanlış')) return 'text-red-600 dark:text-red-400'
    return 'text-muted-foreground' // Doğrulanamadı
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-2">
          <div className="bg-green-100 dark:bg-green-900/40 p-3 rounded-lg">
            <CheckCircle className="h-6 w-6 text-green-600 dark:text-green-400" />
          </div>
          <div>
            <h1 className="text-3xl font-bold">Doğruluk Kontrolü</h1>
            <p className="text-muted-foreground">İddiaları doğrulayın ve kaynak bulun</p>
          </div>
        </div>
        <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-lg p-3 mt-4">
          <p className="text-sm text-amber-800 dark:text-amber-200">
            <strong>💰 Maliyet:</strong> 1 kredi • İddia analizi ve kaynak önerileri
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Form */}
        <Card className="dark:border-gray-700">
          <CardHeader className="dark:bg-gray-800">
            <CardTitle className="text-gray-900 dark:text-white">İddiayı Girin</CardTitle>
            <CardDescription className="text-gray-600 dark:text-gray-300">
              Doğrulamak istediğiniz iddiayı yazın
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="claim">İddia</Label>
                <Textarea
                  id="claim"
                  placeholder="Örn: &quot;Ankara&apos;da nüfus 2024 yılında 6 milyonu geçti&quot;"
                  rows={6}
                  value={claim}
                  onChange={(e) => setClaim(e.target.value)}
                  required
                />
              </div>

              {error && (
                <div className="bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 p-3 rounded-md text-sm">
                  {error}
                </div>
              )}

              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Search className="h-4 w-4 mr-2 animate-spin" />
                    Analiz ediliyor...
                  </>
                ) : (
                  <>
                    <CheckCircle className="h-4 w-4 mr-2" />
                    İddiayı Kontrol Et (1 Kredi)
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Sonuçlar */}
        <div className="space-y-4">
          {result && (
            <>
              {/* Doğrulanabilirlik Seviyesi */}
              <Card className="border-2 border-green-200 dark:border-green-800">
                <CardHeader>
                  <CardTitle>Sonuç</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <div
                      className={`text-4xl font-bold ${getVerifiabilityColor(
                        result.analysis.verifiability
                      )}`}
                    >
                      {result.analysis.verifiability || 'Bilinmiyor'}
                    </div>
                    {result.analysis.verdict && (
                      <p className="text-sm text-muted-foreground mt-3 bg-muted p-3 rounded-lg">
                        {result.analysis.verdict}
                      </p>
                    )}
                    <p className="text-sm text-muted-foreground mt-3">
                      Kalan Kredi: <strong>{result.creditsRemaining}</strong>
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Kanıtlar */}
              {result.analysis.evidence && result.analysis.evidence.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Search className="h-5 w-5" />
                      Kanıtlar
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 text-sm">
                      {result.analysis.evidence.map((item: string, i: number) => (
                        <li key={i} className="flex items-start gap-2 p-2 bg-blue-50 dark:bg-blue-950/40 rounded">
                          <span className="text-blue-600 dark:text-blue-400 font-bold">{i + 1}.</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}

              {/* Kaynak Önerileri */}
              {result.analysis.sources && result.analysis.sources.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <ExternalLink className="h-5 w-5" />
                      Önerilen Kaynaklar
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {result.analysis.sources.map((source, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2 text-sm p-2 bg-muted rounded"
                        >
                          <span className="text-blue-600 dark:text-blue-400">→</span>
                          <div>
                            <div className="font-medium">{source.title}</div>
                            <a href={source.url} target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 hover:underline text-xs">
                              {source.url}
                            </a>
                            <div className="text-xs text-muted-foreground">Güvenilirlik: {source.reliability}</div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}

              {/* Riskler */}
              {result.analysis.risks && result.analysis.risks.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-amber-700 dark:text-amber-300">
                      <AlertTriangle className="h-5 w-5" />
                      Potansiyel Riskler
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 text-sm">
                      {result.analysis.risks.map((risk: string, i: number) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-amber-600 dark:text-amber-400">⚠</span>
                          <span>{risk}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}

              {/* Öneriler */}
              {result.analysis.recommendations && result.analysis.recommendations.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>Doğrulama Önerileri</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 text-sm text-muted-foreground">
                      {result.analysis.recommendations.map((rec: string, i: number) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-green-600 dark:text-green-400">✓</span>
                          <span>{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}

              <Button
                onClick={() => {
                  setResult(null)
                  setClaim('')
                }}
                variant="outline"
                className="w-full"
              >
                Yeni İddia Kontrol Et
              </Button>
            </>
          )}

          {!result && (
            <Card className="border-dashed border-2">
              <CardContent className="pt-6">
                <div className="text-center text-muted-foreground py-8">
                  <CheckCircle className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>İddiayı yazın ve kontrol edin</p>
                  <p className="text-sm mt-2">Sonuçlar burada görünecek</p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
