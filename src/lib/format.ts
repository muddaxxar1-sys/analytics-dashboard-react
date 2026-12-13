const currencyWhole = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

const currencyExact = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const numberFormat = new Intl.NumberFormat('en-US')

const compact = new Intl.NumberFormat('en-US', {
  notation: 'compact',
  maximumFractionDigits: 1,
})

const percent1 = new Intl.NumberFormat('en-US', {
  style: 'percent',
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})

const percent0 = new Intl.NumberFormat('en-US', {
  style: 'percent',
  maximumFractionDigits: 0,
})

export function formatMoney(value: number): string {
  if (Math.abs(value) >= 1000) return currencyWhole.format(value)
  return currencyExact.format(value)
}

export function formatNumber(value: number): string {
  return numberFormat.format(Math.round(value))
}

export function formatCompact(value: number): string {
  return compact.format(value)
}

export function formatPercent(value: number, digits: 0 | 1 = 1): string {
  return (digits === 0 ? percent0 : percent1).format(value)
}

export function formatRoas(value: number): string {
  return `${value.toFixed(2)}×`
}

export function formatSignedPercent(value: number): string {
  const formatted = formatPercent(Math.abs(value))
  if (value > 0) return `+${formatted}`
  if (value < 0) return `−${formatted}`
  return formatted
}

export function percentChange(current: number, previous: number): number | null {
  if (!Number.isFinite(current) || !Number.isFinite(previous) || previous === 0) return null
  return (current - previous) / Math.abs(previous)
}
