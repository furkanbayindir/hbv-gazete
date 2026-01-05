'use client'

import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  FileText,
  CheckCircle,
  MessageSquare,
  Scale,
  Camera,
  BarChart3,
  ArrowRight
} from 'lucide-react'

const tools = [
  {
    id: 'news-editor',
    name: 'Haber Editörü',
    description: '8 kritere göre profesyonel haber analizi',
    icon: FileText,
    color: 'blue',
    credits: 3,
    path: '/dashboard/tools/news-editor',
    available: true
  },
  {
    id: 'interview-prep',
    name: 'Röportaj Asistanı',
    description: 'Soru önerisi ve arka plan araştırması',
    icon: MessageSquare,
    color: 'purple',
    credits: 2,
    path: '/dashboard/tools/interview-prep',
    available: true
  },
  {
    id: 'photo-critique',
    name: 'Fotoğraf Eleştirisi',
    description: 'Görsel kompozisyon ve etik analizi',
    icon: Camera,
    color: 'indigo',
    credits: 2,
    path: '/dashboard/tools/photo-critique',
    available: true
  },
  {
    id: 'fact-checker',
    name: 'Doğruluk Kontrolü',
    description: 'İddia doğrulama ve kaynak önerileri',
    icon: CheckCircle,
    color: 'green',
    credits: 1,
    path: '/dashboard/tools/fact-checker',
    available: true
  },
  {
    id: 'legal-scanner',
    name: 'Hukuki Risk Tarayıcı',
    description: 'Basın hukuku kontrolü ve uyarılar',
    icon: Scale,
    color: 'red',
    credits: 2,
    path: '/dashboard/tools/legal-scanner',
    available: true
  },
  {
    id: 'data-analysis',
    name: 'Veri Analizi',
    description: 'Araştırmacı gazetecilik için veri görselleştirme',
    icon: BarChart3,
    color: 'amber',
    credits: 2,
    path: '/dashboard/tools/data-analysis',
    available: true
  }
]

export default function ToolsPage() {
  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold mb-2">AI Araçlar</h1>
        <p className="text-gray-600">
          Gazetecilik becerilerinizi geliştirmek için AI destekli araçlar
        </p>
      </div>

      {/* Tools Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tools.map((tool) => {
          const Icon = tool.icon
          const isDisabled = !tool.available

          const cardContent = (
            <Card className={`h-full transition-shadow ${isDisabled ? 'opacity-60 cursor-not-allowed' : 'hover:shadow-lg cursor-pointer group'}`}>
              <CardHeader>
                <div className="flex items-center justify-between mb-3">
                  <div className={`bg-${tool.color}-100 p-3 rounded-lg`}>
                    <Icon className={`h-6 w-6 text-${tool.color}-600`} />
                  </div>
                  <div className="flex items-center gap-1 text-amber-600">
                    <span className="text-sm font-semibold">{tool.credits}</span>
                    <span className="text-xs">kredi</span>
                  </div>
                </div>
                <CardTitle className={`text-lg ${!isDisabled && 'group-hover:text-blue-600'} transition-colors`}>
                  {tool.name}
                </CardTitle>
                <CardDescription>{tool.description}</CardDescription>
              </CardHeader>
              <CardContent>
                {!isDisabled ? (
                  <div className="flex items-center text-blue-600 text-sm font-medium group-hover:translate-x-1 transition-transform">
                    Kullan
                    <ArrowRight className="h-4 w-4 ml-1" />
                  </div>
                ) : (
                  <div className="flex items-center text-gray-400 text-sm font-medium">
                    Geliştiriliyor
                  </div>
                )}
              </CardContent>
            </Card>
          )

          return isDisabled ? (
            <div key={tool.id}>{cardContent}</div>
          ) : (
            <Link key={tool.id} href={tool.path}>{cardContent}</Link>
          )
        })}
      </div>

      {/* Info Card */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <div className="bg-blue-100 p-2 rounded-lg">
              <FileText className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <h3 className="font-semibold text-blue-900 mb-1">Kredi Sistemi</h3>
              <p className="text-sm text-blue-800">
                Her araç farklı miktarda kredi tüketir. Başarılı çalışmalar ve aktif kullanım ile
                ek kredi kazanabilirsiniz. Kredi yönetimi için profil sayfanızı ziyaret edin.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
