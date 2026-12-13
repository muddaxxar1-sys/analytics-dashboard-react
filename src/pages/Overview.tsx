import { ChartCard } from '../components/ChartCard.tsx'
import { CampaignBarChart, DonutChart, RevenueAreaChart, SessionsLineChart } from '../components/Charts.tsx'
import { KpiCard, KpiGrid } from '../components/KpiCard.tsx'
import { PageSkeleton } from '../components/PageSkeleton.tsx'
import { useDashboard } from '../context/dashboard.ts'
import { formatMoney, formatNumber, formatPercent, formatRoas, percentChange } from '../lib/format.ts'

export function Overview() {
  const { data, comparisonLabel, rangeLabel } = useDashboard()
  if (!data) return <PageSkeleton charts={4} />

  const { totals, previous, daily, channels, campaigns } = data
  const top = [...campaigns].sort((a, b) => b.revenue - a.revenue).slice(0, 8)
  const last = daily[daily.length - 1]
  const revenueSummary = last
    ? `Revenue for ${rangeLabel}. The latest day is ${formatMoney(last.revenue)}. A dashed series shows the previous period.`
    : 'Revenue chart.'
  const sessionSummary = last
    ? `Sessions for ${rangeLabel}. The latest day is ${formatNumber(last.sessions)}.`
    : 'Sessions chart.'

  return (
    <div className="flex flex-col gap-4">
      <section aria-label="Key metrics">
        <KpiGrid>
          <KpiCard
            label="Revenue"
            value={formatMoney(totals.revenue)}
            delta={percentChange(totals.revenue, previous.revenue)}
            hint={comparisonLabel}
            spark={daily.map((day) => day.revenue)}
          />
          <KpiCard
            label="Leads"
            value={formatNumber(totals.leads)}
            delta={percentChange(totals.leads, previous.leads)}
            hint={comparisonLabel}
            spark={daily.map((day) => day.leads)}
          />
          <KpiCard
            label="Lead rate"
            value={formatPercent(totals.conversionRate)}
            delta={percentChange(totals.conversionRate, previous.conversionRate)}
            hint={comparisonLabel}
            spark={daily.map((day) => (day.sessions ? day.leads / day.sessions : 0))}
          />
          <KpiCard
            label="Blended ROAS"
            value={formatRoas(totals.roas)}
            delta={percentChange(totals.roas, previous.roas)}
            hint={comparisonLabel}
            spark={daily.map((day) => (day.spend ? day.revenue / day.spend : 0))}
          />
        </KpiGrid>
      </section>

      <div className="grid gap-4 xl:grid-cols-5">
        <ChartCard
          className="xl:col-span-3"
          title="Revenue"
          description="Daily revenue against the previous period of the same length."
          summary={revenueSummary}
        >
          <RevenueAreaChart data={daily} format={formatMoney} syncId="overview" />
        </ChartCard>
        <ChartCard
          className="xl:col-span-2"
          title="Channel mix"
          description="Share of revenue across the six sample channels."
          summary={`Revenue mix. ${channels.map((channel) => `${channel.channel} ${formatMoney(channel.revenue)}`).join(', ')}.`}
        >
          <DonutChart
            data={channels.map((channel) => ({ name: channel.channel, value: channel.revenue }))}
            format={formatMoney}
            centerLabel="Revenue"
            centerValue={formatMoney(totals.revenue)}
          />
        </ChartCard>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard
          title="Sessions"
          description="Visits per day. The dashed line is the prior window."
          summary={sessionSummary}
        >
          <SessionsLineChart data={daily} format={formatNumber} syncId="overview" />
        </ChartCard>
        <ChartCard
          title="Top campaigns"
          description="Eight fictional campaigns with the highest revenue in this range."
          summary={`Top campaigns by revenue: ${top.map((row) => `${row.name} ${formatMoney(row.revenue)}`).join(', ')}.`}
        >
          <CampaignBarChart
            data={top}
            format={formatMoney}
            series={[{ key: 'revenue', name: 'Revenue', color: 'var(--series-1)' }]}
          />
        </ChartCard>
      </div>
    </div>
  )
}
