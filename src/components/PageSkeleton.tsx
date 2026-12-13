function Block({ className }: { className: string }) {
  return <div className={`animate-pulse rounded-lg bg-line ${className}`} />
}

export function PageSkeleton({ charts = 4 }: { charts?: number }) {
  return (
    <div className="flex flex-col gap-4">
      <p className="sr-only">Loading sample figures.</p>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-hidden="true">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="rounded-2xl border border-line bg-panel p-4 shadow-card">
            <Block className="h-4 w-24" />
            <Block className="mt-4 h-8 w-32" />
            <Block className="mt-3 h-3 w-28" />
            <Block className="mt-4 h-8 w-full" />
          </div>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2" aria-hidden="true">
        {Array.from({ length: charts }, (_, index) => (
          <div key={index} className="h-80 rounded-2xl border border-line bg-panel shadow-card">
            <div className="p-5">
              <Block className="h-4 w-32" />
              <Block className="mt-2 h-3 w-56" />
              <Block className="mt-6 h-52 w-full" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
