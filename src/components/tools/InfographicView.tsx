'use client'

import { forwardRef } from 'react'
import {
  AlertTriangle,
  Banknote,
  Building2,
  Calendar,
  Car,
  Clock,
  GraduationCap,
  HeartPulse,
  Home,
  Leaf,
  MapPin,
  Newspaper,
  Percent,
  TrendingDown,
  TrendingUp,
  Users,
  type LucideIcon,
} from 'lucide-react'
import type { InfographicIcon, InfographicSpec } from '@/lib/tool-types'

const ICONS: Record<InfographicIcon, LucideIcon> = {
  users: Users,
  money: Banknote,
  'chart-up': TrendingUp,
  'chart-down': TrendingDown,
  calendar: Calendar,
  map: MapPin,
  building: Building2,
  school: GraduationCap,
  health: HeartPulse,
  alert: AlertTriangle,
  home: Home,
  car: Car,
  leaf: Leaf,
  percent: Percent,
  clock: Clock,
  news: Newspaper,
}

export type InfographicTheme = 'lacivert' | 'acik' | 'kirmizi'

/** İnfografik kendi sabit renkleriyle çizilir: indirilen görsel site temasından bağımsızdır. */
const THEMES: Record<
  InfographicTheme,
  { label: string; bg: string; headerBg: string; headerText: string; text: string; muted: string; card: string; accent: string; line: string }
> = {
  lacivert: {
    label: 'Lacivert',
    bg: '#0f1d3a',
    headerBg: '#0f1d3a',
    headerText: '#ffffff',
    text: '#eef2fb',
    muted: '#9fb0d0',
    card: '#1a2b52',
    accent: '#f2a600',
    line: '#2c3f6b',
  },
  acik: {
    label: 'Açık',
    bg: '#ffffff',
    headerBg: '#0f766e',
    headerText: '#ffffff',
    text: '#191919',
    muted: '#5f6368',
    card: '#f0fdfa',
    accent: '#0f766e',
    line: '#d6e9e6',
  },
  kirmizi: {
    label: 'Kırmızı',
    bg: '#fbf7f4',
    headerBg: '#b91c1c',
    headerText: '#ffffff',
    text: '#1c1917',
    muted: '#6b625c',
    card: '#ffffff',
    accent: '#b91c1c',
    line: '#eadfd8',
  },
}

export const INFOGRAPHIC_THEMES = Object.entries(THEMES).map(([id, t]) => ({
  id: id as InfographicTheme,
  label: t.label,
  swatch: t.headerBg,
}))

export const InfographicView = forwardRef<HTMLDivElement, { spec: InfographicSpec; theme: InfographicTheme }>(
  function InfographicView({ spec, theme }, ref) {
    const t = THEMES[theme]
    return (
      <div
        ref={ref}
        style={{ background: t.bg, color: t.text, width: 640, fontFamily: 'Arial, Helvetica, sans-serif' }}
        className="overflow-hidden rounded-xl"
      >
        <div style={{ background: t.headerBg, color: t.headerText }} className="px-8 pt-8 pb-6">
          <div style={{ background: t.accent }} className="mb-4 h-1.5 w-16 rounded-full" />
          <h2 className="text-3xl font-extrabold leading-tight">{spec.title}</h2>
          {spec.subtitle && <p className="mt-2 text-base opacity-90">{spec.subtitle}</p>}
        </div>

        <div className="space-y-6 px-8 py-6">
          {spec.stats.length > 0 && (
            <div className={`grid gap-3 ${spec.stats.length % 3 === 0 ? 'grid-cols-3' : 'grid-cols-2'}`}>
              {spec.stats.map((s, i) => {
                const Icon = ICONS[s.icon] ?? Newspaper
                return (
                  <div key={i} style={{ background: t.card, borderColor: t.line }} className="rounded-lg border p-4">
                    <Icon style={{ color: t.accent }} className="mb-2 h-6 w-6" />
                    <div style={{ color: t.accent }} className="text-3xl font-extrabold leading-none">
                      {s.value}
                    </div>
                    <div className="mt-2 text-sm leading-snug">{s.label}</div>
                  </div>
                )
              })}
            </div>
          )}

          {spec.points.length > 0 && (
            <ul className="space-y-2.5">
              {spec.points.map((p, i) => (
                <li key={i} className="flex gap-3 text-[15px] leading-snug">
                  <span
                    style={{ background: t.accent, color: t.bg === '#ffffff' ? '#ffffff' : t.bg }}
                    className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full text-xs font-bold"
                  >
                    {i + 1}
                  </span>
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          )}

          {spec.timeline && spec.timeline.length > 0 && (
            <div style={{ borderColor: t.line }} className="border-l-2 pl-5">
              {spec.timeline.map((e, i) => (
                <div key={i} className="relative pb-3 last:pb-0">
                  <span
                    style={{ background: t.accent, borderColor: t.bg }}
                    className="absolute -left-[27px] top-1 h-3 w-3 rounded-full border-2"
                  />
                  <div style={{ color: t.accent }} className="text-sm font-bold">
                    {e.date}
                  </div>
                  <div className="text-sm">{e.event}</div>
                </div>
              ))}
            </div>
          )}

          {spec.quote?.text && (
            <blockquote style={{ borderColor: t.accent, background: t.card }} className="rounded-r-lg border-l-4 px-5 py-4">
              <p className="text-base italic leading-snug">“{spec.quote.text}”</p>
              {spec.quote.author && (
                <footer style={{ color: t.muted }} className="mt-2 text-sm">
                  — {spec.quote.author}
                </footer>
              )}
            </blockquote>
          )}
        </div>

        <div style={{ borderColor: t.line, color: t.muted }} className="flex justify-between border-t px-8 py-3 text-xs">
          <span>Kaynak: {spec.source}</span>
          <span>HBV Gazetecilik</span>
        </div>
      </div>
    )
  }
)
