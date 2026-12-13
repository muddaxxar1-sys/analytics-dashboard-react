import { useId, useMemo, useState, type ReactNode } from 'react'
import { downloadCsv, toCsv } from '../lib/csv.ts'
import { cn } from '../lib/cn.ts'
import { IconDownload, IconSearch } from './Icons.tsx'

export type Column<T> = {
  id: string
  header: string
  align?: 'left' | 'right'
  firstSort?: 'asc' | 'desc'
  sortValue: (row: T) => string | number | null
  cell: (row: T) => ReactNode
  csv: (row: T) => string | number
}

type SortState = { id: string; dir: 'asc' | 'desc' }

type DataTableProps<T> = {
  rows: T[]
  columns: Array<Column<T>>
  searchText: (row: T) => string
  searchLabel: string
  noun: string
  filename: string
  caption: string
  initialSort: SortState
}

const PAGE_SIZE = 8

function compare(left: string | number | null, right: string | number | null): number {
  if (left == null && right == null) return 0
  if (left == null) return 1
  if (right == null) return -1
  if (typeof left === 'number' && typeof right === 'number') return left - right
  return String(left).localeCompare(String(right), undefined, { numeric: true, sensitivity: 'base' })
}

export function DataTable<T>({
  rows,
  columns,
  searchText,
  searchLabel,
  noun,
  filename,
  caption,
  initialSort,
}: DataTableProps<T>) {
  const searchId = useId()
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<SortState>(initialSort)
  const [page, setPage] = useState(0)

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    const matching = needle ? rows.filter((row) => searchText(row).toLowerCase().includes(needle)) : rows
    const column = columns.find((item) => item.id === sort.id) ?? columns[0]
    if (!column) return matching
    const direction = sort.dir === 'asc' ? 1 : -1
    return [...matching].sort((a, b) => {
      const result = compare(column.sortValue(a), column.sortValue(b))
      if (result === 0) return 0
      if (column.sortValue(a) == null || column.sortValue(b) == null) return result
      return result * direction
    })
  }, [columns, query, rows, searchText, sort.dir, sort.id])

  const [pageEpoch, setPageEpoch] = useState({ query, sortId: sort.id, sortDir: sort.dir, rows })
  if (
    pageEpoch.query !== query ||
    pageEpoch.sortId !== sort.id ||
    pageEpoch.sortDir !== sort.dir ||
    pageEpoch.rows !== rows
  ) {
    setPageEpoch({ query, sortId: sort.id, sortDir: sort.dir, rows })
    setPage(0)
  }

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, pageCount - 1)
  const pageRows = filtered.slice(safePage * PAGE_SIZE, safePage * PAGE_SIZE + PAGE_SIZE)
  const from = filtered.length === 0 ? 0 : safePage * PAGE_SIZE + 1
  const to = Math.min(filtered.length, safePage * PAGE_SIZE + PAGE_SIZE)

  function toggleSort(id: string) {
    const column = columns.find((item) => item.id === id)
    setSort((current) => {
      if (current.id === id) return { id, dir: current.dir === 'asc' ? 'desc' : 'asc' }
      return { id, dir: column?.firstSort ?? 'asc' }
    })
  }

  function exportCsv() {
    const csv = toCsv(
      columns.map((column) => column.header),
      filtered.map((row) => columns.map((column) => column.csv(row))),
    )
    downloadCsv(filename, csv)
  }

  return (
    <div className="rounded-2xl border border-line bg-panel shadow-card">
      <form
        role="search"
        className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row sm:items-center sm:justify-between"
        onSubmit={(event) => event.preventDefault()}
      >
        <div className="relative min-w-0 flex-1">
          <label htmlFor={searchId} className="sr-only">
            {searchLabel}
          </label>
          <IconSearch className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-faint" />
          <input
            id={searchId}
            type="search"
            value={query}
            placeholder={searchLabel}
            onChange={(event) => setQuery(event.target.value)}
            className="w-full rounded-xl border border-line bg-paper py-2 pr-3 pl-10 text-sm text-ink placeholder:text-faint"
          />
        </div>
        <button
          type="button"
          onClick={exportCsv}
          disabled={filtered.length === 0}
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-line px-3 text-sm font-medium text-ink hover:border-teal disabled:cursor-not-allowed disabled:opacity-40"
        >
          <IconDownload />
          Export CSV
          <span className="sr-only">
            , {filtered.length} {noun}
          </span>
        </button>
      </form>

      <p className="px-4 pt-3 text-sm text-muted" aria-live="polite">
        {filtered.length} {noun}
        {query.trim() ? ` matching “${query.trim()}”` : ''}
      </p>

      {filtered.length === 0 ? (
        <div className="px-4 py-14 text-center">
          <p className="font-medium text-ink">No {noun} match that search.</p>
          <button
            type="button"
            onClick={() => setQuery('')}
            className="mt-3 rounded-full bg-ink px-3 py-1.5 text-sm font-medium text-paper"
          >
            Clear search
          </button>
        </div>
      ) : (
        <div className="relative overflow-x-auto px-2 pb-2">
          <p className="px-2 pb-2 text-xs text-faint sm:hidden">Scroll horizontally to see every column.</p>
          <table className="w-full min-w-[56rem] border-separate border-spacing-0 text-sm">
            <caption className="sr-only">{caption}</caption>
            <thead>
              <tr>
                {columns.map((column) => {
                  const active = sort.id === column.id
                  const ariaSort = active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'
                  return (
                    <th
                      key={column.id}
                      scope="col"
                      aria-sort={ariaSort}
                      className={cn('px-3 py-2 font-medium', column.align === 'right' ? 'text-right' : 'text-left')}
                    >
                      <button
                        type="button"
                        onClick={() => toggleSort(column.id)}
                        className={cn(
                          'inline-flex items-center gap-1 rounded-md text-muted hover:text-ink',
                          column.align === 'right' && 'flex-row-reverse',
                        )}
                      >
                        {column.header}
                        <SortGlyph active={active} dir={sort.dir} />
                      </button>
                    </th>
                  )
                })}
              </tr>
            </thead>
            <tbody>
              {pageRows.map((row, index) => (
                <tr key={index} className="border-t border-line">
                  {columns.map((column) => (
                    <td
                      key={column.id}
                      className={cn(
                        'relative border-t border-line px-3 py-3 text-ink',
                        column.align === 'right' && 'text-right tabular-nums',
                      )}
                    >
                      {column.cell(row)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {filtered.length > 0 && (
      <nav aria-label={`${noun} pages`} className="flex flex-col gap-3 border-t border-line px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted">
          Showing {from}–{to} of {filtered.length}
        </p>
        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            onClick={() => setPage((current) => Math.max(0, current - 1))}
            disabled={safePage === 0}
            className="min-h-10 rounded-lg px-3 text-sm font-medium text-ink hover:bg-line/70 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Previous
          </button>
          {Array.from({ length: pageCount }, (_, index) => (
            <button
              key={index}
              type="button"
              aria-label={`Page ${index + 1}`}
              aria-current={index === safePage ? 'page' : undefined}
              onClick={() => setPage(index)}
              className={cn(
                'min-h-10 min-w-10 rounded-lg text-sm font-medium',
                index === safePage ? 'bg-ink text-paper' : 'text-muted hover:bg-line/70',
              )}
            >
              {index + 1}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setPage((current) => Math.min(pageCount - 1, current + 1))}
            disabled={safePage >= pageCount - 1}
            className="min-h-10 rounded-lg px-3 text-sm font-medium text-ink hover:bg-line/70 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </nav>
      )}
    </div>
  )
}

function SortGlyph({ active, dir }: { active: boolean; dir: 'asc' | 'desc' }) {
  return (
    <svg viewBox="0 0 16 16" className={cn('size-3.5', active ? 'text-teal' : 'text-faint')} aria-hidden="true">
      <path
        d="M5 6.5 8 3.5 11 6.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={!active || dir === 'asc' ? 1 : 0.35}
      />
      <path
        d="M5 9.5 8 12.5 11 9.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={!active || dir === 'desc' ? 1 : 0.35}
      />
    </svg>
  )
}
