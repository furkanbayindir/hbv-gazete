'use client'

import { useRef, useState } from 'react'
import { AreaChart, BarChart3, LineChart, Loader2, PieChart, Table } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { DownloadPngButton, ErrorBox, ToolHeader, notifyCreditsChanged, postJson } from '@/components/tools/shared'
import { ChartTable, ChartView } from '@/components/tools/ChartView'
import { useTheme } from '@/components/providers/ThemeProvider'
import type { ChartSpec, ChartType } from '@/lib/tool-types'

const TYPE_OPTIONS: Array<{ type: ChartType; label: string; icon: typeof BarChart3 }> = [
  { type: 'bar', label: 'Çubuk', icon: BarChart3 },
  { type: 'line', label: 'Çizgi', icon: LineChart },
  { type: 'area', label: 'Alan', icon: AreaChart },
  { type: 'pie', label: 'Pasta', icon: PieChart },
]

const SAMPLE = `Yıl,Erkek,Kadın
2019,412,388
2020,398,402
2021,430,451
2022,445,470
2023,460,498`

export default function ChartToolPage() {
  const { resolvedTheme } = useTheme()
  const [data, setData] = useState('')
  const [goal, setGoal] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [spec, setSpec] = useState<ChartSpec | null>(null)
  const [type, setType] = useState<ChartType>('bar')
  const [showTable, setShowTable] = useState(false)
  const [creditsRemaining, setCreditsRemaining] = useState<number | null>(null)
  const chartRef = useRef<HTMLDivElement>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')
    try {
      const res = await postJson<{ result: ChartSpec; creditsRemaining: number }>('/api/tools/chart', {
        data,
        goal: goal || undefined,
      })
      setSpec(res.result)
      setType(res.result.chartType)
      setCreditsRemaining(res.creditsRemaining)
      notifyCreditsChanged()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Bir hata oluştu')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <ToolHeader toolId="chart" note="Veriniz uygun grafik türüne dönüştürülür, PNG olarak indirilir" />

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <Card className="lg:col-span-2 h-fit">
          <CardHeader>
            <CardTitle>Veri</CardTitle>
            <CardDescription>Excel&apos;den kopyaladığınız tabloyu veya CSV&apos;yi yapıştırın</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="data">Tablo</Label>
                  <button
                    type="button"
                    className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
                    onClick={() => setData(SAMPLE)}
                  >
                    Örnek veri
                  </button>
                </div>
                <Textarea
                  id="data"
                  rows={10}
                  value={data}
                  onChange={(e) => setData(e.target.value)}
                  placeholder={SAMPLE}
                  className="font-mono text-sm"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="goal">Ne anlatmak istiyorsunuz? (isteğe bağlı)</Label>
                <Input
                  id="goal"
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  placeholder="Örn: Kadın öğrenci sayısının erkekleri geçtiğini göster"
                />
              </div>
              {error && <ErrorBox message={error} />}
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Grafik hazırlanıyor...
                  </>
                ) : (
                  <>
                    <BarChart3 className="h-4 w-4 mr-2" /> Grafik Oluştur
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="lg:col-span-3 space-y-4">
          {!spec && (
            <Card className="border-dashed border-2">
              <CardContent className="py-12 text-center text-muted-foreground">
                <LineChart className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>Grafik burada görünecek</p>
                <p className="text-sm mt-2">Türünü değiştirebilir, PNG olarak indirebilirsiniz</p>
              </CardContent>
            </Card>
          )}

          {spec && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1 rounded-lg bg-muted p-1">
                  {TYPE_OPTIONS.map(({ type: t, label, icon: Icon }) => {
                    const disabled = t === 'pie' && spec.series.length > 1
                    return (
                      <button
                        key={t}
                        type="button"
                        disabled={disabled}
                        title={disabled ? 'Pasta grafik tek seri ile çalışır' : undefined}
                        onClick={() => setType(t)}
                        className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm transition-colors disabled:opacity-40 ${
                          type === t ? 'bg-card shadow-sm font-medium' : 'text-muted-foreground hover:text-foreground'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                        {label}
                      </button>
                    )
                  })}
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => setShowTable((v) => !v)}>
                    <Table className="h-4 w-4 mr-1" />
                    {showTable ? 'Tabloyu gizle' : 'Tablo'}
                  </Button>
                  <DownloadPngButton getNode={() => chartRef.current} fileName={spec.title} />
                </div>
              </div>

              <div ref={chartRef} className="rounded-xl border">
                <ChartView spec={spec} type={type} theme={resolvedTheme} />
              </div>

              {showTable && <ChartTable spec={spec} />}

              {spec.insight && (
                <Card className="py-4 bg-cyan-50 dark:bg-cyan-950/40 border-cyan-200 dark:border-cyan-800">
                  <CardContent className="text-sm">
                    <span className="font-semibold text-cyan-900 dark:text-cyan-100">Ana bulgu: </span>
                    <span className="text-cyan-800 dark:text-cyan-200">{spec.insight}</span>
                  </CardContent>
                </Card>
              )}

              <p className="text-xs text-muted-foreground">
                Değerleri tablo görünümünden kaynak verinizle karşılaştırarak kontrol edin.
                {creditsRemaining !== null && (
                  <>
                    {' '}
                    Kalan kredi: <strong>{creditsRemaining}</strong>
                  </>
                )}
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
