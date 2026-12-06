'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { upload } from '@vercel/blob/client'
import { AudioLines, FileAudio, Loader2, Quote, HelpCircle, SearchCheck, Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { CopyButton, ErrorBox, ToolHeader, downloadText, notifyCreditsChanged, postJson } from '@/components/tools/shared'
import {
  AUDIO_EXTENSIONS,
  DIRECT_UPLOAD_LIMIT,
  MAX_AUDIO_BYTES,
  type TranscriptResult,
} from '@/lib/tool-types'

type ApiResponse = { result: TranscriptResult; creditsRemaining: number }

function formatTime(sec: number) {
  const m = Math.floor(sec / 60)
  const s = Math.floor(sec % 60)
  return `${m}:${String(s).padStart(2, '0')}`
}

function formatSize(bytes: number) {
  return `${(bytes / 1024 / 1024).toLocaleString('tr-TR', { maximumFractionDigits: 1 })} MB`
}

function transcriptToText(r: TranscriptResult) {
  if (!r.segments.length) return r.text
  return r.segments.map((s) => `[${formatTime(s.start)}] ${s.speaker ?? ''}: ${s.text}`).join('\n')
}

const SPEAKER_COLORS = [
  'text-blue-700 dark:text-blue-300',
  'text-orange-700 dark:text-orange-300',
  'text-emerald-700 dark:text-emerald-300',
  'text-purple-700 dark:text-purple-300',
]

export default function TranscriptPage() {
  const { data: session } = useSession()
  const [file, setFile] = useState<File | null>(null)
  const [diarize, setDiarize] = useState(true)
  const [analyze, setAnalyze] = useState(true)
  const [stage, setStage] = useState<'idle' | 'uploading' | 'transcribing'>('idle')
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState('')
  const [result, setResult] = useState<ApiResponse | null>(null)

  const onFile = (f: File | null) => {
    setError('')
    if (!f) return setFile(null)
    const ext = f.name.split('.').pop()?.toLowerCase() ?? ''
    if (!AUDIO_EXTENSIONS.includes(ext)) {
      setFile(null)
      return setError(`Desteklenmeyen dosya türü. Desteklenenler: ${AUDIO_EXTENSIONS.join(', ')}`)
    }
    if (f.size > MAX_AUDIO_BYTES) {
      setFile(null)
      return setError(`Dosya ${formatSize(f.size)}; en fazla 25 MB yüklenebilir. Sesi sıkıştırın veya bölün.`)
    }
    setFile(f)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!file) return
    setError('')
    setResult(null)
    try {
      let data: ApiResponse
      if (file.size <= DIRECT_UPLOAD_LIMIT) {
        setStage('transcribing')
        const form = new FormData()
        form.append('file', file)
        form.append('diarize', String(diarize))
        form.append('analyze', String(analyze))
        const res = await fetch('/api/tools/transcript', { method: 'POST', body: form })
        const json = await res.json().catch(() => ({}))
        if (!res.ok) throw new Error(json.error || 'Transkript başarısız oldu')
        data = json
      } else {
        const userId = session?.user?.id
        if (!userId) throw new Error('Oturum bulunamadı, sayfayı yenileyin')
        setStage('uploading')
        setProgress(0)
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
        const blob = await upload(`transcripts/${userId}/${safeName}`, file, {
          access: 'private',
          handleUploadUrl: '/api/tools/transcript/upload',
          onUploadProgress: ({ percentage }) => setProgress(Math.round(percentage)),
        })
        setStage('transcribing')
        data = await postJson<ApiResponse>('/api/tools/transcript', {
          pathname: blob.pathname,
          fileName: file.name,
          diarize,
          analyze,
        })
      }
      setResult(data)
      notifyCreditsChanged()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Bir hata oluştu')
    } finally {
      setStage('idle')
    }
  }

  const r = result?.result
  const speakers = r ? Array.from(new Set(r.segments.map((s) => s.speaker ?? ''))) : []
  const busy = stage !== 'idle'

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <ToolHeader toolId="transcript" note="Ses veya video kaydı Türkçe metne dökülür (en fazla 25 MB)" />

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <Card className="lg:col-span-2 h-fit">
          <CardHeader>
            <CardTitle>Kayıt Dosyası</CardTitle>
            <CardDescription>Röportaj, basın toplantısı veya konuşma kaydı</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <label
                htmlFor="file"
                className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-border p-6 text-center hover:bg-muted transition-colors"
              >
                {file ? (
                  <>
                    <FileAudio className="h-8 w-8 text-orange-600 dark:text-orange-400" />
                    <span className="text-sm font-medium break-all">{file.name}</span>
                    <span className="text-xs text-muted-foreground">{formatSize(file.size)} • değiştirmek için tıklayın</span>
                  </>
                ) : (
                  <>
                    <Upload className="h-8 w-8 text-muted-foreground" />
                    <span className="text-sm font-medium">Dosya seçin</span>
                    <span className="text-xs text-muted-foreground">mp3, m4a, wav, mp4, webm… en fazla 25 MB</span>
                  </>
                )}
                <input
                  id="file"
                  type="file"
                  accept="audio/*,video/*"
                  className="sr-only"
                  onChange={(e) => onFile(e.target.files?.[0] ?? null)}
                />
              </label>

              <div className="space-y-3">
                <div className="flex items-start gap-2">
                  <Checkbox id="diarize" checked={diarize} onCheckedChange={(v) => setDiarize(v === true)} />
                  <div className="grid gap-1">
                    <Label htmlFor="diarize" className="font-normal leading-snug">
                      Konuşmacıları ayır
                    </Label>
                    <p className="text-xs text-muted-foreground">Röportajlarda kimin ne dediğini gösterir</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Checkbox id="analyze" checked={analyze} onCheckedChange={(v) => setAnalyze(v === true)} />
                  <div className="grid gap-1">
                    <Label htmlFor="analyze" className="font-normal leading-snug">
                      Özet ve alıntı önerileri
                    </Label>
                    <p className="text-xs text-muted-foreground">Öne çıkan alıntılar, takip soruları, doğrulanacak iddialar</p>
                  </div>
                </div>
              </div>

              {error && <ErrorBox message={error} />}

              <Button type="submit" className="w-full" disabled={!file || busy}>
                {stage === 'uploading' && (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Yükleniyor… %{progress}
                  </>
                )}
                {stage === 'transcribing' && (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Metne dökülüyor…
                  </>
                )}
                {stage === 'idle' && (
                  <>
                    <AudioLines className="h-4 w-4 mr-2" /> Transkript Oluştur
                  </>
                )}
              </Button>
              {stage === 'transcribing' && (
                <p className="text-xs text-muted-foreground text-center">
                  Uzun kayıtlar birkaç dakika sürebilir, sayfayı kapatmayın.
                </p>
              )}
            </form>
          </CardContent>
        </Card>

        <div className="lg:col-span-3 space-y-4">
          {!r && (
            <Card className="border-dashed border-2">
              <CardContent className="py-12 text-center text-muted-foreground">
                <AudioLines className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>Transkript burada görünecek</p>
                <p className="text-sm mt-2">Kopyalayabilir veya .txt olarak indirebilirsiniz</p>
              </CardContent>
            </Card>
          )}

          {r && (
            <>
              {r.analysis && (
                <Card className="border-2 border-orange-200 dark:border-orange-800">
                  <CardHeader>
                    <CardTitle>Özet</CardTitle>
                    {r.analysis.topics?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {r.analysis.topics.map((t, i) => (
                          <span key={i} className="rounded-full bg-muted px-2.5 py-0.5 text-xs">
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm leading-relaxed">{r.analysis.summary}</p>
                  </CardContent>
                </Card>
              )}

              {r.analysis?.keyQuotes?.length ? (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                      <Quote className="h-4 w-4 text-orange-600 dark:text-orange-400" /> Öne Çıkan Alıntılar
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {r.analysis.keyQuotes.map((q, i) => (
                      <div key={i} className="border-l-2 border-orange-300 dark:border-orange-700 pl-3">
                        <p className="text-sm italic">“{q.quote}”</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {q.speaker ? `${q.speaker} • ` : ''}
                          {q.why}
                        </p>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              ) : null}

              {r.analysis && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {r.analysis.followUpQuestions?.length > 0 && (
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-base">
                          <HelpCircle className="h-4 w-4 text-blue-600 dark:text-blue-400" /> Takip Soruları
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-1.5 text-sm list-disc pl-4">
                          {r.analysis.followUpQuestions.map((q, i) => (
                            <li key={i}>{q}</li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>
                  )}
                  {r.analysis.factCheckItems?.length > 0 && (
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-base">
                          <SearchCheck className="h-4 w-4 text-green-600 dark:text-green-400" /> Doğrulanacaklar
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-1.5 text-sm list-disc pl-4">
                          {r.analysis.factCheckItems.map((q, i) => (
                            <li key={i}>{q}</li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>
                  )}
                </div>
              )}

              <Card>
                <CardHeader>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <CardTitle>Transkript</CardTitle>
                      <CardDescription className="mt-1">
                        {r.durationSeconds ? `${formatTime(r.durationSeconds)} • ` : ''}
                        {r.text.split(/\s+/).filter(Boolean).length} kelime • Kalan kredi:{' '}
                        <strong>{result!.creditsRemaining}</strong>
                      </CardDescription>
                    </div>
                    <div className="flex gap-2">
                      <CopyButton text={transcriptToText(r)} />
                      <Button size="sm" variant="outline" onClick={() => downloadText(transcriptToText(r), file?.name ?? 'transkript')}>
                        .txt
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {r.segments.length > 0 ? (
                    <div className="max-h-[560px] space-y-3 overflow-y-auto pr-2">
                      {r.segments.map((s, i) => (
                        <div key={i} className="flex gap-3 text-sm">
                          <span className="w-12 flex-shrink-0 pt-0.5 text-xs tabular-nums text-muted-foreground">
                            {formatTime(s.start)}
                          </span>
                          <div>
                            <span
                              className={`font-semibold ${SPEAKER_COLORS[speakers.indexOf(s.speaker ?? '') % SPEAKER_COLORS.length]}`}
                            >
                              Konuşmacı {s.speaker}
                            </span>
                            <p className="leading-relaxed">{s.text}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="max-h-[560px] overflow-y-auto whitespace-pre-wrap text-sm leading-relaxed">{r.text}</p>
                  )}
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
