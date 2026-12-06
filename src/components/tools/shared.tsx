'use client'

import { useState } from 'react'
import { toPng } from 'html-to-image'
import { Check, Copy, Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { TOOLS, TOOL_COLOR_CLASSES } from '@/lib/tools'

/** Araç sayfası başlığı: ikon, ad, açıklama ve kredi maliyeti tek kaynaktan gelir. */
export function ToolHeader({ toolId, note }: { toolId: string; note?: string }) {
  const tool = TOOLS.find((t) => t.id === toolId)!
  const Icon = tool.icon
  const colors = TOOL_COLOR_CLASSES[tool.color]
  return (
    <div>
      <div className="flex items-center gap-3 mb-2">
        <div className={`${colors.soft} p-3 rounded-lg`}>
          <Icon className={`h-6 w-6 ${colors.icon}`} />
        </div>
        <div>
          <h1 className="text-3xl font-bold">{tool.name}</h1>
          <p className="text-muted-foreground">{tool.description}</p>
        </div>
      </div>
      <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-lg p-3 mt-4">
        <p className="text-sm text-amber-800 dark:text-amber-200">
          <strong>Maliyet:</strong> {tool.credits} kredi{note ? ` • ${note}` : ''}
        </p>
      </div>
    </div>
  )
}

export function ErrorBox({ message }: { message: string }) {
  return (
    <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 p-3 rounded-md text-sm">
      {message}
    </div>
  )
}

/** Üst menüdeki kredi göstergesini yeniler. */
export function notifyCreditsChanged() {
  window.dispatchEvent(new Event('credits:changed'))
}

/** JSON API çağrısı; hata mesajını Türkçe olarak fırlatır. */
export async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || 'İşlem başarısız oldu')
  return data as T
}

export function slugify(text: string) {
  return (
    text
      .toLocaleLowerCase('tr')
      .replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ı/g, 'i')
      .replace(/ö/g, 'o').replace(/ş/g, 's').replace(/ü/g, 'u')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 60) || 'dosya'
  )
}

/** Verilen DOM düğümünü 2x çözünürlükte PNG olarak indirir. */
export async function downloadNodeAsPng(node: HTMLElement, fileName: string) {
  const bg = getComputedStyle(node).backgroundColor
  const dataUrl = await toPng(node, { pixelRatio: 2, cacheBust: true, backgroundColor: bg })
  const a = document.createElement('a')
  a.href = dataUrl
  a.download = `${slugify(fileName)}.png`
  a.click()
}

export function downloadText(text: string, fileName: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = `${slugify(fileName)}.txt`
  a.click()
  URL.revokeObjectURL(url)
}

export function CopyButton({ text, label = 'Kopyala' }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={async () => {
        await navigator.clipboard.writeText(text)
        setCopied(true)
        setTimeout(() => setCopied(false), 1500)
      }}
    >
      {copied ? <Check className="h-4 w-4 mr-1" /> : <Copy className="h-4 w-4 mr-1" />}
      {copied ? 'Kopyalandı' : label}
    </Button>
  )
}

export function DownloadPngButton({
  getNode,
  fileName,
}: {
  getNode: () => HTMLElement | null
  fileName: string
}) {
  const [busy, setBusy] = useState(false)
  return (
    <Button
      type="button"
      size="sm"
      disabled={busy}
      onClick={async () => {
        const node = getNode()
        if (!node) return
        setBusy(true)
        try {
          await downloadNodeAsPng(node, fileName)
        } finally {
          setBusy(false)
        }
      }}
    >
      <Download className="h-4 w-4 mr-1" />
      {busy ? 'Hazırlanıyor...' : 'PNG indir'}
    </Button>
  )
}
