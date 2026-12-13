import { cn } from '../lib/cn.ts'
import { formatPercent } from '../lib/format.ts'
import { IconArrow } from './Icons.tsx'

type TrendProps = {
  delta: number | null
  invert?: boolean
  compact?: boolean
}

export function Trend({ delta, invert = false, compact = false }: TrendProps) {
  if (delta == null || !Number.isFinite(delta)) {
    return (
      <span className="text-xs text-faint">
        <span aria-hidden="true">—</span>
        <span className="sr-only">No comparison</span>
      </span>
    )
  }

  const flat = Math.abs(delta) < 0.005
  if (flat) {
    return (
      <span className={cn('text-xs font-medium text-muted', !compact && 'rounded-full bg-line px-2 py-0.5')}>
        Flat
      </span>
    )
  }

  const improved = invert ? delta < 0 : delta > 0
  const direction = delta > 0 ? 'up' : 'down'

  return (
    <span className="inline-flex items-center">
      <span
        aria-hidden="true"
        className={cn(
          'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium tabular-nums',
          improved ? 'bg-up-soft text-up' : 'bg-down-soft text-down',
        )}
      >
        <IconArrow direction={direction} className="size-3.5" />
        {formatPercent(Math.abs(delta))}
      </span>
      <span className="sr-only">
        {direction === 'up' ? 'Up' : 'Down'} {formatPercent(Math.abs(delta))} versus the previous period,{' '}
        {improved ? 'favorable' : 'unfavorable'}.
      </span>
    </span>
  )
}
