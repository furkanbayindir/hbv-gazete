'use client'

import { useRef, useState } from 'react'
import { LayoutTemplate, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { DownloadPngButton, ErrorBox, ToolHeader, notifyCreditsChanged, postJson } from '@/components/tools/shared'
import {
  INFOGRAPHIC_THEMES,
  InfographicView,
  type InfographicTheme,
} from '@/components/tools/InfographicView'
import type { InfographicSpec } from '@/lib/tool-types'

export default function InfographicPage() {
  const [content, setContent] = useState('')
  const [focus, setFocus] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [spec, setSpec] = useState<InfographicSpec | null>(null)
  const [theme, setTheme] = useState<InfographicTheme>('lacivert')
  const [creditsRemaining, setCreditsRemaining] = useState<number | null>(null)
  const ref = useRef<HTMLDivElement>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')
    try {
      const res = await postJson<{ result: InfographicSpec; creditsRemaining: number }>('/api/tools/infographic', {
        content,
        focus: focus || undefined,
      })
      setSpec(res.result)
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
      <ToolHeader toolId="infographic" note="Metindeki rakamlar ve ana noktalar tek sayfalık görsele dönüşür" />

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <Card className="lg:col-span-2 h-fit">
          <CardHeader>
            <CardTitle>Kaynak Metin</CardTitle>
            <CardDescription>Haber, rapor özeti veya basın bülteni yapıştırın</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="content">Metin</Label>
                <Textarea
                  id="content"
                  rows={10}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Rakam ve bilgi içeren metni buraya yapıştırın..."
                  required
                  minLength={50}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="focus">Odak (isteğe bağlı)</Label>
                <Input
                  id="focus"
                  value={focus}
                  onChange={(e) => setFocus(e.target.value)}
                  placeholder="Örn: Gençler üzerindeki etkisi"
                />
              </div>
              {error && <ErrorBox message={error} />}
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" /> İnfografik hazırlanıyor...
                  </>
                ) : (
                  <>
                    <LayoutTemplate className="h-4 w-4 mr-2" /> İnfografik Oluştur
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
                <LayoutTemplate className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>İnfografik burada görünecek</p>
                <p className="text-sm mt-2">Tema seçip PNG olarak indirebilirsiniz</p>
              </CardContent>
            </Card>
          )}

          {spec && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">Tema:</span>
                  {INFOGRAPHIC_THEMES.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTheme(t.id)}
                      className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-sm ${
                        theme === t.id ? 'border-foreground font-medium' : 'border-border text-muted-foreground'
                      }`}
                    >
                      <span className="h-3 w-3 rounded-full" style={{ background: t.swatch }} />
                      {t.label}
                    </button>
                  ))}
                </div>
                <DownloadPngButton getNode={() => ref.current} fileName={spec.title} />
              </div>

              <div className="overflow-x-auto">
                <InfographicView ref={ref} spec={spec} theme={theme} />
              </div>

              <p className="text-xs text-muted-foreground">
                Yayından önce rakamları kaynak metinle karşılaştırın.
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
