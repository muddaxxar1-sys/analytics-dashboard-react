import { createContext, useContext } from 'react'
import type { DashboardData, Preset } from '../types.ts'

export type DashboardContextValue = {
  preset: Preset
  start: string
  end: string
  data: DashboardData | null
  loading: boolean
  error: string | null
  dayCount: number
  rangeLabel: string
  comparisonLabel: string
  setPreset: (preset: '7d' | '30d' | '90d') => void
  selectCustom: () => void
  setCustom: (start: string, end: string) => void
}

export const DashboardContext = createContext<DashboardContextValue | null>(null)

export function useDashboard(): DashboardContextValue {
  const value = useContext(DashboardContext)
  if (!value) throw new Error('useDashboard must be used within DashboardProvider')
  return value
}
