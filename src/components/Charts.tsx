import type { ReactNode } from 'react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipContentProps,
} from 'recharts'
import { formatCompact } from '../lib/format.ts'
import { useMediaQuery } from '../lib/useMediaQuery.ts'
import { CHANNELS } from '../types.ts'

const tick = { fill: 'var(--color-muted)', fontSize: 12 }
const axis = { stroke: 'transparent' }

function SeriesTooltip({
  active,
  payload,
  label,
  format,
}: TooltipContentProps & { format: (value: number) => string }) {
  if (!active || payload == null || payload.length === 0) return null
  return (
    <div className="min-w-40 rounded-xl border border-line bg-panel px-3 py-2 shadow-card">
      {label != null && label !== '' && <p className="mb-1.5 text-xs text-muted">{label}</p>}
      <ul className="flex flex-col gap-1">
        {payload.map((entry) => {
          const raw = entry.value
          const value = typeof raw === 'number' ? raw : Number(raw)
          return (
            <li key={String(entry.dataKey)} className="flex items-center justify-between gap-4 text-sm">
              <span className="flex items-center gap-2 text-muted">
                <span
                  className="size-2 rounded-full"
                  style={{ background: entry.color || entry.fill || 'var(--series-1)' }}
                />
                {entry.name}
              </span>
              <span className="font-medium text-ink tabular-nums">
                {Number.isFinite(value) ? format(value) : '—'}
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function tip(format: (value: number) => string) {
  return function renderTooltip(props: TooltipContentProps) {
    return <SeriesTooltip {...props} format={format} />
  }
}

function Grid() {
  return <CartesianGrid vertical={false} stroke="var(--color-line)" strokeDasharray="3 6" />
}

function ChartFrame({ children, className = 'h-72' }: { children: ReactNode; className?: string }) {
  return <div className={className}>{children}</div>
}

export function Swatches({ items }: { items: Array<{ label: string; color: string; dashed?: boolean }> }) {
  return (
    <ul className="mb-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
      {items.map((item) => (
        <li key={item.label} className="inline-flex items-center gap-2">
          <span
            className="inline-block h-0.5 w-4"
            style={{
              background: item.dashed ? 'transparent' : item.color,
              borderTop: item.dashed ? `2px dashed ${item.color}` : undefined,
            }}
          />
          {item.label}
        </li>
      ))}
    </ul>
  )
}

type ChartRow = object

export function RevenueAreaChart({
  data,
  format,
  syncId,
}: {
  data: readonly ChartRow[]
  format: (value: number) => string
  syncId?: string
}) {
  const animate = !useMediaQuery('(prefers-reduced-motion: reduce)')
  return (
    <>
      <Swatches
        items={[
          { label: 'This period', color: 'var(--series-1)' },
          { label: 'Prior period', color: 'var(--series-prior)', dashed: true },
        ]}
      />
      <ChartFrame>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }} syncId={syncId} accessibilityLayer>
            <defs>
              <linearGradient id="revenue-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--series-1)" stopOpacity={0.35} />
                <stop offset="100%" stopColor="var(--series-1)" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <Grid />
            <XAxis dataKey="label" tick={tick} axisLine={axis} tickLine={false} minTickGap={28} />
            <YAxis tick={tick} axisLine={false} tickLine={false} width={52} tickFormatter={formatCompact} />
            <Tooltip content={tip(format)} />
            <Area
              type="monotone"
              dataKey="revenue"
              name="This period"
              stroke="var(--series-1)"
              fill="url(#revenue-fill)"
              strokeWidth={2}
              dot={false}
              isAnimationActive={animate}
            />
            <Area
              type="monotone"
              dataKey="priorRevenue"
              name="Prior period"
              stroke="var(--series-prior)"
              fill="transparent"
              strokeDasharray="4 4"
              strokeWidth={2}
              dot={false}
              isAnimationActive={animate}
            />
          </AreaChart>
        </ResponsiveContainer>
      </ChartFrame>
    </>
  )
}

export function SessionsLineChart({
  data,
  format,
  syncId,
}: {
  data: readonly ChartRow[]
  format: (value: number) => string
  syncId?: string
}) {
  const animate = !useMediaQuery('(prefers-reduced-motion: reduce)')
  return (
    <>
      <Swatches
        items={[
          { label: 'This period', color: 'var(--series-4)' },
          { label: 'Prior period', color: 'var(--series-prior)', dashed: true },
        ]}
      />
      <ChartFrame>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }} syncId={syncId} accessibilityLayer>
            <Grid />
            <XAxis dataKey="label" tick={tick} axisLine={axis} tickLine={false} minTickGap={28} />
            <YAxis tick={tick} axisLine={false} tickLine={false} width={48} tickFormatter={formatCompact} />
            <Tooltip content={tip(format)} />
            <Line
              type="monotone"
              dataKey="sessions"
              name="This period"
              stroke="var(--series-4)"
              strokeWidth={2}
              dot={false}
              isAnimationActive={animate}
            />
            <Line
              type="monotone"
              dataKey="priorSessions"
              name="Prior period"
              stroke="var(--series-prior)"
              strokeDasharray="4 4"
              strokeWidth={2}
              dot={false}
              isAnimationActive={animate}
            />
          </LineChart>
        </ResponsiveContainer>
      </ChartFrame>
    </>
  )
}

export function StackedChannelChart({
  data,
  format,
}: {
  data: readonly ChartRow[]
  format: (value: number) => string
}) {
  const animate = !useMediaQuery('(prefers-reduced-motion: reduce)')
  return (
    <>
      <Swatches items={CHANNELS.map((name, index) => ({ label: name, color: `var(--series-${index + 1})` }))} />
      <ChartFrame className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }} accessibilityLayer>
            <Grid />
            <XAxis dataKey="label" tick={tick} axisLine={axis} tickLine={false} minTickGap={28} />
            <YAxis tick={tick} axisLine={false} tickLine={false} width={48} tickFormatter={formatCompact} />
            <Tooltip content={tip(format)} />
            {CHANNELS.map((name, index) => (
              <Area
                key={name}
                type="monotone"
                dataKey={name}
                name={name}
                stackId="sessions"
                stroke={`var(--series-${index + 1})`}
                fill={`var(--series-${index + 1})`}
                fillOpacity={0.85}
                strokeWidth={1.25}
                isAnimationActive={animate}
              />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </ChartFrame>
    </>
  )
}

export function AudienceLineChart({
  data,
  format,
}: {
  data: readonly ChartRow[]
  format: (value: number) => string
}) {
  const animate = !useMediaQuery('(prefers-reduced-motion: reduce)')
  return (
    <>
      <Swatches
        items={[
          { label: 'New visitors', color: 'var(--series-1)' },
          { label: 'Returning', color: 'var(--series-2)' },
        ]}
      />
      <ChartFrame>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }} accessibilityLayer>
            <Grid />
            <XAxis dataKey="label" tick={tick} axisLine={axis} tickLine={false} minTickGap={28} />
            <YAxis tick={tick} axisLine={false} tickLine={false} width={48} tickFormatter={formatCompact} />
            <Tooltip content={tip(format)} />
            <Line
              type="monotone"
              dataKey="newVisitors"
              name="New visitors"
              stroke="var(--series-1)"
              strokeWidth={2}
              dot={false}
              isAnimationActive={animate}
            />
            <Line
              type="monotone"
              dataKey="returning"
              name="Returning"
              stroke="var(--series-2)"
              strokeWidth={2}
              dot={false}
              isAnimationActive={animate}
            />
          </LineChart>
        </ResponsiveContainer>
      </ChartFrame>
    </>
  )
}

function truncate(value: string): string {
  return value.length > 22 ? `${value.slice(0, 21)}…` : value
}

export function CampaignBarChart({
  data,
  format,
  series,
}: {
  data: readonly ChartRow[]
  format: (value: number) => string
  series: Array<{ key: string; name: string; color: string }>
}) {
  const animate = !useMediaQuery('(prefers-reduced-motion: reduce)')
  return (
    <>
      <Swatches items={series.map((item) => ({ label: item.name, color: item.color }))} />
      <ChartFrame className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 4, right: 12, left: 8, bottom: 0 }}
            accessibilityLayer
          >
            <Grid />
            <XAxis type="number" tick={tick} axisLine={false} tickLine={false} tickFormatter={formatCompact} />
            <YAxis
              type="category"
              dataKey="name"
              width={148}
              tick={tick}
              axisLine={false}
              tickLine={false}
              tickFormatter={truncate}
            />
            <Tooltip cursor={{ fill: 'var(--color-teal)', fillOpacity: 0.12 }} content={tip(format)} />
            {series.map((item) => (
              <Bar
                key={item.key}
                dataKey={item.key}
                name={item.name}
                fill={item.color}
                radius={[0, 4, 4, 0]}
                maxBarSize={14}
                isAnimationActive={animate}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </ChartFrame>
    </>
  )
}

export function RegionBarChart({
  data,
  format,
}: {
  data: readonly ChartRow[]
  format: (value: number) => string
}) {
  const animate = !useMediaQuery('(prefers-reduced-motion: reduce)')
  return (
    <ChartFrame>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }} accessibilityLayer>
          <Grid />
          <XAxis dataKey="name" tick={tick} axisLine={false} tickLine={false} interval={0} />
          <YAxis tick={tick} axisLine={false} tickLine={false} width={48} tickFormatter={formatCompact} />
          <Tooltip cursor={{ fill: 'var(--color-teal)', fillOpacity: 0.12 }} content={tip(format)} />
          <Bar dataKey="value" name="Sessions" fill="var(--series-4)" radius={[4, 4, 0, 0]} maxBarSize={42} isAnimationActive={animate} />
        </BarChart>
      </ResponsiveContainer>
    </ChartFrame>
  )
}

export function RateBarChart({
  data,
  format,
}: {
  data: readonly ChartRow[]
  format: (value: number) => string
}) {
  const animate = !useMediaQuery('(prefers-reduced-motion: reduce)')
  return (
    <ChartFrame>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, left: 8, bottom: 0 }} accessibilityLayer>
          <XAxis
            type="number"
            tick={tick}
            axisLine={false}
            tickLine={false}
            tickFormatter={(value: number) => format(value)}
          />
          <YAxis type="category" dataKey="channel" width={96} tick={tick} axisLine={false} tickLine={false} />
          <Tooltip cursor={{ fill: 'var(--color-teal)', fillOpacity: 0.12 }} content={tip(format)} />
          <Bar
            dataKey="conversionRate"
            name="Lead rate"
            fill="var(--series-5)"
            radius={[0, 4, 4, 0]}
            maxBarSize={18}
            isAnimationActive={animate}
          />
        </BarChart>
      </ResponsiveContainer>
    </ChartFrame>
  )
}

export function DonutChart({
  data,
  format,
  centerLabel,
  centerValue,
}: {
  data: Array<{ name: string; value: number }>
  format: (value: number) => string
  centerLabel: string
  centerValue: string
}) {
  const animate = !useMediaQuery('(prefers-reduced-motion: reduce)')
  const total = data.reduce((sum, item) => sum + item.value, 0)
  return (
    <div>
      <div className="relative h-56">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart accessibilityLayer>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius="62%"
              outerRadius="84%"
              paddingAngle={2}
              cornerRadius={4}
              stroke="var(--color-panel)"
              strokeWidth={2}
              isAnimationActive={animate}
            >
              {data.map((item, index) => (
                <Cell key={item.name} fill={`var(--series-${(index % 6) + 1})`} />
              ))}
            </Pie>
            <Tooltip content={tip(format)} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xs text-muted">{centerLabel}</span>
          <span className="font-serif text-2xl tracking-tight text-ink tabular-nums">{centerValue}</span>
        </div>
      </div>
      <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
        {data.map((item, index) => (
          <li key={item.name} className="flex items-center gap-2">
            <span className="size-2.5 rounded-full" style={{ background: `var(--series-${(index % 6) + 1})` }} />
            <span className="min-w-0 truncate text-muted">{item.name}</span>
            <span className="ml-auto text-ink tabular-nums">
              {total > 0 ? `${Math.round((item.value / total) * 100)}%` : '0%'}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
