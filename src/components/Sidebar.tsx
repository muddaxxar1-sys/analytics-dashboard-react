import { useEffect, useRef } from 'react'
import { NavLink } from 'react-router-dom'
import { cn } from '../lib/cn.ts'
import { useMediaQuery } from '../lib/useMediaQuery.ts'
import { ROUTES } from '../routes.ts'
import { IconAudience, IconCampaigns, IconChannels, IconClose, IconOverview, IconPanel, Mark } from './Icons.tsx'

const ICONS = {
  Overview: IconOverview,
  Campaigns: IconCampaigns,
  Channels: IconChannels,
  Audience: IconAudience,
} as const

type SidebarProps = {
  collapsed: boolean
  mobileOpen: boolean
  onToggleCollapse: () => void
  onClose: () => void
}

export function Sidebar({ collapsed, mobileOpen, onToggleCollapse, onClose }: SidebarProps) {
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const iconOnly = isDesktop && collapsed
  const sidebarRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (!mobileOpen || isDesktop) return
    const root = sidebarRef.current
    if (!root) return

    const focusable = () =>
      [...root.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')].filter((el) => el.tabIndex !== -1)

    focusable()[0]?.focus()

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }
      if (event.key !== 'Tab') return
      const items = focusable()
      const first = items[0]
      const last = items[items.length - 1]
      if (!first || !last) return
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [isDesktop, mobileOpen, onClose])

  return (
    <aside
      ref={sidebarRef}
      id="app-sidebar"
      aria-label="Primary"
      aria-hidden={!isDesktop && !mobileOpen ? true : undefined}
      inert={!isDesktop && !mobileOpen ? true : undefined}
      className={cn(
        'fixed inset-y-0 left-0 z-40 flex h-svh w-64 shrink-0 flex-col border-r border-line bg-sidebar transition-[transform,width] duration-200',
        'lg:sticky lg:top-0 lg:translate-x-0',
        iconOnly ? 'lg:w-[4.5rem]' : 'lg:w-64',
        mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
      )}
    >
      <div className={cn('flex items-center gap-2 px-3 py-4', iconOnly && 'lg:justify-center lg:px-2')}>
        <NavLink to="/" end aria-label="Fieldnote home" className="flex min-w-0 items-center gap-3 rounded-xl">
          <Mark />
          <span className={iconOnly ? 'sr-only' : 'min-w-0'}>
            <span className="block font-serif text-xl leading-none text-ink">Fieldnote</span>
            <span className="mt-1 block text-[11px] tracking-[0.16em] text-muted uppercase">Sample data</span>
          </span>
        </NavLink>
        <button
          type="button"
          className="ml-auto inline-flex size-10 items-center justify-center rounded-xl text-muted hover:bg-panel hover:text-ink lg:hidden"
          onClick={onClose}
        >
          <IconClose />
          <span className="sr-only">Close menu</span>
        </button>
      </div>

      <nav aria-label="Sections" className="flex flex-1 flex-col gap-1 overflow-y-auto px-3">
        {ROUTES.map((route) => {
          const Icon = ICONS[route.label as keyof typeof ICONS]
          return (
            <NavLink
              key={route.to}
              to={route.to}
              end={route.to === '/'}
              title={iconOnly ? route.label : undefined}
              onClick={() => {
                if (!isDesktop) document.getElementById('main')?.focus()
              }}
              className={({ isActive }) =>
                cn(
                  'relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium',
                  isActive ? 'bg-panel text-ink shadow-card' : 'text-muted hover:bg-panel/70 hover:text-ink',
                  iconOnly && 'lg:justify-center lg:px-0',
                )
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute top-1/2 left-0 h-5 w-0.5 -translate-y-1/2 rounded-full bg-teal" aria-hidden="true" />
                  )}
                  <Icon />
                  <span className={iconOnly ? 'sr-only' : 'truncate'}>{route.label}</span>
                </>
              )}
            </NavLink>
          )
        })}
      </nav>

      <div className="px-3 py-3">
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-expanded={!iconOnly}
          aria-controls="app-sidebar"
          className={cn(
            'hidden w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-muted hover:bg-panel/80 hover:text-ink lg:flex',
            iconOnly && 'lg:justify-center lg:px-0',
          )}
        >
          <IconPanel className={iconOnly ? 'rotate-180' : undefined} />
          <span className={iconOnly ? 'sr-only' : ''}>{iconOnly ? 'Expand sidebar' : 'Collapse sidebar'}</span>
        </button>
      </div>
    </aside>
  )
}
