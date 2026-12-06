'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { signOut } from 'next-auth/react'
import { useTheme } from '@/components/providers/ThemeProvider'
import { Button } from '@/components/ui/button'
import {
  Newspaper,
  User,
  Briefcase,
  LogOut,
  Home,
  Coins,
  Sun,
  Moon,
  ShieldCheck,
} from 'lucide-react'
import { semesterLabel } from '@/lib/semester'

const navItems = [
  { href: '/dashboard', label: 'Ana Sayfa', icon: Home },
  { href: '/dashboard/tools', label: 'AI Araçlar', icon: Newspaper },
  { href: '/dashboard/portfolio', label: 'HBVfolio', icon: Briefcase },
  { href: '/dashboard/profile', label: 'Profil', icon: User },
]

export interface NavUser {
  name: string
  semester: number
  credits: number
  isAdmin: boolean
}

export default function DashboardNav({ user }: { user: NavUser }) {
  const pathname = usePathname()
  const items = user.isAdmin
    ? [...navItems, { href: '/dashboard/admin', label: 'Yönetim', icon: ShieldCheck }]
    : navItems
  const { theme, setTheme, resolvedTheme } = useTheme()
  const [currentCredits, setCurrentCredits] = useState(user.credits)

  // Kredi güncellemesini dinle - sayfa değiştiğinde veya focus olduğunda güncelle
  useEffect(() => {
    const fetchCredits = async () => {
      try {
        const res = await fetch('/api/profile/credits')
        if (res.ok) {
          const data = await res.json()
          if (data.credits !== undefined) {
            setCurrentCredits(data.credits)
          }
        }
      } catch {
        // Hata durumunda session'daki değeri kullan
      }
    }

    // İlk yüklemede ve sayfa değiştiğinde kredileri güncelle
    fetchCredits()

    // Pencere focus olduğunda kredileri güncelle
    const handleFocus = () => fetchCredits()
    window.addEventListener('focus', handleFocus)
    // Araç sayfaları kredi harcadığında 'credits:changed' olayı yayınlar
    window.addEventListener('credits:changed', handleFocus)

    return () => {
      window.removeEventListener('focus', handleFocus)
      window.removeEventListener('credits:changed', handleFocus)
    }
  }, [pathname])

  return (
    <nav className="bg-white dark:bg-gray-900 shadow-sm border-b dark:border-gray-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex">
            <Link href="/dashboard" className="flex items-center">
              <Image 
                src="/hbv_amblem.png" 
                alt="HBV Logo" 
                width={40} 
                height={40}
                className="rounded"
              />
              <span className="ml-2 text-xl font-bold text-gray-900 dark:text-white">
                HBV Gazetecilik
              </span>
            </Link>

            <div className="hidden sm:ml-8 sm:flex sm:space-x-4">
              {items.map((item) => {
                const Icon = item.icon
                const isActive = item.href === '/dashboard' ? pathname === item.href : pathname.startsWith(item.href)
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`inline-flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${isActive
                      ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                      }`}
                  >
                    <Icon className="h-4 w-4 mr-2" />
                    {item.label}
                  </Link>
                )
              })}
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {/* Tema Toggle */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
              className="text-gray-600 dark:text-gray-300"
            >
              {resolvedTheme === 'dark' ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </Button>

            {/* Kredi Göstergesi */}
            <div className="hidden sm:flex items-center px-3 py-1 bg-amber-50 dark:bg-amber-900/30 rounded-full">
              <Coins className="h-4 w-4 text-amber-600 dark:text-amber-400 mr-1" />
              <span className="text-sm font-medium text-amber-900 dark:text-amber-200">
                {currentCredits} Kredi
              </span>
            </div>

            {/* Kullanıcı Bilgisi */}
            <div className="hidden sm:block">
              <div className="text-sm font-medium text-gray-900 dark:text-gray-100">{user.name}</div>
              <div className="text-xs text-gray-500 dark:text-gray-400">{semesterLabel(user.semester)}</div>
            </div>

            {/* Çıkış */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => signOut({ callbackUrl: '/login' })}
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      <div className="sm:hidden border-t dark:border-gray-700">
        <div className="flex justify-around py-2">
          {items.map((item) => {
            const Icon = item.icon
            const isActive = item.href === '/dashboard' ? pathname === item.href : pathname.startsWith(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center px-2 py-2 text-xs ${isActive ? 'text-blue-600 dark:text-blue-400' : 'text-gray-600 dark:text-gray-400'
                  }`}
              >
                <Icon className="h-5 w-5" />
                <span className="mt-1">{item.label}</span>
              </Link>
            )
          })}
        </div>
      </div>
    </nav>
  )
}
