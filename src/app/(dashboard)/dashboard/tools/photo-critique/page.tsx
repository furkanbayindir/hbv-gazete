'use client'

import { useState, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Camera, Upload, CheckCircle, AlertTriangle, Image as ImageIcon, X, Link } from 'lucide-react'

interface PhotoCriterion {
  name: string
  score: number
  comment: string
}

interface PhotoCritiqueResult {
  analysis: {
    overallScore: number
    criteria: Record<string, PhotoCriterion>
    strengths: string[]
    improvements: string[]
    ethicalWarnings: string[]
  }
  creditsRemaining: number
}

export default function PhotoCritiquePage() {
  const [isLoading, setIsLoading] = useState(false)
  const [imageUrl, setImageUrl] = useState('')
  const [description, setDescription] = useState('')
  const [result, setResult] = useState<PhotoCritiqueResult | null>(null)
  const [error, setError] = useState('')
  const [previewUrl, setPreviewUrl] = useState('')
  const [uploadMode, setUploadMode] = useState<'url' | 'file'>('file')
  const [base64Image, setBase64Image] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Dosya boyutu kontrolü (max 20MB)
    if (file.size > 20 * 1024 * 1024) {
      setError('Dosya boyutu 20MB\'dan küçük olmalıdır.')
      return
    }

    // Dosya türü kontrolü
    if (!file.type.startsWith('image/')) {
      setError('Lütfen geçerli bir resim dosyası seçin (JPEG, PNG, GIF, WebP).')
      return
    }

    setError('')

    const reader = new FileReader()
    reader.onload = (event) => {
      const base64 = event.target?.result as string
      setBase64Image(base64)
      setPreviewUrl(base64)
    }
    reader.onerror = () => {
      setError('Dosya okunamadı. Lütfen tekrar deneyin.')
    }
    reader.readAsDataURL(file)
  }

  const clearFile = () => {
    setBase64Image('')
    setPreviewUrl('')
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')
    setResult(null)

    // Gönderilecek resim verisini belirle
    const imageData = uploadMode === 'file' ? base64Image : imageUrl

    if (!imageData) {
      setError(uploadMode === 'file' ? 'Lütfen bir fotoğraf yükleyin.' : 'Lütfen bir URL girin.')
      setIsLoading(false)
      return
    }

    try {
      const res = await fetch('/api/tools/photo-critique', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageUrl: imageData, description }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Analiz başarısız')
      }

      setResult(data)
      if (uploadMode === 'url') {
        setPreviewUrl(imageUrl)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Bir hata oluştu')
    } finally {
      setIsLoading(false)
    }
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600 dark:text-green-400'
    if (score >= 60) return 'text-yellow-600 dark:text-yellow-400'
    return 'text-red-600 dark:text-red-400'
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-2">
          <div className="bg-purple-100 dark:bg-purple-900/40 p-3 rounded-lg">
            <Camera className="h-6 w-6 text-purple-600 dark:text-purple-400" />
          </div>
          <div>
            <h1 className="text-3xl font-bold">Fotoğraf Eleştirisi</h1>
            <p className="text-muted-foreground">Görsel kompozisyon ve etik analizi</p>
          </div>
        </div>
        <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-lg p-3 mt-4">
          <p className="text-sm text-amber-800 dark:text-amber-200">
            <strong>💰 Maliyet:</strong> 2 kredi • Kompozisyon, ışık, etik ve teknik analiz
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Form */}
        <Card>
          <CardHeader>
            <CardTitle>Fotoğraf Bilgileri</CardTitle>
            <CardDescription>
              Fotoğraf yükleyin veya URL girin
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Mod Seçimi */}
              <div className="flex gap-2 p-1 bg-gray-100 dark:bg-gray-800 rounded-lg">
                <button
                  type="button"
                  onClick={() => { setUploadMode('file'); setError(''); }}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-md text-sm font-medium transition-colors ${uploadMode === 'file'
                    ? 'bg-white dark:bg-gray-700 shadow text-purple-600 dark:text-purple-400'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                    }`}
                >
                  <Upload className="h-4 w-4" />
                  Dosya Yükle
                </button>
                <button
                  type="button"
                  onClick={() => { setUploadMode('url'); setError(''); clearFile(); }}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-md text-sm font-medium transition-colors ${uploadMode === 'url'
                    ? 'bg-white dark:bg-gray-700 shadow text-purple-600 dark:text-purple-400'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                    }`}
                >
                  <Link className="h-4 w-4" />
                  URL Gir
                </button>
              </div>

              {/* Dosya Yükleme */}
              {uploadMode === 'file' && (
                <div className="space-y-2">
                  <Label htmlFor="fileUpload">Fotoğraf Seç</Label>
                  {!base64Image ? (
                    <div
                      className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-8 text-center cursor-pointer hover:border-purple-400 hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-colors"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Upload className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
                      <p className="text-sm text-gray-600 dark:text-gray-400">Tıklayın veya sürükleyip bırakın</p>
                      <p className="text-xs text-muted-foreground mt-1">JPEG, PNG, GIF, WebP (max 20MB)</p>
                    </div>
                  ) : (
                    <div className="relative">
                      <img
                        src={previewUrl}
                        alt="Preview"
                        className="w-full h-auto rounded-lg border"
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        className="absolute top-2 right-2"
                        onClick={clearFile}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                  <input
                    ref={fileInputRef}
                    id="fileUpload"
                    type="file"
                    accept="image/jpeg,image/png,image/gif,image/webp"
                    className="hidden"
                    onChange={handleFileChange}
                  />
                </div>
              )}

              {/* URL Girişi */}
              {uploadMode === 'url' && (
                <div className="space-y-2">
                  <Label htmlFor="imageUrl">Fotoğraf URL</Label>
                  <div className="flex gap-2">
                    <Input
                      id="imageUrl"
                      type="url"
                      placeholder="https://example.com/photo.jpg"
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={() => setPreviewUrl(imageUrl)}
                    >
                      <ImageIcon className="h-4 w-4" />
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">Not: URL herkese açık ve doğrudan resim linki olmalıdır</p>
                </div>
              )}

              {uploadMode === 'url' && previewUrl && !result && (
                <div className="space-y-2">
                  <Label>Önizleme</Label>
                  <div className="border rounded-lg overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={previewUrl}
                      alt="Preview"
                      className="w-full h-auto"
                      onError={() => setError('Fotoğraf yüklenemedi. URL\'nin doğrudan resim linki olduğundan emin olun.')}
                    />
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="description">Açıklama (Opsiyonel)</Label>
                <Textarea
                  id="description"
                  placeholder="Fotoğrafın çekildiği yer, konu, özel durumlar..."
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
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
                    <Upload className="h-4 w-4 mr-2 animate-spin" />
                    Analiz ediliyor...
                  </>
                ) : (
                  <>
                    <Camera className="h-4 w-4 mr-2" />
                    Fotoğrafı Analiz Et (2 Kredi)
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
              {/* Fotoğraf Önizleme */}
              {previewUrl && (
                <Card>
                  <CardContent className="pt-4">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={previewUrl}
                      alt="Analyzed photo"
                      className="w-full h-auto rounded-lg"
                    />
                  </CardContent>
                </Card>
              )}

              {/* Genel Puan */}
              <Card className="border-2 border-purple-200 dark:border-purple-800">
                <CardHeader>
                  <CardTitle>Genel Değerlendirme</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <div className={`text-4xl font-bold ${getScoreColor(result.analysis.overallScore || 0)}`}>
                      {result.analysis.overallScore || 0}/100
                    </div>
                    <p className="text-sm text-muted-foreground mt-2">
                      Kalan Kredi: <strong>{result.creditsRemaining}</strong>
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Kriterler */}
              {result.analysis.criteria && (
                <Card>
                  <CardHeader>
                    <CardTitle>Analiz Kriterleri</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {Object.entries(result.analysis.criteria).map(([key, criterion]) => (
                      <div key={key} className="border-b pb-3 last:border-0">
                        <div className="flex justify-between items-center mb-1">
                          <h4 className="font-semibold text-sm">{criterion.name || key}</h4>
                          <span className={`font-bold ${getScoreColor(criterion.score || 0)}`}>
                            {criterion.score || 0}/100
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground">{criterion.comment}</p>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}

              {/* Güçlü Yönler */}
              {result.analysis.strengths && result.analysis.strengths.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-green-600 dark:text-green-400">
                      <CheckCircle className="h-5 w-5" />
                      Güçlü Yönler
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 text-sm">
                      {result.analysis.strengths.map((strength: string, i: number) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-green-600 dark:text-green-400">✓</span>
                          <span>{strength}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}

              {/* Gelişim Alanları */}
              {result.analysis.improvements && result.analysis.improvements.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
                      <AlertTriangle className="h-5 w-5" />
                      Gelişim Alanları
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 text-sm">
                      {result.analysis.improvements.map((improvement: string, i: number) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-amber-600 dark:text-amber-400">→</span>
                          <span>{improvement}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}

              {/* Etik Uyarılar */}
              {result.analysis.ethicalWarnings && result.analysis.ethicalWarnings.length > 0 && (
                <Card className="border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/40">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-red-700 dark:text-red-300">
                      <AlertTriangle className="h-5 w-5" />
                      Etik Uyarılar
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 text-sm text-red-700 dark:text-red-300">
                      {result.analysis.ethicalWarnings.map((warning: string, i: number) => (
                        <li key={i} className="flex items-start gap-2">
                          <span>⚠</span>
                          <span>{warning}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}

              <Button
                onClick={() => {
                  setResult(null)
                  setImageUrl('')
                  setDescription('')
                  setPreviewUrl('')
                  setBase64Image('')
                  setUploadMode('file')
                  if (fileInputRef.current) {
                    fileInputRef.current.value = ''
                  }
                }}
                variant="outline"
                className="w-full"
              >
                Yeni Fotoğraf Analiz Et
              </Button>
            </>
          )}

          {!result && (
            <Card className="border-dashed border-2">
              <CardContent className="pt-6">
                <div className="text-center text-muted-foreground py-8">
                  <Camera className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>Fotoğraf URL&apos;si girin ve analiz edin</p>
                  <p className="text-sm mt-2">Kompozisyon, ışık ve etik değerlendirmesi</p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
