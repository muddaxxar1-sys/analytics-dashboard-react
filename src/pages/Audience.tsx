import { useMemo } from 'react'
import { ChartCard } from '../components/ChartCard.tsx'
import { AudienceLineChart, DonutChart, RegionBarChart } from '../components/Charts.tsx'
import { DataTable, type Column } from '../components/DataTable.tsx'
import { KpiCard, KpiGrid } from '../components/KpiCard.tsx'
import { PageSkeleton } from '../components/PageSkeleton.tsx'
import { useDashboard } from '../context/dashboard.ts'
import { formatNumber, formatPercent, percentChange } from '../lib/format.ts'
import type { PageRow } from '../types.ts'

export function Audience() {
  const { data, comparisonLabel, rangeLabel } = useDashboard()
  const columns = useMemo<Array<Column<PageRow>>>(
    () => [
      {
        id: 'path',
        header: 'Landing page',
        sortValue: (row) => row.path,
        cell: (row) => <span className="font-medium">{row.path}</span>,
        csv: (row) => row.path,
      },
      {
        id: 'sessions',
        header: 'Sessions',
        align: 'right',
        firstSort: 'desc',
        sortValue: (row) => row.sessions,
        cell: (row) => formatNumber(row.sessions),
        csv: (row) => row.sessions,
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
        id: 'bounce',
        header: 'Bounce rate',
        align: 'right',
        firstSort: 'asc',
        sortValue: (row) => row.bounceRate,
        cell: (row) => formatPercent(row.bounceRate),
        csv: (row) => row.bounceRate.toFixed(4),
      },
      {
        id: 'leadRate',
        header: 'Lead rate',
        align: 'right',
        firstSort: 'desc',
        sortValue: (row) => row.leadRate,
        cell: (row) => formatPercent(row.leadRate),
        csv: (row) => row.leadRate.toFixed(4),
      },
    ],
    [],
  )

  if (!data) return <PageSkeleton charts={3} />

  const { totals, previous, audience, devices, regions, pages } = data

  return (
    <div className="flex flex-col gap-4">
      <section aria-label="Key metrics">
        <KpiGrid>
          <KpiCard
            label="Sessions"
            value={formatNumber(totals.sessions)}
            delta={percentChange(totals.sessions, previous.sessions)}
            hint={comparisonLabel}
            spark={audience.map((day) => day.newVisitors + day.returning)}
          />
          <KpiCard
            label="New visitors"
            value={formatNumber(totals.newVisitors)}
            delta={percentChange(totals.newVisitors, previous.newVisitors)}
            hint={comparisonLabel}
            spark={audience.map((day) => day.newVisitors)}
          />
          <KpiCard
            label="Returning share"
            value={formatPercent(totals.returningShare)}
            delta={percentChange(totals.returningShare, previous.returningShare)}
            hint={comparisonLabel}
            spark={audience.map((day) => {
              const total = day.newVisitors + day.returning
              return total ? day.returning / total : 0
            })}
          />
          <KpiCard
            label="Bounce rate"
            value={formatPercent(totals.bounceRate)}
            delta={percentChange(totals.bounceRate, previous.bounceRate)}
            hint={comparisonLabel}
            spark={audience.map((day) => day.bounceRate)}
            invert
          />
        </KpiGrid>
      </section>

      <ChartCard
        title="New and returning"
        description="How the sample audience splits across the selected days."
        summary={`New and returning visitors for ${rangeLabel}.`}
      >
        <AudienceLineChart data={audience} format={formatNumber} />
      </ChartCard>

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard
          title="Regions"
          description="Sample geographic buckets. These are not a real account's locations."
          summary={`Sessions by region. ${regions.map((region) => `${region.name} ${formatNumber(region.value)}`).join(', ')}.`}
        >
          <RegionBarChart data={regions} format={formatNumber} />
        </ChartCard>
        <ChartCard
          title="Devices"
          description="Share of sessions by device class."
          summary={`Device mix. ${devices.map((device) => `${device.name} ${formatNumber(device.value)}`).join(', ')}.`}
        >
          <DonutChart
            data={devices}
            format={formatNumber}
            centerLabel="Sessions"
            centerValue={formatNumber(totals.sessions)}
          />
        </ChartCard>
      </div>

      <section aria-labelledby="pages-heading" className="flex flex-col gap-3">
        <div>
          <h2 id="pages-heading" className="text-base font-medium text-ink">
            Landing pages
          </h2>
          <p className="mt-1 text-sm text-muted">
            Fictional paths for the sample product. Pages per session this range:{' '}
            <span className="font-medium text-ink tabular-nums">{totals.pagesPerSession.toFixed(2)}</span>.
          </p>
        </div>
        <DataTable
          rows={pages}
          columns={columns}
          searchText={(row) => row.path}
          searchLabel="Search landing pages"
          noun="pages"
          filename="fieldnote-pages.csv"
          caption="Fictional landing pages for the selected date range"
          initialSort={{ id: 'sessions', dir: 'desc' }}
        />
      </section>
    </div>
  )
}
