'use client'

import { useState } from 'react'
import { Clapperboard, Loader2, Camera, Film, Mic, ShieldAlert } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { CopyButton, ErrorBox, ToolHeader, downloadText, notifyCreditsChanged, postJson } from '@/components/tools/shared'
import type { VideoScript } from '@/lib/tool-types'

const selectClass =
  'border-input dark:bg-input/30 h-9 w-full rounded-md border bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]'

function formatTime(sec: number) {
  return `${Math.floor(sec / 60)}:${String(Math.round(sec % 60)).padStart(2, '0')}`
}

function scriptToText(s: VideoScript) {
  let t = 0
  const lines = [`${s.title}`, s.logline, '']
  for (const sc of s.scenes) {
    lines.push(`SAHNE ${sc.number} [${formatTime(t)}–${formatTime(t + sc.durationSeconds)}] ${sc.shotType}`)
    lines.push(`  Görüntü: ${sc.visual}`)
    lines.push(`  Dış ses: ${sc.voiceover}`)
    if (sc.onScreenText) lines.push(`  Ekran yazısı: ${sc.onScreenText}`)
    if (sc.sound) lines.push(`  Ses: ${sc.sound}`)
    lines.push('')
    t += sc.durationSeconds
  }
  const list = (title: string, items: string[]) =>
    items?.length ? [title, ...items.map((i) => `- ${i}`), ''] : []
  lines.push(...list('ÇEKİM LİSTESİ', s.shotList))
  lines.push(...list('B-ROLL', s.bRoll))
  lines.push(...list('RÖPORTAJ ÖNERİLERİ', s.interviewSuggestions))
  lines.push(...list('ETİK NOTLAR', s.ethicsNotes))
  return lines.join('\n')
}

function ListCard({ title, icon: Icon, items }: { title: string; icon: typeof Camera; items: string[] }) {
  if (!items?.length) return null
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Icon className="h-4 w-4 text-rose-600 dark:text-rose-400" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="space-y-1.5 text-sm">
          {items.map((item, i) => (
            <li key={i} className="flex gap-2">
              <span className="text-muted-foreground">•</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}

export default function VideoScriptPage() {
  const [content, setContent] = useState('')
  const [durationSeconds, setDurationSeconds] = useState(90)
  const [format, setFormat] = useState<'yatay' | 'dikey' | 'kare'>('yatay')
  const [platform, setPlatform] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<{ result: VideoScript; creditsRemaining: number } | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')
    try {
      const data = await postJson<{ result: VideoScript; creditsRemaining: number }>('/api/tools/video-script', {
        content,
        durationSeconds,
        format,
        platform: platform || undefined,
      })
      setResult(data)
      notifyCreditsChanged()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Bir hata oluştu')
    } finally {
      setIsLoading(false)
    }
  }

  const script = result?.result
  let elapsed = 0

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <ToolHeader toolId="video-script" note="Sahne sahne senaryo, dış ses metni ve çekim listesi" />

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <Card className="lg:col-span-2 h-fit">
          <CardHeader>
            <CardTitle>Haber Metni</CardTitle>
            <CardDescription>Videoya dönüştürmek istediğiniz haberi yapıştırın</CardDescription>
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
                  placeholder="Haber metnini buraya yapıştırın..."
                  required
                  minLength={50}
                />
                <p className="text-xs text-muted-foreground">{content.length} / 12.000 karakter</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="duration">Süre</Label>
                  <select
                    id="duration"
                    className={selectClass}
                    value={durationSeconds}
                    onChange={(e) => setDurationSeconds(Number(e.target.value))}
                  >
                    <option value={30}>30 saniye</option>
                    <option value={60}>1 dakika</option>
                    <option value={90}>1,5 dakika</option>
                    <option value={180}>3 dakika</option>
                    <option value={300}>5 dakika</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="format">Format</Label>
                  <select
                    id="format"
                    className={selectClass}
                    value={format}
                    onChange={(e) => setFormat(e.target.value as typeof format)}
                  >
                    <option value="yatay">Yatay (16:9)</option>
                    <option value="dikey">Dikey (9:16)</option>
                    <option value="kare">Kare (1:1)</option>
                  </select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="platform">Platform (isteğe bağlı)</Label>
                <Input
                  id="platform"
                  value={platform}
                  onChange={(e) => setPlatform(e.target.value)}
                  placeholder="Örn: YouTube, Instagram Reels, TV bülteni"
                />
              </div>
              {error && <ErrorBox message={error} />}
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Senaryo hazırlanıyor...
                  </>
                ) : (
                  <>
                    <Clapperboard className="h-4 w-4 mr-2" /> Senaryo Oluştur
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="lg:col-span-3 space-y-4">
          {!script && (
            <Card className="border-dashed border-2">
              <CardContent className="py-12 text-center text-muted-foreground">
                <Clapperboard className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>Senaryo burada görünecek</p>
                <p className="text-sm mt-2">Her sahne için görüntü, dış ses, ekran yazısı ve süre</p>
              </CardContent>
            </Card>
          )}

          {script && (
            <>
              <Card className="border-2 border-rose-200 dark:border-rose-800">
                <CardHeader>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <CardTitle>{script.title}</CardTitle>
                      <CardDescription className="mt-1">{script.logline}</CardDescription>
                    </div>
                    <div className="flex gap-2">
                      <CopyButton text={scriptToText(script)} />
                      <Button size="sm" variant="outline" onClick={() => downloadText(scriptToText(script), script.title)}>
                        .txt
                      </Button>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {script.scenes.length} sahne • toplam{' '}
                    {formatTime(script.scenes.reduce((a, s) => a + (s.durationSeconds || 0), 0))} • Kalan kredi:{' '}
                    <strong>{result.creditsRemaining}</strong>
                  </p>
                </CardHeader>
              </Card>

              <div className="space-y-3">
                {script.scenes.map((sc) => {
                  const start = elapsed
                  elapsed += sc.durationSeconds || 0
                  return (
                    <Card key={sc.number} className="py-4">
                      <CardContent className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="rounded bg-rose-100 dark:bg-rose-900/40 px-2 py-0.5 font-semibold text-rose-700 dark:text-rose-300">
                            Sahne {sc.number}
                          </span>
                          <span className="text-muted-foreground tabular-nums">
                            {formatTime(start)}–{formatTime(elapsed)}
                          </span>
                          <span className="rounded bg-muted px-2 py-0.5">{sc.shotType}</span>
                        </div>
                        <p className="text-sm">
                          <span className="font-medium">Görüntü: </span>
                          {sc.visual}
                        </p>
                        <p className="text-sm border-l-2 border-rose-300 dark:border-rose-700 pl-3 italic">
                          {sc.voiceover}
                        </p>
                        {sc.onScreenText && (
                          <p className="text-xs">
                            <span className="font-medium">Ekran yazısı: </span>
                            {sc.onScreenText}
                          </p>
                        )}
                        {sc.sound && <p className="text-xs text-muted-foreground">Ses: {sc.sound}</p>}
                      </CardContent>
                    </Card>
                  )
                })}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <ListCard title="Çekim Listesi" icon={Camera} items={script.shotList} />
                <ListCard title="B-Roll Önerileri" icon={Film} items={script.bRoll} />
                <ListCard title="Röportaj Önerileri" icon={Mic} items={script.interviewSuggestions} />
                <ListCard title="Etik Notlar" icon={ShieldAlert} items={script.ethicsNotes} />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
