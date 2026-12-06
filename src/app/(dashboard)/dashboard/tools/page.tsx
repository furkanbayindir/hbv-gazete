import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { FileText, ArrowRight } from 'lucide-react'
import { TOOLS, TOOL_COLOR_CLASSES } from '@/lib/tools'

export default function ToolsPage() {
  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold mb-2">AI Araçlar</h1>
        <p className="text-muted-foreground">
          Gazetecilik becerilerinizi geliştirmek için AI destekli araçlar
        </p>
      </div>

      {/* Tools Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {TOOLS.map((tool) => {
          const Icon = tool.icon
          const colors = TOOL_COLOR_CLASSES[tool.color]

          return (
            <Link key={tool.id} href={`/dashboard/tools/${tool.id}`}>
              <Card className="h-full transition-shadow hover:shadow-lg cursor-pointer group">
                <CardHeader>
                  <div className="flex items-center justify-between mb-3">
                    <div className={`${colors.soft} p-3 rounded-lg`}>
                      <Icon className={`h-6 w-6 ${colors.icon}`} />
                    </div>
                    <div className="flex items-center gap-2">
                      {tool.isNew && (
                        <span className="rounded-full bg-emerald-100 dark:bg-emerald-900/40 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">
                          Yeni
                        </span>
                      )}
                      <div className="flex items-center gap-1 text-amber-600 dark:text-amber-400">
                        <span className="text-sm font-semibold">{tool.credits}</span>
                        <span className="text-xs">kredi</span>
                      </div>
                    </div>
                  </div>
                  <CardTitle className="text-lg group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {tool.name}
                  </CardTitle>
                  <CardDescription>{tool.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center text-blue-600 dark:text-blue-400 text-sm font-medium group-hover:translate-x-1 transition-transform">
                    Kullan
                    <ArrowRight className="h-4 w-4 ml-1" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          )
        })}
      </div>

      {/* Info Card */}
      <Card className="bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800">
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <div className="bg-blue-100 dark:bg-blue-900/40 p-2 rounded-lg">
              <FileText className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-1">Kredi Sistemi</h3>
              <p className="text-sm text-blue-800 dark:text-blue-200">
                Her araç farklı miktarda kredi tüketir. Kalan kredinizi üst menüde ve profil
                sayfanızda görebilirsiniz.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
