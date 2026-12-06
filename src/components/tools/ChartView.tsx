'use client'

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { ChartSpec, ChartType } from '@/lib/tool-types'

// Doğrulanmış kategorik palet (sabit sıra; açık ve koyu yüzey için ayrı adımlar).
const PALETTE = {
  light: ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#008a17'],
  dark: ['#338ced', '#e76624', '#00a888', '#d28e05', '#e24d8b', '#0aac23'],
}
const SURFACE = {
  light: { bg: '#ffffff', text: '#191919', muted: '#666666', grid: '#e5e5e5' },
  dark: { bg: '#191919', text: '#efefef', muted: '#9c9c9c', grid: '#333333' },
}

const nf = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 2 })
const formatValue = (v: unknown, unit?: string) =>
  typeof v === 'number' ? `${nf.format(v)}${unit ? ` ${unit}` : ''}` : String(v)

export function ChartView({
  spec,
  type,
  theme,
}: {
  spec: ChartSpec
  type: ChartType
  theme: 'light' | 'dark'
}) {
  const colors = PALETTE[theme]
  const s = SURFACE[theme]
  const multi = spec.series.length > 1
  const axisProps = {
    stroke: s.muted,
    tick: { fill: s.muted, fontSize: 12 },
    tickLine: false,
    axisLine: { stroke: s.grid },
  }
  const tooltip = (
    <Tooltip
      formatter={(v) => formatValue(v, spec.unit)}
      contentStyle={{ background: s.bg, border: `1px solid ${s.grid}`, borderRadius: 8, color: s.text, fontSize: 12 }}
      labelStyle={{ color: s.text, fontWeight: 600 }}
      cursor={type === 'bar' ? { fill: s.grid, opacity: 0.4 } : { stroke: s.muted, strokeDasharray: '3 3' }}
    />
  )
  const legend = multi ? <Legend wrapperStyle={{ color: s.text, fontSize: 12 }} iconType="circle" /> : null
  const yAxis = <YAxis {...axisProps} width={64} tickFormatter={(v) => nf.format(v)} />
  const xAxis = <XAxis dataKey={spec.xKey} {...axisProps} />
  const grid = <CartesianGrid stroke={s.grid} vertical={false} />
  const margin = { top: 8, right: 16, bottom: 0, left: 0 }

  let chart: React.ReactElement
  if (type === 'pie') {
    const key = spec.series[0].key
    chart = (
      <PieChart>
        <Pie
          data={spec.data}
          dataKey={key}
          nameKey={spec.xKey}
          innerRadius="45%"
          outerRadius="80%"
          paddingAngle={1}
          stroke={s.bg}
          strokeWidth={2}
          label={({ name, percent }) => `${name} (${nf.format((percent ?? 0) * 100)}%)`}
          labelLine={false}
          isAnimationActive={false}
        >
          {spec.data.map((_, i) => (
            <Cell key={i} fill={colors[i % colors.length]} />
          ))}
        </Pie>
        {tooltip}
      </PieChart>
    )
  } else if (type === 'line') {
    chart = (
      <LineChart data={spec.data} margin={margin}>
        {grid}
        {xAxis}
        {yAxis}
        {tooltip}
        {legend}
        {spec.series.map((se, i) => (
          <Line
            key={se.key}
            dataKey={se.key}
            name={se.label}
            stroke={colors[i]}
            strokeWidth={2}
            dot={{ r: 3, fill: colors[i], stroke: s.bg, strokeWidth: 2 }}
            activeDot={{ r: 5 }}
            isAnimationActive={false}
          />
        ))}
      </LineChart>
    )
  } else if (type === 'area') {
    chart = (
      <AreaChart data={spec.data} margin={margin}>
        {grid}
        {xAxis}
        {yAxis}
        {tooltip}
        {legend}
        {spec.series.map((se, i) => (
          <Area
            key={se.key}
            dataKey={se.key}
            name={se.label}
            stroke={colors[i]}
            strokeWidth={2}
            fill={colors[i]}
            fillOpacity={0.15}
            isAnimationActive={false}
          />
        ))}
      </AreaChart>
    )
  } else {
    chart = (
      <BarChart data={spec.data} margin={margin} barCategoryGap="20%" barGap={2}>
        {grid}
        {xAxis}
        {yAxis}
        {tooltip}
        {legend}
        {spec.series.map((se, i) => (
          <Bar
            key={se.key}
            dataKey={se.key}
            name={se.label}
            fill={colors[i]}
            radius={[4, 4, 0, 0]}
            maxBarSize={56}
            isAnimationActive={false}
          />
        ))}
      </BarChart>
    )
  }

  return (
    <div style={{ background: s.bg, color: s.text }} className="rounded-xl p-6">
      <h2 className="text-xl font-bold leading-tight">{spec.title}</h2>
      {spec.subtitle && (
        <p className="mt-1 text-sm" style={{ color: s.muted }}>
          {spec.subtitle}
          {spec.unit && type !== 'pie' ? ` (${spec.unit})` : ''}
        </p>
      )}
      <div className="mt-4 h-[360px]">
        <ResponsiveContainer width="100%" height="100%">
          {chart}
        </ResponsiveContainer>
      </div>
      <div className="mt-3 flex justify-between gap-4 text-xs" style={{ color: s.muted }}>
        <span>{spec.source ? `Kaynak: ${spec.source}` : ''}</span>
        <span>HBV Gazetecilik</span>
      </div>
    </div>
  )
}

export function ChartTable({ spec }: { spec: ChartSpec }) {
  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full text-sm">
        <thead className="bg-muted">
          <tr>
            <th className="px-3 py-2 text-left font-medium">{spec.xKey}</th>
            {spec.series.map((se) => (
              <th key={se.key} className="px-3 py-2 text-right font-medium">
                {se.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {spec.data.map((row, i) => (
            <tr key={i} className="border-t">
              <td className="px-3 py-1.5">{row[spec.xKey]}</td>
              {spec.series.map((se) => (
                <td key={se.key} className="px-3 py-1.5 text-right tabular-nums">
                  {formatValue(row[se.key])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
