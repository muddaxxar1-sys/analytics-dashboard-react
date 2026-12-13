import {
  addDays,
  eachDay,
  formatDayLabel,
  parseISODate,
  previousWindow,
} from '../lib/dates.ts'
import { hashString, mulberry32, unitFromKey } from '../lib/prng.ts'
import {
  CHANNELS,
  type CampaignRow,
  type CampaignStatus,
  type ChannelDailyPoint,
  type ChannelName,
  type ChannelTotal,
  type DashboardData,
  type DailyPoint,
  type PageRow,
  type ShareSlice,
  type Totals,
} from '../types.ts'

/**
 * Fictional sample workspace. Campaign names, channels, and figures are
 * generated locally. They do not describe a real business or a real person.
 */

type CatalogItem = {
  name: string
  channel: ChannelName
  status: CampaignStatus
}

const CAMPAIGNS: CatalogItem[] = [
  { name: 'Cedar launch', channel: 'Paid search', status: 'Active' },
  { name: 'Harbor lookbook', channel: 'Paid social', status: 'Active' },
  { name: 'Northline search', channel: 'Paid search', status: 'Active' },
  { name: 'Atlas retargeting', channel: 'Display', status: 'Active' },
  { name: 'Kindred webinar', channel: 'Email', status: 'Active' },
  { name: 'Paperwhite welcome', channel: 'Email', status: 'Active' },
  { name: 'Ridgeway display', channel: 'Display', status: 'Paused' },
  { name: 'Lumen prospecting', channel: 'Paid social', status: 'Active' },
  { name: 'Sable newsletter', channel: 'Email', status: 'Active' },
  { name: 'Meridian brand', channel: 'Paid social', status: 'Paused' },
  { name: 'Halcyon remarketing', channel: 'Paid search', status: 'Active' },
  { name: 'Bramble lead magnet', channel: 'Organic', status: 'Active' },
  { name: 'Quill onboarding', channel: 'Email', status: 'Active' },
  { name: 'Pebble seasonal', channel: 'Paid search', status: 'Ended' },
  { name: 'Fable video', channel: 'Paid social', status: 'Active' },
  { name: 'Wicket referral', channel: 'Referral', status: 'Active' },
  { name: 'Orchard always-on', channel: 'Organic', status: 'Active' },
  { name: 'Copper recovery', channel: 'Email', status: 'Paused' },
  { name: 'Vale awareness', channel: 'Display', status: 'Ended' },
  { name: 'Inkblot creators', channel: 'Paid social', status: 'Active' },
  { name: 'Thistle loyalty', channel: 'Email', status: 'Active' },
  { name: 'Sparrow local', channel: 'Paid search', status: 'Active' },
  { name: 'Yarrow evergreen', channel: 'Organic', status: 'Active' },
  { name: 'Marlowe demo days', channel: 'Referral', status: 'Ended' },
]

const CHANNEL_WEIGHTS: Record<ChannelName, number> = {
  'Paid search': 0.27,
  'Paid social': 0.21,
  Email: 0.17,
  Organic: 0.19,
  Referral: 0.09,
  Display: 0.07,
}

const ECONOMICS: Record<ChannelName, { spendPerSession: number; leadRate: number; revenuePerLead: number }> = {
  'Paid search': { spendPerSession: 2.2, leadRate: 0.038, revenuePerLead: 145 },
  'Paid social': { spendPerSession: 1.6, leadRate: 0.026, revenuePerLead: 120 },
  Email: { spendPerSession: 1.05, leadRate: 0.048, revenuePerLead: 110 },
  Organic: { spendPerSession: 0.72, leadRate: 0.028, revenuePerLead: 120 },
  Referral: { spendPerSession: 0.48, leadRate: 0.032, revenuePerLead: 100 },
  Display: { spendPerSession: 1.15, leadRate: 0.014, revenuePerLead: 130 },
}

const PAGES: Array<{ path: string; weight: number; propensity: number; bounce: number }> = [
  { path: '/pricing', weight: 18, propensity: 1.4, bounce: 0.33 },
  { path: '/demo', weight: 16, propensity: 1.8, bounce: 0.28 },
  { path: '/start', weight: 14, propensity: 1.55, bounce: 0.31 },
  { path: '/features', weight: 12, propensity: 0.7, bounce: 0.42 },
  { path: '/blog/field-guide', weight: 11, propensity: 0.35, bounce: 0.54 },
  { path: '/compare', weight: 10, propensity: 0.8, bounce: 0.39 },
  { path: '/webinar', weight: 10, propensity: 1.15, bounce: 0.36 },
  { path: '/customers', weight: 9, propensity: 0.5, bounce: 0.46 },
]

const DOW = [0.7, 0.96, 1.06, 1.1, 1.07, 0.98, 0.74]

type DayDraft = {
  date: string
  label: string
  sessions: number
  leads: number
  spend: number
  revenue: number
  newVisitors: number
  returning: number
  emailRevenue: number
  organicSessions: number
  paidSpendShare: number
  bounceRate: number
  byChannel: Record<ChannelName, number>
}

type Period = {
  days: DayDraft[]
  channels: ChannelTotal[]
  pages: PageRow[]
  devices: ShareSlice[]
  regions: ShareSlice[]
  totals: Totals
  metrics: Map<string, { spend: number; revenue: number; leads: number }>
}

function money(value: number): number {
  return Math.round(Math.max(0, value) * 100) / 100
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

function safeDiv(numerator: number, denominator: number): number {
  if (!denominator) return 0
  return numerator / denominator
}

function allocate(total: number, weights: number[]): number[] {
  if (total <= 0 || weights.length === 0) return weights.map(() => 0)
  const sum = weights.reduce((totalWeight, weight) => totalWeight + weight, 0)
  if (sum <= 0) return weights.map(() => 0)
  const exact = weights.map((weight) => (total * weight) / sum)
  const floors = exact.map((value) => Math.floor(value))
  let remainder = total - floors.reduce((totalFloor, value) => totalFloor + value, 0)
  const order = exact
    .map((value, index) => ({ index, frac: value - Math.floor(value) }))
    .sort((a, b) => b.frac - a.frac || a.index - b.index)
  for (const item of order) {
    if (remainder <= 0) break
    floors[item.index] = (floors[item.index] ?? 0) + 1
    remainder -= 1
  }
  return floors
}

function allocateMoney(total: number, weights: number[]): number[] {
  return allocate(Math.round(total * 100), weights).map((cents) => cents / 100)
}

function emptyChannels(): Record<ChannelName, number> {
  return {
    'Paid search': 0,
    'Paid social': 0,
    Email: 0,
    Organic: 0,
    Referral: 0,
    Display: 0,
  }
}

function baseWeight(item: CatalogItem): number {
  const vary = 0.55 + unitFromKey(item.name) * 0.9
  const status = item.status === 'Active' ? 1 : item.status === 'Paused' ? 0.48 : 0.28
  return vary * status
}

function campaignMetrics(
  channels: ChannelTotal[],
  periodKey: string,
): Map<string, { spend: number; revenue: number; leads: number }> {
  const byChannel = new Map(channels.map((channel) => [channel.channel, channel]))
  const metrics = new Map<string, { spend: number; revenue: number; leads: number }>()

  for (const channelName of CHANNELS) {
    const total = byChannel.get(channelName)
    const rows = CAMPAIGNS.filter((item) => item.channel === channelName)
    const weights = rows.map((item) => {
      const jitter = 0.78 + unitFromKey(`${item.name}|${periodKey}`) * 0.44
      return baseWeight(item) * jitter
    })
    const leadWeights = weights.map(
      (weight, index) => weight * (0.9 + unitFromKey(`${rows[index]?.name}|leads|${periodKey}`) * 0.2),
    )
    const revenueWeights = weights.map(
      (weight, index) => weight * (0.86 + unitFromKey(`${rows[index]?.name}|rev|${periodKey}`) * 0.28),
    )
    const leads = allocate(total?.leads ?? 0, leadWeights)
    const spend = allocateMoney(total?.spend ?? 0, weights)
    const revenue = allocateMoney(total?.revenue ?? 0, revenueWeights)
    rows.forEach((item, index) => {
      metrics.set(item.name, {
        spend: spend[index] ?? 0,
        revenue: revenue[index] ?? 0,
        leads: leads[index] ?? 0,
      })
    })
  }

  return metrics
}

function buildPeriod(start: string, end: string, seed: number, baseSessions: number): Period {
  const rand = mulberry32(seed)
  const dates = eachDay(start, end)
  const days: DayDraft[] = []
  const channelAccum = emptyChannels()
  const channelLeads = emptyChannels()
  const channelSpend = emptyChannels()
  const channelRevenue = emptyChannels()

  dates.forEach((date, index) => {
    const progress = dates.length === 1 ? 1 : index / (dates.length - 1)
    const dow = DOW[parseISODate(date).getDay()] ?? 1
    const noise = 0.9 + rand() * 0.2
    const wave = 1 + 0.06 * Math.sin(index / 2.6)
    const sessions = Math.max(80, Math.round(baseSessions * (1 + 0.14 * progress) * dow * noise * wave))
    const weights = CHANNELS.map((name) => CHANNEL_WEIGHTS[name] * (0.82 + rand() * 0.36))
    const split = allocate(sessions, weights)
    const byChannel = emptyChannels()
    let leads = 0
    let spend = 0
    let revenue = 0
    let emailRevenue = 0
    let organicSessions = 0
    let paidSpend = 0

    CHANNELS.forEach((name, channelIndex) => {
      const channelSessions = split[channelIndex] ?? 0
      byChannel[name] = channelSessions
      const econ = ECONOMICS[name]
      const channelSpendValue = money(channelSessions * econ.spendPerSession * (0.9 + rand() * 0.2))
      const channelLeadsValue = Math.max(0, Math.round(channelSessions * econ.leadRate * (0.88 + rand() * 0.24)))
      const channelRevenueValue = money(channelLeadsValue * econ.revenuePerLead * (0.9 + rand() * 0.2))
      channelAccum[name] += channelSessions
      channelLeads[name] += channelLeadsValue
      channelSpend[name] = money(channelSpend[name] + channelSpendValue)
      channelRevenue[name] = money(channelRevenue[name] + channelRevenueValue)
      leads += channelLeadsValue
      spend = money(spend + channelSpendValue)
      revenue = money(revenue + channelRevenueValue)
      if (name === 'Email') emailRevenue = channelRevenueValue
      if (name === 'Organic') organicSessions = channelSessions
      if (name === 'Paid search' || name === 'Paid social' || name === 'Display') {
        paidSpend = money(paidSpend + channelSpendValue)
      }
    })

    const newVisitors = Math.round(sessions * (0.54 + rand() * 0.12))
    days.push({
      date,
      label: formatDayLabel(date),
      sessions,
      leads,
      spend,
      revenue,
      newVisitors,
      returning: sessions - newVisitors,
      emailRevenue,
      organicSessions,
      paidSpendShare: spend > 0 ? paidSpend / spend : 0,
      bounceRate: 0,
      byChannel,
    })
  })

  const channels: ChannelTotal[] = CHANNELS.map((channel) => ({
    channel,
    sessions: channelAccum[channel],
    leads: channelLeads[channel],
    spend: channelSpend[channel],
    revenue: channelRevenue[channel],
    conversionRate: safeDiv(channelLeads[channel], channelAccum[channel]),
  }))

  const sessions = days.reduce((sum, day) => sum + day.sessions, 0)
  const leads = days.reduce((sum, day) => sum + day.leads, 0)
  const spend = money(days.reduce((sum, day) => sum + day.spend, 0))
  const revenue = money(days.reduce((sum, day) => sum + day.revenue, 0))
  const newVisitors = days.reduce((sum, day) => sum + day.newVisitors, 0)

  const pageSessions = allocate(sessions, PAGES.map((page) => page.weight))
  const pageLeads = allocate(leads, PAGES.map((page) => page.weight * page.propensity))
  const pages: PageRow[] = PAGES.map((page, index) => {
    const pageSessionCount = pageSessions[index] ?? 0
    const pageLeadCount = pageLeads[index] ?? 0
    const bounceJitter = (unitFromKey(`${page.path}|${start}`) - 0.5) * 0.06
    return {
      path: page.path,
      sessions: pageSessionCount,
      leads: pageLeadCount,
      bounceRate: clamp(page.bounce + bounceJitter, 0.18, 0.72),
      leadRate: safeDiv(pageLeadCount, pageSessionCount),
    }
  })

  const deviceWeights = [0.46, 0.47, 0.07].map((weight) => weight * (0.9 + rand() * 0.2))
  const deviceValues = allocate(sessions, deviceWeights)
  const devices: ShareSlice[] = ['Desktop', 'Mobile', 'Tablet'].map((name, index) => ({
    name,
    value: deviceValues[index] ?? 0,
  }))

  const regionWeights = [0.24, 0.22, 0.21, 0.18, 0.15].map((weight) => weight * (0.88 + rand() * 0.24))
  const regionValues = allocate(sessions, regionWeights)
  const regions: ShareSlice[] = ['West', 'Northeast', 'South', 'Midwest', 'International'].map(
    (name, index) => ({ name, value: regionValues[index] ?? 0 }),
  )

  const bounceRate = safeDiv(
    pages.reduce((sum, page) => sum + page.sessions * page.bounceRate, 0),
    sessions,
  )
  const bounceWave = days.map((day) => 0.82 + unitFromKey(`${start}|bounce|${day.date}`) * 0.36)
  const bounceWeight = bounceWave.reduce((sum, wave, index) => sum + wave * (days[index]?.sessions ?? 0), 0)
  const bounceScale = bounceWeight > 0 ? (bounceRate * sessions) / bounceWeight : 1
  days.forEach((day, index) => {
    day.bounceRate = clamp((bounceWave[index] ?? 1) * bounceScale, 0.18, 0.72)
  })
  const pagesPerSession = 1.65 + rand() * 0.85
  const paidSpend = money(
    (channelSpend['Paid search'] ?? 0) + (channelSpend['Paid social'] ?? 0) + (channelSpend.Display ?? 0),
  )

  const totals: Totals = {
    sessions,
    leads,
    spend,
    revenue,
    conversionRate: safeDiv(leads, sessions),
    roas: safeDiv(revenue, spend),
    cpl: safeDiv(spend, leads),
    newVisitors,
    returningShare: safeDiv(sessions - newVisitors, sessions),
    bounceRate,
    pagesPerSession,
    emailRevenue: channelRevenue.Email,
    organicSessions: channelAccum.Organic,
    paidSpendShare: safeDiv(paidSpend, spend),
  }

  return {
    days,
    channels,
    pages,
    devices,
    regions,
    totals,
    metrics: campaignMetrics(channels, start),
  }
}

function toChannelDaily(days: DayDraft[]): ChannelDailyPoint[] {
  return days.map((day) => ({
    date: day.date,
    label: day.label,
    'Paid search': day.byChannel['Paid search'],
    'Paid social': day.byChannel['Paid social'],
    Email: day.byChannel.Email,
    Organic: day.byChannel.Organic,
    Referral: day.byChannel.Referral,
    Display: day.byChannel.Display,
  }))
}

export function generateDashboard(start: string, end: string): DashboardData {
  const current = buildPeriod(start, end, hashString(`current|${start}|${end}`), 2360)
  const priorWindow = previousWindow(start, end)
  const prior = buildPeriod(
    priorWindow.start,
    priorWindow.end,
    hashString(`prior|${priorWindow.start}|${priorWindow.end}`),
    2140,
  )

  const daily: DailyPoint[] = current.days.map((day, index) => {
    const previousDay = prior.days[index]
    return {
      date: day.date,
      label: day.label,
      sessions: day.sessions,
      leads: day.leads,
      spend: day.spend,
      revenue: day.revenue,
      priorSessions: previousDay?.sessions ?? 0,
      priorLeads: previousDay?.leads ?? 0,
      priorSpend: previousDay?.spend ?? 0,
      priorRevenue: previousDay?.revenue ?? 0,
    }
  })

  const campaigns: CampaignRow[] = CAMPAIGNS.map((item, index) => {
    const currentRow = current.metrics.get(item.name) ?? { spend: 0, revenue: 0, leads: 0 }
    const priorRow = prior.metrics.get(item.name)
    return {
      id: `cmp-${String(index + 1).padStart(2, '0')}`,
      name: item.name,
      channel: item.channel,
      status: item.status,
      spend: currentRow.spend,
      revenue: currentRow.revenue,
      leads: currentRow.leads,
      roas: currentRow.spend > 0 ? currentRow.revenue / currentRow.spend : null,
      cpl: currentRow.leads > 0 ? currentRow.spend / currentRow.leads : null,
      revenueChange:
        priorRow && priorRow.revenue > 0 ? (currentRow.revenue - priorRow.revenue) / priorRow.revenue : null,
    }
  })

  return {
    daily,
    channelDaily: toChannelDaily(current.days),
    channels: current.channels,
    campaigns,
    audience: current.days.map((day) => ({
      date: day.date,
      label: day.label,
      newVisitors: day.newVisitors,
      returning: day.returning,
      bounceRate: day.bounceRate,
    })),
    devices: current.devices,
    regions: current.regions,
    pages: current.pages,
    flows: current.days.map((day) => ({
      cpl: day.leads > 0 ? day.spend / day.leads : 0,
      emailRevenue: day.emailRevenue,
      organicSessions: day.organicSessions,
      paidSpendShare: day.paidSpendShare,
    })),
    totals: current.totals,
    previous: prior.totals,
  }
}

export function earliestDate(today: string): string {
  return addDays(today, -730)
}
