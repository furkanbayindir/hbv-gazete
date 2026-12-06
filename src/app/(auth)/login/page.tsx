'use client'

import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { toast } from 'sonner'

export default function LoginPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    try {
      const result = await signIn('credentials', {
        email: formData.email,
        password: formData.password,
        redirect: false,
      })

      if (result?.error) {
        // Hata mesajını analiz et
        const errorMessage = result.error
        if (errorMessage.includes('bağlantı') || errorMessage.includes('timeout') || errorMessage.includes('MongoDB')) {
          setError('Veritabanı bağlantısı kurulamadı. Lütfen internet bağlantınızı kontrol edin veya daha sonra tekrar deneyin.')
          toast.error('Veritabanı bağlantı hatası!')
        } else if (errorMessage.includes('bulunamadı')) {
          setError('Bu email ile kayıtlı kullanıcı bulunamadı.')
          toast.error('Kullanıcı bulunamadı!')
        } else if (errorMessage.includes('şifre')) {
          setError('Şifre hatalı. Lütfen tekrar deneyin.')
          toast.error('Şifre hatalı!')
        } else {
        setError('Email veya şifre hatalı')
          toast.error('Giriş başarısız!')
        }
      } else {
        toast.success('Giriş başarılı! Hoş geldiniz 🎉')
        router.push('/dashboard')
        router.refresh()
      }
    } catch {
      setError('Giriş sırasında bir hata oluştu. Lütfen tekrar deneyin.')
      toast.error('Bir hata oluştu.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 dark:from-blue-950/40 to-indigo-100 dark:to-indigo-950/40 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <div className="flex justify-center mb-4">
            <Image 
              src="/hbv_amblem.png" 
              alt="HBV Logo" 
              width={80} 
              height={80}
              className="rounded-lg"
            />
          </div>
          <CardTitle className="text-2xl font-bold text-center">
            Giriş Yap
          </CardTitle>
          <CardDescription className="text-center">
            HBV Gazetecilik Platformu
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">E-posta</Label>
              <Input
                id="email"
                type="email"
                placeholder="ahmet@hbv.edu.tr"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Şifre</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
              />
            </div>

            {error && (
              <div className="bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 p-3 rounded-md text-sm">
                {error}
              </div>
            )}

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? 'Giriş yapılıyor...' : 'Giriş Yap'}
            </Button>

            <div className="text-center text-sm text-muted-foreground">
              Hesabınız yok mu?{' '}
              <Link href="/register" className="text-blue-600 dark:text-blue-400 hover:underline">
                Kayıt Olun
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
