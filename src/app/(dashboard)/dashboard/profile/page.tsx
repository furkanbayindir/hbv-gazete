'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { User, Mail, BookOpen, Award, TrendingUp, Edit, Save, RefreshCw, AlertTriangle } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { SEMESTER_OPTIONS, semesterLabel } from '@/lib/semester'
import { PasswordChangeCard } from '@/components/dashboard/PasswordChangeCard'

export default function ProfilePage() {
  const { data: session } = useSession()
  const router = useRouter()
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [user, setUser] = useState<any>(null)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    bio: '',
    phone: '',
    semester: '1',
  })

  useEffect(() => {
    if (session) {
      fetchUserData()
    }
  }, [session])

  const fetchUserData = async () => {
    setIsLoading(true)
    setError('')
    try {
      const res = await fetch('/api/profile')
      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Profil yüklenemedi')
      }

      setUser(data)
      setFormData({
        name: data.name || '',
        email: data.email || '',
        bio: data.profile?.bio || '',
        phone: data.profile?.phone || '',
        semester: String(data.semester ?? 1),
      })
    } catch (err: any) {
      console.error('Profil yüklenemedi:', err)
      setError(err.message || 'Profil yüklenirken bir hata oluştu')
    } finally {
      setIsLoading(false)
    }
  }

  const handleSave = async () => {
    setIsSaving(true)
    try {
      const res = await fetch('/api/profile/update', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        toast.error(data.error || 'Profil güncellenemedi')
        return
      }
      await fetchUserData()
      setIsEditing(false)
      toast.success('Profil güncellendi')
      router.refresh() // üst menüdeki ad/sınıf bilgisini yenile
    } catch (err) {
      console.error('Kayıt başarısız:', err)
      toast.error('Profil güncellenemedi')
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <RefreshCw className="h-8 w-8 animate-spin text-blue-600 dark:text-blue-400" />
        <div className="text-muted-foreground">Profil yükleniyor...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <AlertTriangle className="h-12 w-12 text-red-500" />
        <div className="text-red-600 dark:text-red-400 font-medium">{error}</div>
        <Button onClick={fetchUserData} variant="outline">
          <RefreshCw className="h-4 w-4 mr-2" />
          Tekrar Dene
        </Button>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <AlertTriangle className="h-12 w-12 text-amber-500" />
        <div className="text-muted-foreground">Kullanıcı bilgisi bulunamadı</div>
        <Button onClick={fetchUserData} variant="outline">
          <RefreshCw className="h-4 w-4 mr-2" />
          Yenile
        </Button>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Profil</h1>
          <p className="text-muted-foreground">Kişisel bilgilerinizi ve ilerlemenizi görüntüleyin</p>
        </div>
        <Button
          onClick={() => isEditing ? handleSave() : setIsEditing(true)}
          disabled={isSaving}
        >
          {isSaving ? (
            'Kaydediliyor...'
          ) : isEditing ? (
            <>
              <Save className="h-4 w-4 mr-2" />
              Kaydet
            </>
          ) : (
            <>
              <Edit className="h-4 w-4 mr-2" />
              Düzenle
            </>
          )}
        </Button>
      </div>

      {/* Temel Bilgiler */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Temel Bilgiler
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Ad Soyad</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                disabled={!isEditing}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">E-posta</Label>
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  disabled={!isEditing}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Öğrenci Numarası</Label>
              <Input value={user.studentNumber} disabled />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Telefon</Label>
              <Input
                id="phone"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                disabled={!isEditing}
                placeholder="0555 123 45 67"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="semester">Sınıf</Label>
              <select
                id="semester"
                value={formData.semester}
                onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
                disabled={!isEditing}
                className="border-input dark:bg-input/30 h-9 w-full rounded-md border bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {SEMESTER_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="bio">Biyografi</Label>
            <Textarea
              id="bio"
              rows={4}
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              disabled={!isEditing}
              placeholder="Kendiniz hakkında birkaç cümle yazın..."
            />
          </div>
        </CardContent>
      </Card>

      {/* İstatistikler */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Sınıf</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              <span className="text-2xl font-bold">{semesterLabel(user.semester)}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Kalan Kredi</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Award className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
              <span className="text-2xl font-bold">{user.credits}</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              ~{Math.floor(user.credits / 10)} haber analizi
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Toplam Haber</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-green-600 dark:text-green-400" />
              <span className="text-2xl font-bold">{user._count?.articles || 0}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* İlgi Alanları */}
      {user.profile?.interests && JSON.parse(user.profile.interests).length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>İlgi Alanları</CardTitle>
            <CardDescription>Seçtiğiniz gazetecilik alanları</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {JSON.parse(user.profile.interests).map((interest: string, i: number) => (
                <span
                  key={i}
                  className="px-3 py-1 bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 rounded-full text-sm"
                >
                  {interest}
                </span>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Öğrenme Stili */}
      {user.profile?.learningStyle && (
        <Card>
          <CardHeader>
            <CardTitle>Öğrenme Stili</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Öğrenme Tipi</span>
                <span className="font-semibold">{user.profile.learningStyle}</span>
              </div>
              <div className="grid grid-cols-2 gap-4 mt-4">
                {user.profile.visualLearner && (
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full" />
                    <span className="text-sm">Görsel Öğrenme</span>
                  </div>
                )}
                {user.profile.auditoryLearner && (
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full" />
                    <span className="text-sm">İşitsel Öğrenme</span>
                  </div>
                )}
                {user.profile.practicalLearner && (
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-purple-500 rounded-full" />
                    <span className="text-sm">Pratik Öğrenme</span>
                  </div>
                )}
                {user.profile.theoreticalFocus && (
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-amber-500 rounded-full" />
                    <span className="text-sm">Teorik Odaklı</span>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <PasswordChangeCard />

      {/* Hesap Bilgileri */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="text-sm">Hesap Bilgileri</CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground space-y-1">
          <p>Hesap oluşturma: {new Date(user.createdAt).toLocaleDateString('tr-TR')}</p>
          <p>Son güncelleme: {new Date(user.updatedAt).toLocaleDateString('tr-TR')}</p>
          <p>Kullanıcı ID: {user.id}</p>
        </CardContent>
      </Card>

      {isEditing && (
        <div className="flex gap-2 justify-end">
          <Button
            variant="outline"
            onClick={() => {
              setIsEditing(false)
              setFormData({
                name: user.name || '',
                email: user.email || '',
                bio: user.profile?.bio || '',
                phone: user.profile?.phone || '',
                semester: String(user.semester ?? 1),
              })
            }}
          >
            İptal
          </Button>
          <Button onClick={handleSave} disabled={isSaving}>
            {isSaving ? 'Kaydediliyor...' : 'Değişiklikleri Kaydet'}
          </Button>
        </div>
      )}
    </div>
  )
}
