import { useCallback, useEffect, useRef, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useDashboard } from '../context/dashboard.ts'
import { cn } from '../lib/cn.ts'
import { diffDays, formatRangeLabel } from '../lib/dates.ts'
import { useMediaQuery } from '../lib/useMediaQuery.ts'
import { Sidebar } from './Sidebar.tsx'
import { TopBar } from './TopBar.tsx'

const SIDEBAR_KEY = 'fieldnote-sidebar'

function readCollapsed(): boolean {
  try {
    return localStorage.getItem(SIDEBAR_KEY) === 'collapsed'
  } catch {
    return false
  }
}

export function Layout() {
  const { loading, data, error, rangeLabel, dayCount, start, end } = useDashboard()
  const bannerLabel = error ? rangeLabel : formatRangeLabel(start, end)
  const bannerDays = error ? dayCount : diffDays(start, end) + 1
  const { pathname } = useLocation()
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const [collapsed, setCollapsed] = useState(readCollapsed)
  const [mobileOpen, setMobileOpen] = useState(false)
  const menuButtonRef = useRef<HTMLButtonElement>(null)

  const closeMobile = useCallback(() => {
    setMobileOpen(false)
    menuButtonRef.current?.focus()
  }, [])

  const openMobile = useCallback(() => setMobileOpen(true), [])

  const [seenPath, setSeenPath] = useState(pathname)
  if (pathname !== seenPath) {
    setSeenPath(pathname)
    setMobileOpen(false)
  }

  const [seenDesktop, setSeenDesktop] = useState(isDesktop)
  if (isDesktop !== seenDesktop) {
    setSeenDesktop(isDesktop)
    if (isDesktop) setMobileOpen(false)
  }

  useEffect(() => {
    if (!mobileOpen || isDesktop) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [isDesktop, mobileOpen])

  function toggleCollapse() {
    setCollapsed((current) => {
      const next = !current
      try {
        localStorage.setItem(SIDEBAR_KEY, next ? 'collapsed' : 'expanded')
      } catch {
        /* Ignore private-mode storage failures. */
      }
      return next
    })
  }

  return (
    <div className="flex min-h-svh">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:bg-panel focus:px-3 focus:py-2 focus:text-ink focus:shadow-card"
      >
        Skip to content
      </a>
      {mobileOpen && !isDesktop && (
        <button
          type="button"
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          aria-label="Close menu"
          onClick={closeMobile}
        />
      )}
      <Sidebar collapsed={collapsed} mobileOpen={mobileOpen} onToggleCollapse={toggleCollapse} onClose={closeMobile} />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar mobileOpen={mobileOpen} menuButtonRef={menuButtonRef} onOpenMenu={openMobile} />
        <main id="main" tabIndex={-1} aria-busy={loading} className="min-w-0 flex-1 outline-none">
          <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
            <p className="sr-only" aria-live="polite">
              {loading ? 'Loading sample figures.' : 'Sample figures ready.'}
            </p>
            {error ? (
              <p role="note" className="min-h-20 rounded-2xl border border-down/30 bg-down-soft px-4 py-3 text-sm text-ink">
                Charts are still showing {bannerLabel}. Adjust the custom dates to load a new range.
              </p>
            ) : (
              <p role="note" className="min-h-20 rounded-2xl border border-teal/25 bg-teal-soft px-4 py-3 text-sm leading-6 text-ink">
                <span className="font-medium">Demo workspace.</span> Every figure is fictional and generated in your
                browser for {bannerLabel} ({bannerDays} {bannerDays === 1 ? 'day' : 'days'}). Nothing here is a real
                client report.
              </p>
            )}
            <div className={cn(loading && data ? 'opacity-60 transition-opacity' : undefined)}>
              <Outlet />
            </div>
            <footer className="border-t border-line pt-4 text-sm text-muted">
              Fieldnote is a portfolio demo by Muddassar Raza. Campaign names and metrics are fictional and generated
              locally.{' '}
              <a
                className="font-medium text-teal underline decoration-teal/40 underline-offset-2 hover:decoration-teal"
                href="https://github.com/muddaxxar1-sys/analytics-dashboard-react"
              >
                View the source
              </a>
              .
            </footer>
          </div>
        </main>
      </div>
    </div>
  )
}
