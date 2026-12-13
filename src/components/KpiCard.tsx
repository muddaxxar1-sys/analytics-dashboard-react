import type { ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { Trend } from './Trend.tsx'

type KpiCardProps = {
  label: string
  value: string
  delta: number | null
  hint: string
  spark: number[]
  invert?: boolean
}

export function KpiCard({ label, value, delta, hint, spark, invert = false }: KpiCardProps) {
  return (
    <article className="flex h-full flex-col rounded-2xl border border-line bg-panel p-4 shadow-card">
      <div className="flex min-h-6 items-start justify-between gap-3">
        <p className="text-sm font-medium text-muted">{label}</p>
        <Trend delta={delta} invert={invert} />
      </div>
      <p className="mt-3 font-serif text-[2rem] leading-none tracking-tight text-ink tabular-nums">{value}</p>
      <p className="mt-2 text-xs text-faint">{hint}</p>
      <Sparkline values={spark} />
    </article>
  )
}

function Sparkline({ values }: { values: number[] }) {
  if (values.length < 2) return <div className="mt-4 h-8" />
  const width = 120
  const height = 32
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min || 1
  const step = width / (values.length - 1)
  const path = values
    .map((value, index) => {
      const x = index * step
      const y = height - ((value - min) / span) * (height - 4) - 2
      return `${index === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`
    })
    .join(' ')

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      className="mt-auto h-10 w-full pt-4 text-teal"
      aria-hidden="true"
    >
      <path d={path} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  )
}

export function KpiGrid({ children }: { children: ReactNode }) {
  return <div className={cn('grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4')}>{children}</div>
}
