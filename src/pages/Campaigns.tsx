import { useMemo } from 'react'
import { ChartCard } from '../components/ChartCard.tsx'
import { CampaignBarChart } from '../components/Charts.tsx'
import { DataTable, type Column } from '../components/DataTable.tsx'
import { KpiCard, KpiGrid } from '../components/KpiCard.tsx'
import { PageSkeleton } from '../components/PageSkeleton.tsx'
import { Trend } from '../components/Trend.tsx'
import { useDashboard } from '../context/dashboard.ts'
import { formatMoney, formatNumber, formatRoas, percentChange } from '../lib/format.ts'
import type { CampaignRow, CampaignStatus } from '../types.ts'

const STATUS_CLASS: Record<CampaignStatus, string> = {
  Active: 'bg-up-soft text-up',
  Paused: 'bg-line text-ink',
  Ended: 'bg-down-soft text-down',
}

function dash(value: string | null): string {
  return value ?? '—'
}

export function Campaigns() {
  const { data, comparisonLabel } = useDashboard()
  const columns = useMemo<Array<Column<CampaignRow>>>(
    () => [
      {
        id: 'name',
        header: 'Campaign',
        sortValue: (row) => row.name,
        cell: (row) => <span className="font-medium">{row.name}</span>,
        csv: (row) => row.name,
      },
      {
        id: 'channel',
        header: 'Channel',
        sortValue: (row) => row.channel,
        cell: (row) => row.channel,
        csv: (row) => row.channel,
      },
      {
        id: 'status',
        header: 'Status',
        sortValue: (row) => row.status,
        cell: (row) => (
          <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_CLASS[row.status]}`}>
            {row.status}
          </span>
        ),
        csv: (row) => row.status,
      },
      {
        id: 'spend',
        header: 'Spend',
        align: 'right',
        firstSort: 'desc',
        sortValue: (row) => row.spend,
        cell: (row) => formatMoney(row.spend),
        csv: (row) => row.spend.toFixed(2),
      },
      {
        id: 'revenue',
        header: 'Revenue',
        align: 'right',
        firstSort: 'desc',
        sortValue: (row) => row.revenue,
        cell: (row) => formatMoney(row.revenue),
        csv: (row) => row.revenue.toFixed(2),
      },
      {
        id: 'change',
        header: 'Change',
        align: 'right',
        firstSort: 'desc',
        sortValue: (row) => row.revenueChange,
        cell: (row) => <Trend delta={row.revenueChange} compact />,
        csv: (row) => (row.revenueChange == null ? '' : row.revenueChange.toFixed(4)),
      },
      {
        id: 'leads',
        header: 'Leads',
        align: 'right',
        firstSort: 'desc',
        sortValue: (row) => row.leads,
        cell: (row) => formatNumber(row.leads),
        csv: (row) => row.leads,
      },
      {
        id: 'cpl',
        header: 'CPL',
        align: 'right',
        firstSort: 'asc',
        sortValue: (row) => row.cpl,
        cell: (row) => dash(row.cpl == null ? null : formatMoney(row.cpl)),
        csv: (row) => (row.cpl == null ? '' : row.cpl.toFixed(2)),
      },
      {
        id: 'roas',
        header: 'ROAS',
        align: 'right',
        firstSort: 'desc',
        sortValue: (row) => row.roas,
        cell: (row) => dash(row.roas == null ? null : formatRoas(row.roas)),
        csv: (row) => (row.roas == null ? '' : row.roas.toFixed(2)),
      },
    ],
    [],
  )

  if (!data) return <PageSkeleton charts={2} />

  const { totals, previous, daily, campaigns } = data
  const top = [...campaigns].sort((a, b) => b.revenue - a.revenue).slice(0, 8)

  return (
    <div className="flex flex-col gap-4">
      <section aria-label="Key metrics">
        <KpiGrid>
          <KpiCard
            label="Spend"
            value={formatMoney(totals.spend)}
            delta={percentChange(totals.spend, previous.spend)}
            hint={comparisonLabel}
            spark={daily.map((day) => day.spend)}
            invert
          />
          <KpiCard
            label="Revenue"
            value={formatMoney(totals.revenue)}
            delta={percentChange(totals.revenue, previous.revenue)}
            hint={comparisonLabel}
            spark={daily.map((day) => day.revenue)}
          />
          <KpiCard
            label="Cost per lead"
            value={formatMoney(totals.cpl)}
            delta={percentChange(totals.cpl, previous.cpl)}
            hint={comparisonLabel}
            spark={daily.map((day) => (day.leads ? day.spend / day.leads : 0))}
            invert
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

      <ChartCard
        title="Spend and revenue"
        description="The eight fictional campaigns with the highest revenue. Names are sample labels, not clients."
        summary={`Highest revenue campaigns: ${top.map((row) => `${row.name}, revenue ${formatMoney(row.revenue)}, spend ${formatMoney(row.spend)}`).join('. ')}.`}
      >
        <CampaignBarChart
          data={top}
          format={formatMoney}
          series={[
            { key: 'spend', name: 'Spend', color: 'var(--series-2)' },
            { key: 'revenue', name: 'Revenue', color: 'var(--series-1)' },
          ]}
        />
      </ChartCard>

      <section aria-labelledby="campaign-table-heading" className="flex flex-col gap-3">
        <div>
          <h2 id="campaign-table-heading" className="text-base font-medium text-ink">
            All campaigns
          </h2>
          <p className="mt-1 text-sm text-muted">
            Search by name, channel, or status. Sort any column. Export includes every row that matches the search, in
            the current sort order.
          </p>
        </div>
        <DataTable
          rows={campaigns}
          columns={columns}
          searchText={(row) => `${row.name} ${row.channel} ${row.status}`}
          searchLabel="Search campaigns"
          noun="campaigns"
          filename="fieldnote-campaigns.csv"
          caption="Fictional campaigns for the selected date range"
          initialSort={{ id: 'revenue', dir: 'desc' }}
        />
      </section>
    </div>
  )
}
