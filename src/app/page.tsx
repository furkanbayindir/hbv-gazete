'use client'

import Link from 'next/link'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Sparkles, TrendingUp, Award, Sun, Moon } from 'lucide-react'
import { useTheme } from '@/components/providers/ThemeProvider'

export default function Home() {
  const { resolvedTheme, setTheme } = useTheme()

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Theme Toggle - Fixed Top Right */}
      <div className="fixed top-4 right-4 z-50">
        <Button
          variant="outline"
          size="icon"
          onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
          className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm border-2 border-gray-200 dark:border-gray-700 shadow-lg hover:shadow-xl transition-all"
          title={resolvedTheme === 'dark' ? 'Açık Tema' : 'Koyu Tema'}
        >
          {resolvedTheme === 'dark' ? (
            <Sun className="h-5 w-5 text-amber-500" />
          ) : (
            <Moon className="h-5 w-5 text-blue-600 dark:text-blue-400" />
          )}
        </Button>
      </div>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center">
          <div className="flex justify-center mb-6">
            <Image 
              src="/hbv_amblem.png" 
              alt="HBV Logo" 
              width={100} 
              height={100}
              className="rounded-xl shadow-lg"
            />
          </div>

          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 dark:text-white mb-6 drop-shadow-sm">
            HBV Gazetecilik
            <span className="block text-blue-600 dark:text-blue-400 mt-2 drop-shadow-sm">Dijital Dönüşüm Platformu</span>
          </h1>

          <p className="text-xl text-gray-700 dark:text-gray-300 font-medium max-w-3xl mx-auto mb-8 leading-relaxed">
            AI destekli gazetecilik eğitimi ile mesleki becerilerinizi geliştirin.
            Kişiselleştirilmiş öğrenme deneyimi, gerçek zamanlı geri bildirim ve
            profesyonel portfolio oluşturma imkanı.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register">
              <Button size="lg" className="text-lg px-8 bg-blue-600 hover:bg-white dark:hover:bg-gray-800 text-white hover:text-blue-600 dark:hover:text-blue-400 border-2 border-blue-600 dark:border-blue-400 shadow-lg hover:shadow-xl transition-all font-semibold">
                Hemen Başla
              </Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline" className="text-lg px-8 border-2 border-blue-600 dark:border-blue-400 text-blue-600 dark:text-blue-400 hover:bg-blue-600 dark:hover:bg-blue-500 hover:text-white dark:hover:text-white font-semibold shadow-md hover:shadow-lg transition-all bg-white dark:bg-gray-800">
                Giriş Yap
              </Button>
            </Link>
          </div>
        </div>

        {/* Features */}
        <div className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-lg hover:shadow-xl transition-shadow border border-gray-100 dark:border-gray-700">
            <div className="bg-blue-100 dark:bg-blue-900/30 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
              <Sparkles className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>
            <h3 className="text-xl font-bold mb-3 text-gray-900 dark:text-white">AI Destekli Araçlar</h3>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
              Haber editörü, doğruluk kontrolü, röportaj asistanı ve daha fazlası ile
              yapay zeka destekli öğrenme deneyimi
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-lg hover:shadow-xl transition-shadow border border-gray-100 dark:border-gray-700">
            <div className="bg-purple-100 dark:bg-purple-900/30 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
              <TrendingUp className="h-6 w-6 text-purple-600 dark:text-purple-400" />
            </div>
            <h3 className="text-xl font-bold mb-3 text-gray-900 dark:text-white">Kişiselleştirilmiş Öğrenme</h3>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
              İlgi alanlarınıza ve öğrenme stilinize göre özel olarak hazırlanmış
              içerik ve öneriler
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-lg hover:shadow-xl transition-shadow border border-gray-100 dark:border-gray-700">
            <div className="bg-gradient-to-br from-indigo-500 to-purple-600 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
              <Award className="h-6 w-6 text-white" />
            </div>
            <h3 className="text-xl font-bold mb-3 text-gray-900 dark:text-white">
              HBV<span className="text-purple-600 dark:text-purple-400">folio</span>
            </h3>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
              Dijital portfolyonuzu oluşturun, çalışmalarınızı sergileyin ve
              kariyer hedeflerinize ulaşın
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="mt-20 bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-12 border border-gray-100 dark:border-gray-700">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-blue-600 dark:text-blue-400 mb-2">10</div>
              <div className="text-gray-700 dark:text-gray-300 font-medium">AI Araç</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-blue-600 dark:text-blue-400 mb-2">500</div>
              <div className="text-gray-700 dark:text-gray-300 font-medium">Başlangıç Kredisi</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-blue-600 dark:text-blue-400 mb-2">8</div>
              <div className="text-gray-700 dark:text-gray-300 font-medium">Analiz Kriteri</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-blue-600 dark:text-blue-400 mb-2">∞</div>
              <div className="text-gray-700 dark:text-gray-300 font-medium">Öğrenme Fırsatı</div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p>&copy; 2025 HBV Gazetecilik Platformu. Tüm hakları saklıdır.</p>
        </div>
      </footer>
    </div>
  )
}
