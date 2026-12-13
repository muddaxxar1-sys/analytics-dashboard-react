import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { generateDashboard } from '../data/generate.ts'
import { diffDays, formatRangeLabel, presetRange, todayISO, validateRange } from '../lib/dates.ts'
import type { DashboardData, Preset } from '../types.ts'
import { DashboardContext, type DashboardContextValue } from './dashboard.ts'

const LOAD_MS = 520

type RangeState = {
  preset: Preset
  start: string
  end: string
}

export function DashboardProvider({ children }: { children: ReactNode }) {
  const [applied, setApplied] = useState<RangeState>(() => ({
    preset: '30d',
    ...presetRange('30d'),
  }))
  const [draft, setDraft] = useState<RangeState>(applied)
  const [data, setData] = useState<DashboardData | null>(null)
  const [loadedKey, setLoadedKey] = useState<string | null>(null)

  const error = validateRange(draft.start, draft.end, todayISO())
  const rangeKey = `${draft.start}|${draft.end}`
  const loading = error == null && loadedKey !== rangeKey

  useEffect(() => {
    if (error || loadedKey === rangeKey) return
    const next = { preset: draft.preset, start: draft.start, end: draft.end }
    const timer = window.setTimeout(() => {
      setData(generateDashboard(next.start, next.end))
      setApplied(next)
      setLoadedKey(`${next.start}|${next.end}`)
    }, LOAD_MS)
    return () => window.clearTimeout(timer)
  }, [draft.end, draft.preset, draft.start, error, loadedKey, rangeKey])

  const setPreset = useCallback((preset: '7d' | '30d' | '90d') => {
    setDraft({ preset, ...presetRange(preset) })
  }, [])

  const selectCustom = useCallback(() => {
    setDraft((current) => ({ ...current, preset: 'custom' }))
  }, [])

  const setCustom = useCallback((start: string, end: string) => {
    setDraft({ preset: 'custom', start, end })
  }, [])

  const dayCount = diffDays(applied.start, applied.end) + 1
  const rangeLabel = formatRangeLabel(applied.start, applied.end)
  const comparisonLabel = `vs prior ${dayCount} ${dayCount === 1 ? 'day' : 'days'}`

  const value = useMemo<DashboardContextValue>(
    () => ({
      preset: draft.preset,
      start: draft.start,
      end: draft.end,
      data,
      loading,
      error,
      dayCount,
      rangeLabel,
      comparisonLabel,
      setPreset,
      selectCustom,
      setCustom,
    }),
    [
      draft.preset,
      draft.start,
      draft.end,
      data,
      loading,
      error,
      dayCount,
      rangeLabel,
      comparisonLabel,
      setPreset,
      selectCustom,
      setCustom,
    ],
  )

  return <DashboardContext value={value}>{children}</DashboardContext>
}
