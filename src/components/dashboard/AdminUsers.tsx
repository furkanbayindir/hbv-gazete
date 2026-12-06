'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { KeyRound, Pencil, RefreshCw, Search, X } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { SEMESTER_OPTIONS, semesterLabel, needsSemesterUpdate } from '@/lib/semester'

interface AdminUser {
  id: string
  name: string
  email: string
  studentNumber: string
  semester: number
  semesterUpdatedAt: string | null
  credits: number
  role: string
  createdAt: string
  toolUses: number
}

type Draft = Pick<AdminUser, 'name' | 'email' | 'studentNumber' | 'semester' | 'credits'>

const cellInput = 'h-8 text-sm'

export function AdminUsers() {
  const [users, setUsers] = useState<AdminUser[]>([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [draft, setDraft] = useState<Draft | null>(null)
  const [saving, setSaving] = useState(false)
  const [tempPassword, setTempPassword] = useState<{ name: string; email: string; password: string } | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/users')
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Liste yüklenemedi')
      setUsers(data.users)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Liste yüklenemedi')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('tr')
    if (!q) return users
    return users.filter((u) =>
      [u.name, u.email, u.studentNumber].some((v) => v.toLocaleLowerCase('tr').includes(q))
    )
  }, [users, query])

  const startEdit = (u: AdminUser) => {
    setEditingId(u.id)
    setDraft({ name: u.name, email: u.email, studentNumber: u.studentNumber, semester: u.semester, credits: u.credits })
  }

  const save = async (u: AdminUser) => {
    if (!draft) return
    // Sadece değişen alanları gönder (sınıf gönderilirse güncelleme tarihi yenilenir).
    const changes = Object.fromEntries(
      (Object.keys(draft) as Array<keyof Draft>).filter((k) => draft[k] !== u[k]).map((k) => [k, draft[k]])
    )
    if (Object.keys(changes).length === 0) {
      setEditingId(null)
      return
    }
    setSaving(true)
    try {
      const res = await fetch(`/api/admin/users/${u.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(changes),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Kaydedilemedi')
      toast.success(`${draft.name} güncellendi`)
      setEditingId(null)
      await load()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Kaydedilemedi')
    } finally {
      setSaving(false)
    }
  }

  const resetPassword = async (u: AdminUser) => {
    if (!confirm(`${u.name} için yeni geçici şifre oluşturulsun mu? Eski şifresi artık çalışmayacak.`)) return
    try {
      const res = await fetch(`/api/admin/users/${u.id}/reset-password`, { method: 'POST' })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Şifre sıfırlanamadı')
      setTempPassword({ name: u.name, email: u.email, password: data.temporaryPassword })
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Şifre sıfırlanamadı')
    }
  }

  return (
    <div className="space-y-4">
      {tempPassword && (
        <Card className="border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 py-4">
          <CardContent className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm text-amber-900 dark:text-amber-100">
              <p>
                <strong>{tempPassword.name}</strong> ({tempPassword.email}) için geçici şifre:
              </p>
              <p className="mt-1 font-mono text-lg tracking-wider select-all">{tempPassword.password}</p>
              <p className="mt-1 text-xs text-amber-800 dark:text-amber-200">
                Bu şifre bir daha gösterilmeyecek. Öğrenciye iletin ve girişten sonra profilinden değiştirmesini isteyin.
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={() => setTempPassword(null)}>
              <X className="h-4 w-4 mr-1" /> Kapat
            </Button>
          </CardContent>
        </Card>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Ad, e-posta veya öğrenci no ara"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <span>{users.length} kullanıcı</span>
          <Button variant="outline" size="sm" onClick={load} disabled={loading}>
            <RefreshCw className={`h-4 w-4 mr-1 ${loading ? 'animate-spin' : ''}`} /> Yenile
          </Button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted text-left">
            <tr>
              <th className="px-3 py-2 font-medium">Ad / E-posta</th>
              <th className="px-3 py-2 font-medium">Öğrenci no</th>
              <th className="px-3 py-2 font-medium">Sınıf</th>
              <th className="px-3 py-2 font-medium text-right">Kredi</th>
              <th className="px-3 py-2 font-medium text-right">Araç kullanımı</th>
              <th className="px-3 py-2 font-medium">Kayıt</th>
              <th className="px-3 py-2" />
            </tr>
          </thead>
          <tbody>
            {loading && users.length === 0 && (
              <tr>
                <td colSpan={7} className="px-3 py-8 text-center text-muted-foreground">
                  Yükleniyor...
                </td>
              </tr>
            )}
            {filtered.map((u) => {
              const editing = editingId === u.id && draft
              const stale = needsSemesterUpdate(u.semester, u.semesterUpdatedAt ? new Date(u.semesterUpdatedAt) : null)
              return (
                <tr key={u.id} className="border-t align-top">
                  <td className="px-3 py-2">
                    {editing ? (
                      <div className="space-y-1">
                        <Input className={cellInput} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
                        <Input className={cellInput} value={draft.email} onChange={(e) => setDraft({ ...draft, email: e.target.value })} />
                      </div>
                    ) : (
                      <>
                        <div className="font-medium">
                          {u.name}
                          {u.role === 'admin' && (
                            <span className="ml-2 rounded bg-blue-100 dark:bg-blue-900/40 px-1.5 py-0.5 text-[10px] font-semibold text-blue-700 dark:text-blue-300">
                              YÖNETİCİ
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-muted-foreground">{u.email}</div>
                      </>
                    )}
                  </td>
                  <td className="px-3 py-2 tabular-nums">
                    {editing ? (
                      <Input className={cellInput} value={draft.studentNumber} onChange={(e) => setDraft({ ...draft, studentNumber: e.target.value })} />
                    ) : (
                      u.studentNumber
                    )}
                  </td>
                  <td className="px-3 py-2">
                    {editing ? (
                      <select
                        className="h-8 rounded-md border border-input bg-card px-2 text-sm"
                        value={draft.semester}
                        onChange={(e) => setDraft({ ...draft, semester: Number(e.target.value) })}
                      >
                        {SEMESTER_OPTIONS.map((o) => (
                          <option key={o.value} value={o.value}>
                            {o.label}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <>
                        {semesterLabel(u.semester)}
                        {stale && <div className="text-xs text-amber-600 dark:text-amber-400">Bu yıl güncellenmedi</div>}
                      </>
                    )}
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums">
                    {editing ? (
                      <Input
                        className={`${cellInput} w-24 ml-auto text-right`}
                        type="number"
                        min={0}
                        value={draft.credits}
                        onChange={(e) => setDraft({ ...draft, credits: Number(e.target.value) })}
                      />
                    ) : (
                      u.credits
                    )}
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums">{u.toolUses}</td>
                  <td className="px-3 py-2 text-xs text-muted-foreground whitespace-nowrap">
                    {new Date(u.createdAt).toLocaleDateString('tr-TR')}
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex justify-end gap-1">
                      {editing ? (
                        <>
                          <Button size="sm" onClick={() => save(u)} disabled={saving}>
                            {saving ? '...' : 'Kaydet'}
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => setEditingId(null)}>
                            İptal
                          </Button>
                        </>
                      ) : (
                        <>
                          <Button size="sm" variant="outline" onClick={() => startEdit(u)} title="Düzenle">
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => resetPassword(u)} title="Geçici şifre oluştur">
                            <KeyRound className="h-4 w-4" />
                          </Button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
