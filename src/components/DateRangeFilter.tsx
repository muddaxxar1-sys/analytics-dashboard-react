import { useDashboard } from '../context/dashboard.ts'
import { earliestDate } from '../data/generate.ts'
import { todayISO } from '../lib/dates.ts'
import { cn } from '../lib/cn.ts'

const PRESETS = [
  { id: '7d', label: '7 days', name: 'Last 7 days' },
  { id: '30d', label: '30 days', name: 'Last 30 days' },
  { id: '90d', label: '90 days', name: 'Last 90 days' },
] as const

export function DateRangeFilter() {
  const { preset, start, end, error, setPreset, selectCustom, setCustom } = useDashboard()
  const today = todayISO()
  const earliest = earliestDate(today)

  return (
    <div className="relative">
      <div role="group" aria-label="Date range" className="flex flex-wrap gap-1 rounded-2xl border border-line bg-panel p-1">
        {PRESETS.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={preset === item.id}
            aria-label={item.name}
            onClick={() => setPreset(item.id)}
            className={cn(
              'rounded-full px-3 py-1.5 text-sm font-medium',
              preset === item.id ? 'bg-ink text-paper' : 'text-muted hover:text-ink',
            )}
          >
            {item.label}
          </button>
        ))}
        <button
          type="button"
          aria-pressed={preset === 'custom'}
          aria-label="Custom date range"
          onClick={selectCustom}
          className={cn(
            'rounded-full px-3 py-1.5 text-sm font-medium',
            preset === 'custom' ? 'bg-ink text-paper' : 'text-muted hover:text-ink',
          )}
        >
          Custom
        </button>
      </div>
      {preset === 'custom' && (
        <div className="absolute top-full left-0 z-30 mt-2 w-[min(20rem,calc(100vw-2rem))] rounded-2xl border border-line bg-panel p-3 shadow-card sm:left-auto sm:right-0">
          <div className="flex flex-wrap items-end gap-2">
            <label className="flex flex-col gap-1 text-xs font-medium text-muted">
              Start
              <input
                type="date"
                value={start}
                min={earliest}
                max={today}
                aria-invalid={error ? true : undefined}
                onChange={(event) => {
                  if (event.target.value) setCustom(event.target.value, end)
                }}
                className="rounded-lg border border-line bg-paper px-2 py-1.5 text-sm text-ink"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium text-muted">
              End
              <input
                type="date"
                value={end}
                min={earliest}
                max={today}
                aria-invalid={error ? true : undefined}
                onChange={(event) => {
                  if (event.target.value) setCustom(start, event.target.value)
                }}
                className="rounded-lg border border-line bg-paper px-2 py-1.5 text-sm text-ink"
              />
            </label>
          </div>
          {error && (
            <p role="alert" className="mt-2 text-sm text-down">
              {error}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
