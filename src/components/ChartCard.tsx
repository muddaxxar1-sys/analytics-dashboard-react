import { useId, type ReactNode } from 'react'
import { cn } from '../lib/cn.ts'

type ChartCardProps = {
  title: string
  description: string
  summary: string
  children: ReactNode
  className?: string
}

export function ChartCard({ title, description, summary, children, className }: ChartCardProps) {
  const titleId = useId()
  return (
    <section
      aria-labelledby={titleId}
      className={cn('flex min-w-0 flex-col rounded-2xl border border-line bg-panel p-4 shadow-card sm:p-5', className)}
    >
      <div className="mb-4">
        <h2 id={titleId} className="text-base font-medium text-ink">
          {title}
        </h2>
        <p className="mt-1 text-sm text-muted">{description}</p>
      </div>
      <p className="sr-only">{summary}</p>
      {children}
    </section>
  )
}
