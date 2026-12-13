export const MAX_RANGE_DAYS = 180

export function todayISO(now = new Date()): string {
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function parseISODate(iso: string): Date {
  const [year, month, day] = iso.split('-').map(Number)
  return new Date(year ?? 1970, (month ?? 1) - 1, day ?? 1)
}

export function formatISODate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function addDays(iso: string, amount: number): string {
  const date = parseISODate(iso)
  date.setDate(date.getDate() + amount)
  return formatISODate(date)
}

export function diffDays(start: string, end: string): number {
  const ms = parseISODate(end).getTime() - parseISODate(start).getTime()
  return Math.round(ms / 86_400_000)
}

export function eachDay(start: string, end: string): string[] {
  const span = diffDays(start, end)
  if (span < 0) return []
  const days: string[] = []
  let cursor = start
  for (let index = 0; index <= span; index += 1) {
    days.push(cursor)
    cursor = addDays(cursor, 1)
  }
  return days
}

const dayLabel = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' })
const fullDate = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
})

export function formatDayLabel(iso: string): string {
  return dayLabel.format(parseISODate(iso))
}

export function formatRangeLabel(start: string, end: string): string {
  const startDate = parseISODate(start)
  const endDate = parseISODate(end)
  if (startDate.getFullYear() === endDate.getFullYear()) {
    return `${dayLabel.format(startDate)} – ${fullDate.format(endDate)}`
  }
  return `${fullDate.format(startDate)} – ${fullDate.format(endDate)}`
}

export function validateRange(start: string, end: string, today: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(start) || !/^\d{4}-\d{2}-\d{2}$/.test(end)) {
    return 'Choose both a start and an end date.'
  }
  if (start > today || end > today) return 'Dates cannot be in the future.'
  if (start > end) return 'Start date must be on or before the end date.'
  const days = diffDays(start, end) + 1
  if (days > MAX_RANGE_DAYS) return `Choose a range of ${MAX_RANGE_DAYS} days or fewer.`
  return null
}

export function previousWindow(start: string, end: string): { start: string; end: string } {
  const days = diffDays(start, end) + 1
  const prevEnd = addDays(start, -1)
  return { start: addDays(prevEnd, -(days - 1)), end: prevEnd }
}

export function presetRange(
  preset: '7d' | '30d' | '90d',
  today = todayISO(),
): { start: string; end: string } {
  const length = preset === '7d' ? 7 : preset === '30d' ? 30 : 90
  return { start: addDays(today, -(length - 1)), end: today }
}
