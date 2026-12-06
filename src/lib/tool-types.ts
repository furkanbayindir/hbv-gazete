// Yeni araçların API ile sayfa arasında paylaşılan tipleri.

export interface VideoScript {
  title: string
  logline: string
  totalDurationSeconds: number
  scenes: Array<{
    number: number
    durationSeconds: number
    shotType: string
    visual: string
    voiceover: string
    onScreenText?: string
    sound?: string
  }>
  shotList: string[]
  bRoll: string[]
  interviewSuggestions: string[]
  ethicsNotes: string[]
}

export const CHART_TYPES = ['bar', 'line', 'area', 'pie'] as const
export type ChartType = (typeof CHART_TYPES)[number]

export interface ChartSpec {
  title: string
  subtitle?: string
  chartType: ChartType
  xKey: string
  series: Array<{ key: string; label: string }>
  data: Array<Record<string, string | number>>
  unit?: string
  source?: string
  insight?: string
  alternatives?: ChartType[]
}

export const INFOGRAPHIC_ICONS = [
  'users', 'money', 'chart-up', 'chart-down', 'calendar', 'map', 'building',
  'school', 'health', 'alert', 'home', 'car', 'leaf', 'percent', 'clock', 'news',
] as const
export type InfographicIcon = (typeof INFOGRAPHIC_ICONS)[number]

export interface InfographicSpec {
  title: string
  subtitle: string
  stats: Array<{ value: string; label: string; icon: InfographicIcon }>
  points: string[]
  timeline?: Array<{ date: string; event: string }>
  quote?: { text: string; author: string }
  source: string
}

export interface TranscriptSegment {
  speaker?: string
  start: number
  end: number
  text: string
}

export interface TranscriptResult {
  text: string
  durationSeconds?: number
  segments: TranscriptSegment[]
  analysis?: {
    summary: string
    keyQuotes: Array<{ quote: string; speaker?: string; why: string }>
    topics: string[]
    followUpQuestions: string[]
    factCheckItems: string[]
  }
}

/** Doğrudan (Blob'suz) yükleme sınırı: Vercel fonksiyon gövde sınırı 4,5 MB. */
export const DIRECT_UPLOAD_LIMIT = 4 * 1024 * 1024
/** OpenAI transkripsiyon dosya sınırı. */
export const MAX_AUDIO_BYTES = 25 * 1024 * 1024
export const AUDIO_EXTENSIONS = ['mp3', 'mp4', 'mpeg', 'mpga', 'm4a', 'wav', 'webm', 'ogg', 'flac']
