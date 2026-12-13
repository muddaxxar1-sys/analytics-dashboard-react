import { useEffect, type RefObject } from 'react'
import { useLocation } from 'react-router-dom'
import { useDashboard } from '../context/dashboard.ts'
import { routeFor } from '../routes.ts'
import { DateRangeFilter } from './DateRangeFilter.tsx'
import { IconMenu } from './Icons.tsx'
import { ThemeToggle } from './ThemeToggle.tsx'

type TopBarProps = {
  mobileOpen: boolean
  menuButtonRef: RefObject<HTMLButtonElement | null>
  onOpenMenu: () => void
}

export function TopBar({ mobileOpen, menuButtonRef, onOpenMenu }: TopBarProps) {
  const { pathname } = useLocation()
  const { loading } = useDashboard()
  const route = routeFor(pathname)

  useEffect(() => {
    document.title = `Fieldnote — ${route.label}`
  }, [route.label])

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-paper/90 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:px-8">
        <div className="flex min-w-0 items-center gap-3 lg:flex-1">
          <button
            ref={menuButtonRef}
            type="button"
            className="inline-flex size-10 items-center justify-center rounded-xl border border-line bg-panel text-ink lg:hidden"
            aria-label="Open menu"
            aria-expanded={mobileOpen}
            aria-controls="app-sidebar"
            onClick={onOpenMenu}
          >
            <IconMenu />
          </button>
          <div className="min-w-0">
            <p className="text-[11px] tracking-[0.16em] text-muted uppercase">Sample workspace</p>
            <h1 className="truncate font-serif text-3xl leading-none tracking-tight text-ink">{route.label}</h1>
            <p className="mt-1 hidden text-sm text-muted sm:block">{route.description}</p>
          </div>
        </div>
        <div className="flex items-start justify-between gap-3 sm:justify-end">
          <DateRangeFilter />
          <ThemeToggle />
        </div>
      </div>
      {loading && (
        <div className="h-0.5 overflow-hidden bg-teal-soft" aria-hidden="true">
          <div className="loading-bar h-full bg-teal" />
        </div>
      )}
    </header>
  )
}
