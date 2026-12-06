import {
  FileText,
  CheckCircle,
  MessageSquare,
  Scale,
  Camera,
  BarChart3,
  Clapperboard,
  LayoutTemplate,
  LineChart,
  AudioLines,
  type LucideIcon,
} from 'lucide-react'

export type ToolColor =
  | 'blue'
  | 'purple'
  | 'indigo'
  | 'green'
  | 'red'
  | 'amber'
  | 'rose'
  | 'teal'
  | 'cyan'
  | 'orange'

export interface ToolDefinition {
  id: string
  name: string
  description: string
  icon: LucideIcon
  color: ToolColor
  credits: number
  isNew?: boolean
}

/** Tek kaynak: araç listesi, kredi maliyetleri ve renkleri. */
export const TOOLS: ToolDefinition[] = [
  { id: 'news-editor', name: 'Haber Editörü', description: '8 kritere göre profesyonel haber analizi', icon: FileText, color: 'blue', credits: 3 },
  { id: 'interview-prep', name: 'Röportaj Asistanı', description: 'Soru önerisi ve arka plan araştırması', icon: MessageSquare, color: 'purple', credits: 2 },
  { id: 'photo-critique', name: 'Fotoğraf Eleştirisi', description: 'Görsel kompozisyon ve etik analizi', icon: Camera, color: 'indigo', credits: 2 },
  { id: 'fact-checker', name: 'Doğruluk Kontrolü', description: 'İddia doğrulama ve kaynak önerileri', icon: CheckCircle, color: 'green', credits: 1 },
  { id: 'legal-scanner', name: 'Hukuki Risk Tarayıcı', description: 'Basın hukuku kontrolü ve uyarılar', icon: Scale, color: 'red', credits: 2 },
  { id: 'data-analysis', name: 'Veri Analizi', description: 'Araştırmacı gazetecilik için veri analizi', icon: BarChart3, color: 'amber', credits: 2 },
  { id: 'video-script', name: 'Video Haber Senaryosu', description: 'Haberden sahne sahne video senaryosu ve çekim listesi', icon: Clapperboard, color: 'rose', credits: 2, isNew: true },
  { id: 'infographic', name: 'İnfografik', description: 'Metin veya veriden indirilebilir infografik', icon: LayoutTemplate, color: 'teal', credits: 2, isNew: true },
  { id: 'chart', name: 'Grafik Oluşturucu', description: 'Tablo verisinden haber grafiği (PNG)', icon: LineChart, color: 'cyan', credits: 1, isNew: true },
  { id: 'transcript', name: 'Transkript', description: 'Ses/video kaydını metne dök, özet ve alıntı çıkar', icon: AudioLines, color: 'orange', credits: 3, isNew: true },
]

export function toolCost(id: string): number {
  const tool = TOOLS.find((t) => t.id === id)
  if (!tool) throw new Error(`Bilinmeyen araç: ${id}`)
  return tool.credits
}

/** Tailwind sınıfları sabit yazılmalı (dinamik `bg-${color}-100` üretilmez). */
export const TOOL_COLOR_CLASSES: Record<ToolColor, { soft: string; icon: string; solid: string }> = {
  blue: { soft: 'bg-blue-100 dark:bg-blue-900/40', icon: 'text-blue-600 dark:text-blue-400', solid: 'bg-blue-500' },
  purple: { soft: 'bg-purple-100 dark:bg-purple-900/40', icon: 'text-purple-600 dark:text-purple-400', solid: 'bg-purple-500' },
  indigo: { soft: 'bg-indigo-100 dark:bg-indigo-900/40', icon: 'text-indigo-600 dark:text-indigo-400', solid: 'bg-indigo-500' },
  green: { soft: 'bg-green-100 dark:bg-green-900/40', icon: 'text-green-600 dark:text-green-400', solid: 'bg-green-500' },
  red: { soft: 'bg-red-100 dark:bg-red-900/40', icon: 'text-red-600 dark:text-red-400', solid: 'bg-red-500' },
  amber: { soft: 'bg-amber-100 dark:bg-amber-900/40', icon: 'text-amber-600 dark:text-amber-400', solid: 'bg-amber-500' },
  rose: { soft: 'bg-rose-100 dark:bg-rose-900/40', icon: 'text-rose-600 dark:text-rose-400', solid: 'bg-rose-500' },
  teal: { soft: 'bg-teal-100 dark:bg-teal-900/40', icon: 'text-teal-600 dark:text-teal-400', solid: 'bg-teal-500' },
  cyan: { soft: 'bg-cyan-100 dark:bg-cyan-900/40', icon: 'text-cyan-600 dark:text-cyan-400', solid: 'bg-cyan-500' },
  orange: { soft: 'bg-orange-100 dark:bg-orange-900/40', icon: 'text-orange-600 dark:text-orange-400', solid: 'bg-orange-500' },
}
