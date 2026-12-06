'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { GraduationCap } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { SEMESTER_OPTIONS } from '@/lib/semester'

/** Yeni akademik yılda sınıfını güncellememiş öğrenciye panelin üstünde gösterilir. */
export function SemesterReminder({ current }: { current: number }) {
  const router = useRouter()
  const [value, setValue] = useState(String(current))
  const [isSaving, setIsSaving] = useState(false)

  const save = async () => {
    setIsSaving(true)
    try {
      const res = await fetch('/api/profile/update', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ semester: Number(value) }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Kaydedilemedi')
      toast.success('Sınıfınız güncellendi')
      router.refresh()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Kaydedilemedi')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="mb-6 flex flex-col gap-3 rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/40 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <GraduationCap className="mt-0.5 h-5 w-5 flex-shrink-0 text-blue-600 dark:text-blue-400" />
        <div>
          <p className="font-medium text-blue-900 dark:text-blue-100">Yeni akademik yıl: sınıfınızı güncelleyin</p>
          <p className="text-sm text-blue-800 dark:text-blue-200">
            Araçlar geri bildirimlerini sınıfınıza göre ayarlıyor. Doğru değilse şimdi seçin.
          </p>
        </div>
      </div>
      <div className="flex gap-2">
        <select
          aria-label="Sınıf"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="h-9 rounded-md border border-input bg-card px-3 text-sm"
        >
          {SEMESTER_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <Button size="sm" className="h-9" onClick={save} disabled={isSaving}>
          {isSaving ? 'Kaydediliyor...' : 'Kaydet'}
        </Button>
      </div>
    </div>
  )
}
