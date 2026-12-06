'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { BarChart3, TrendingUp, FileText, Download } from 'lucide-react'

export default function DataAnalysisPage() {
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState('')
  const [question, setQuestion] = useState('')
  const [result, setResult] = useState<any>(null)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')
    setResult(null)

    try {
      const res = await fetch('/api/tools/data-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data, question }),
      })

      const responseData = await res.json()

      if (!res.ok) {
        throw new Error(responseData.error || 'Analiz başarısız')
      }

      setResult(responseData)
    } catch (err: any) {
      setError(err.message || 'Bir hata oluştu')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-2">
          <div className="bg-indigo-100 dark:bg-indigo-900/40 p-3 rounded-lg">
            <BarChart3 className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
          </div>
          <div>
            <h1 className="text-3xl font-bold">Veri Analizi</h1>
            <p className="text-muted-foreground">Araştırmacı gazetecilik için veri görselleştirme</p>
          </div>
        </div>
        <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-lg p-3 mt-4">
          <p className="text-sm text-amber-800 dark:text-amber-200">
            <strong>💰 Maliyet:</strong> 2 kredi • Veri analizi, trend tespiti ve görselleştirme önerileri
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Form */}
        <Card className="dark:border-gray-700">
          <CardHeader className="dark:bg-gray-800">
            <CardTitle className="text-gray-900 dark:text-white">Veri ve Soru</CardTitle>
            <CardDescription className="text-gray-600 dark:text-gray-300">
              Analiz edilecek veriyi ve sorunuzu girin
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="data">Veri (CSV, JSON veya metin)</Label>
                <Textarea
                  id="data"
                  placeholder="Yıl,Değer&#10;2020,100&#10;2021,150&#10;2022,180&#10;2023,200"
                  rows={8}
                  value={data}
                  onChange={(e) => setData(e.target.value)}
                  required
                  className="font-mono text-sm"
                />
                <p className="text-xs text-muted-foreground">
                  CSV, JSON veya tablo formatında veri girebilirsiniz
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="question">Analiz Sorusu</Label>
                <Input
                  id="question"
                  placeholder="Örn: Bu verilerdeki trend nedir?"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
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
                    <TrendingUp className="h-4 w-4 mr-2 animate-spin" />
                    Analiz ediliyor...
                  </>
                ) : (
                  <>
                    <BarChart3 className="h-4 w-4 mr-2" />
                    Veriyi Analiz Et (2 Kredi)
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
              {/* Özet */}
              <Card className="border-2 border-indigo-200 dark:border-indigo-800">
                <CardHeader>
                  <CardTitle>Analiz Özeti</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-3">
                    {result.analysis.summary}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Kalan Kredi: <strong>{result.creditsRemaining}</strong>
                  </p>
                </CardContent>
              </Card>

              {/* Ana Bulgular */}
              {result.analysis.findings && result.analysis.findings.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <TrendingUp className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                      Ana Bulgular
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 text-sm">
                      {result.analysis.findings.map((finding: string, i: number) => (
                        <li key={i} className="flex items-start gap-2 p-2 bg-indigo-50 dark:bg-indigo-950/40 rounded">
                          <span className="text-indigo-600 dark:text-indigo-400 font-bold">{i + 1}.</span>
                          <span>{finding}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}

              {/* İstatistikler */}
              {result.analysis.statistics && (
                <Card>
                  <CardHeader>
                    <CardTitle>İstatistiksel Bilgiler</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {Object.entries(result.analysis.statistics).map(([key, value]: [string, any]) => (
                      <div key={key} className="flex justify-between items-center border-b pb-2 last:border-0">
                        <span className="text-sm text-muted-foreground">{key}</span>
                        <span className="font-semibold">{String(value)}</span>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}

              {/* Görselleştirme Önerileri */}
              {result.analysis.visualizationSuggestions && result.analysis.visualizationSuggestions.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <BarChart3 className="h-5 w-5" />
                      Görselleştirme Önerileri
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-3">
                      {result.analysis.visualizationSuggestions.map((suggestion: any, i: number) => (
                        <li key={i} className="p-3 bg-muted rounded-lg">
                          <div className="font-semibold text-sm mb-1">{suggestion.type}</div>
                          <div className="text-xs text-muted-foreground">{suggestion.reason}</div>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}

              {/* Haber Açısı Önerileri */}
              {result.analysis.storyAngles && result.analysis.storyAngles.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <FileText className="h-5 w-5 text-green-600 dark:text-green-400" />
                      Haber Açısı Önerileri
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 text-sm">
                      {result.analysis.storyAngles.map((angle: string, i: number) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-green-600 dark:text-green-400">→</span>
                          <span>{angle}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}

              {/* Kaynaklar */}
              {result.analysis.dataSources && result.analysis.dataSources.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>Önerilen Veri Kaynakları</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 text-sm">
                      {result.analysis.dataSources.map((source: string, i: number) => (
                        <li key={i} className="flex items-start gap-2 text-blue-600 dark:text-blue-400">
                          <span>•</span>
                          <span>{source}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}

              {/* Metodoloji Notları */}
              {result.analysis.methodologyNotes && (
                <Card className="border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40">
                  <CardHeader>
                    <CardTitle className="text-amber-800 dark:text-amber-200 text-sm">Metodoloji Notları</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-xs text-amber-700 dark:text-amber-300">
                      {result.analysis.methodologyNotes}
                    </p>
                  </CardContent>
                </Card>
              )}

              <Button
                onClick={() => {
                  setResult(null)
                  setData('')
                  setQuestion('')
                }}
                variant="outline"
                className="w-full"
              >
                Yeni Veri Analiz Et
              </Button>
            </>
          )}

          {!result && (
            <Card className="border-dashed border-2">
              <CardContent className="pt-6">
                <div className="text-center text-muted-foreground py-8">
                  <BarChart3 className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>Veri ve sorunuzu girin</p>
                  <p className="text-sm mt-2">AI ile veri analizi ve görselleştirme önerileri</p>
                  <div className="mt-4 text-xs space-y-1">
                    <p><strong>Desteklenen formatlar:</strong></p>
                    <p>• CSV (virgülle ayrılmış)</p>
                    <p>• JSON (JavaScript Object Notation)</p>
                    <p>• Tablo (metinsel)</p>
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
