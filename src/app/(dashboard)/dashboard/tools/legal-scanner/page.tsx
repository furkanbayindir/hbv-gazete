'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ShieldAlert, AlertTriangle, CheckCircle, Scale } from 'lucide-react'

export default function LegalScannerPage() {
  const [isLoading, setIsLoading] = useState(false)
  const [text, setText] = useState('')
  const [result, setResult] = useState<any>(null)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')
    setResult(null)

    try {
      const res = await fetch('/api/tools/legal-scanner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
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

  const getRiskColor = (level: string) => {
    const lvl = level?.toLowerCase()
    if (lvl?.includes('yüksek') || lvl?.includes('high')) return 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-800'
    if (lvl?.includes('orta') || lvl?.includes('medium')) return 'text-yellow-600 dark:text-yellow-400 bg-yellow-50 dark:bg-yellow-950/40 border-yellow-200 dark:border-yellow-800'
    return 'text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-950/40 border-green-200 dark:border-green-800'
  }

  const getRiskIcon = (level: string) => {
    const lvl = level?.toLowerCase()
    if (lvl?.includes('yüksek') || lvl?.includes('high')) return <AlertTriangle className="h-5 w-5" />
    if (lvl?.includes('orta') || lvl?.includes('medium')) return <ShieldAlert className="h-5 w-5" />
    return <CheckCircle className="h-5 w-5" />
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-2">
          <div className="bg-blue-100 dark:bg-blue-900/40 p-3 rounded-lg">
            <Scale className="h-6 w-6 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <h1 className="text-3xl font-bold">Hukuki Risk Tarayıcı</h1>
            <p className="text-muted-foreground">Basın hukuku açısından metninizi inceleyin</p>
          </div>
        </div>
        <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-lg p-3 mt-4">
          <p className="text-sm text-amber-800 dark:text-amber-200">
            <strong>💰 Maliyet:</strong> 2 kredi • Hakaret, iftira, telif hakkı ve mahremiyet kontrolü
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Form */}
        <Card className="dark:border-gray-700">
          <CardHeader className="dark:bg-gray-800">
            <CardTitle className="text-gray-900 dark:text-white">Metni Girin</CardTitle>
            <CardDescription className="text-gray-600 dark:text-gray-300">
              Hukuki açıdan kontrol etmek istediğiniz metni yazın
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="text">Haber Metni</Label>
                <Textarea
                  id="text"
                  placeholder="Kontrol edilecek metni buraya yazın..."
                  rows={12}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  required
                />
                <p className="text-xs text-muted-foreground">
                  {text.length} karakter
                </p>
              </div>

              {error && (
                <div className="bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 p-3 rounded-md text-sm">
                  {error}
                </div>
              )}

              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Scale className="h-4 w-4 mr-2 animate-spin" />
                    Analiz ediliyor...
                  </>
                ) : (
                  <>
                    <ShieldAlert className="h-4 w-4 mr-2" />
                    Hukuki Risk Kontrolü (2 Kredi)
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
              {/* Genel Risk Seviyesi */}
              <Card className="border-2">
                <CardHeader>
                  <CardTitle>Genel Risk Seviyesi</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <div className={`text-3xl font-bold ${result.analysis.overallRisk?.includes('Yüksek') ? 'text-red-600 dark:text-red-400' :
                      result.analysis.overallRisk?.includes('Orta') ? 'text-yellow-600 dark:text-yellow-400' :
                        'text-green-600 dark:text-green-400'
                      }`}>
                      {result.analysis.overallRisk || 'Bilinmiyor'}
                    </div>
                    <p className="text-sm text-muted-foreground mt-2">
                      Kalan Kredi: <strong>{result.creditsRemaining}</strong>
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Risk Kategorileri */}
              {result.analysis.risks && Object.keys(result.analysis.risks).length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>Risk Kategorileri</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {Object.entries(result.analysis.risks).map(([category, risk]: [string, any]) => (
                      <div
                        key={category}
                        className={`p-3 rounded-lg border ${getRiskColor(risk.level)}`}
                      >
                        <div className="flex items-center gap-2 mb-2">
                          {getRiskIcon(risk.level)}
                          <h4 className="font-semibold">{category}</h4>
                        </div>
                        <p className="text-sm mb-2">{risk.description}</p>
                        {risk.problematicPhrases && risk.problematicPhrases.length > 0 && (
                          <div className="text-xs mt-2">
                            <strong>Sorunlu ifadeler:</strong>
                            <ul className="list-disc list-inside mt-1">
                              {risk.problematicPhrases.map((phrase: string, i: number) => (
                                <li key={i}>&quot;{phrase}&quot;</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}

              {/* Öneriler */}
              {result.analysis.suggestions && result.analysis.suggestions.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
                      Düzeltme Önerileri
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 text-sm">
                      {result.analysis.suggestions.map((suggestion: string, i: number) => (
                        <li key={i} className="flex items-start gap-2 p-2 bg-green-50 dark:bg-green-950/40 rounded">
                          <span className="text-green-600 dark:text-green-400">✓</span>
                          <span>{suggestion}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}

              {/* Yasal Uyarı */}
              <Card className="border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40">
                <CardContent className="pt-4">
                  <p className="text-xs text-amber-800 dark:text-amber-200">
                    <strong>⚖️ Yasal Uyarı:</strong> Bu analiz sadece bilgilendirme amaçlıdır.
                    Hukuki kesinlik için mutlaka bir avukata danışın.
                  </p>
                </CardContent>
              </Card>

              <Button
                onClick={() => {
                  setResult(null)
                  setText('')
                }}
                variant="outline"
                className="w-full"
              >
                Yeni Metin Tara
              </Button>
            </>
          )}

          {!result && (
            <Card className="border-dashed border-2">
              <CardContent className="pt-6">
                <div className="text-center text-muted-foreground py-8">
                  <Scale className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>Metni yazın ve hukuki risk kontrolü yapın</p>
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
