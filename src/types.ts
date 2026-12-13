export const CHANNELS = [
  'Paid search',
  'Paid social',
  'Email',
  'Organic',
  'Referral',
  'Display',
] as const

export type ChannelName = (typeof CHANNELS)[number]
export type CampaignStatus = 'Active' | 'Paused' | 'Ended'
export type Preset = '7d' | '30d' | '90d' | 'custom'

export type DailyPoint = {
  date: string
  label: string
  sessions: number
  leads: number
  spend: number
  revenue: number
  priorSessions: number
  priorLeads: number
  priorSpend: number
  priorRevenue: number
}

export type ChannelDailyPoint = {
  date: string
  label: string
  'Paid search': number
  'Paid social': number
  Email: number
  Organic: number
  Referral: number
  Display: number
}

export type ChannelTotal = {
  channel: ChannelName
  sessions: number
  leads: number
  spend: number
  revenue: number
  conversionRate: number
}

export type CampaignRow = {
  id: string
  name: string
  channel: ChannelName
  status: CampaignStatus
  spend: number
  revenue: number
  leads: number
  roas: number | null
  cpl: number | null
  revenueChange: number | null
}

export type AudiencePoint = {
  date: string
  label: string
  newVisitors: number
  returning: number
  bounceRate: number
}

export type ShareSlice = {
  name: string
  value: number
}

export type PageRow = {
  path: string
  sessions: number
  leads: number
  bounceRate: number
  leadRate: number
}

export type Totals = {
  sessions: number
  leads: number
  spend: number
  revenue: number
  conversionRate: number
  roas: number
  cpl: number
  newVisitors: number
  returningShare: number
  bounceRate: number
  pagesPerSession: number
  emailRevenue: number
  organicSessions: number
  paidSpendShare: number
}

export type FlowPoint = {
  cpl: number
  emailRevenue: number
  organicSessions: number
  paidSpendShare: number
}

export type DashboardData = {
  daily: DailyPoint[]
  channelDaily: ChannelDailyPoint[]
  channels: ChannelTotal[]
  campaigns: CampaignRow[]
  audience: AudiencePoint[]
  devices: ShareSlice[]
  regions: ShareSlice[]
  pages: PageRow[]
  flows: FlowPoint[]
  totals: Totals
  previous: Totals
}
