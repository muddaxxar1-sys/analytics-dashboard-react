import { ChartCard } from '../components/ChartCard.tsx'
import { DonutChart, RateBarChart, StackedChannelChart } from '../components/Charts.tsx'
import { KpiCard, KpiGrid } from '../components/KpiCard.tsx'
import { PageSkeleton } from '../components/PageSkeleton.tsx'
import { useDashboard } from '../context/dashboard.ts'
import { formatMoney, formatNumber, formatPercent, percentChange } from '../lib/format.ts'

export function Channels() {
  const { data, comparisonLabel, rangeLabel } = useDashboard()
  if (!data) return <PageSkeleton charts={3} />

  const { totals, previous, channelDaily, channels, flows } = data
  const rates = [...channels].sort((a, b) => b.conversionRate - a.conversionRate)

  return (
    <div className="flex flex-col gap-4">
      <section aria-label="Key metrics">
        <KpiGrid>
          <KpiCard
            label="Cost per lead"
            value={formatMoney(totals.cpl)}
            delta={percentChange(totals.cpl, previous.cpl)}
            hint={comparisonLabel}
            spark={flows.map((day) => day.cpl)}
            invert
          />
          <KpiCard
            label="Email revenue"
            value={formatMoney(totals.emailRevenue)}
            delta={percentChange(totals.emailRevenue, previous.emailRevenue)}
            hint={comparisonLabel}
            spark={flows.map((day) => day.emailRevenue)}
          />
          <KpiCard
            label="Organic sessions"
            value={formatNumber(totals.organicSessions)}
            delta={percentChange(totals.organicSessions, previous.organicSessions)}
            hint={comparisonLabel}
            spark={flows.map((day) => day.organicSessions)}
          />
          <KpiCard
            label="Paid share of spend"
            value={formatPercent(totals.paidSpendShare)}
            delta={percentChange(totals.paidSpendShare, previous.paidSpendShare)}
            hint={comparisonLabel}
            spark={flows.map((day) => day.paidSpendShare)}
          />
        </KpiGrid>
      </section>

      <ChartCard
        title="Sessions by channel"
        description="Daily visits stacked by channel for the selected range."
        summary={`Stacked sessions by channel for ${rangeLabel}.`}
      >
        <StackedChannelChart data={channelDaily} format={formatNumber} />
      </ChartCard>

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard
          title="Spend share"
          description="Where the sample budget went in this range."
          summary={`Spend share. ${channels.map((channel) => `${channel.channel} ${formatMoney(channel.spend)}`).join(', ')}.`}
        >
          <DonutChart
            data={channels.map((channel) => ({ name: channel.channel, value: channel.spend }))}
            format={formatMoney}
            centerLabel="Spend"
            centerValue={formatMoney(totals.spend)}
          />
        </ChartCard>
        <ChartCard
          title="Lead rate"
          description="Leads divided by sessions for each channel."
          summary={`Lead rate by channel. ${channels.map((channel) => `${channel.channel} ${formatPercent(channel.conversionRate)}`).join(', ')}.`}
        >
          <RateBarChart data={rates} format={(value) => formatPercent(value)} />
        </ChartCard>
      </div>
    </div>
  )
}
