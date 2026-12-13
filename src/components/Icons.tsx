import type { ReactNode } from 'react'
import { cn } from '../lib/cn.ts'

type IconProps = { className?: string }

function Svg({ className, children }: IconProps & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={cn('size-5 shrink-0', className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

export function Mark({ className }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" className={cn('size-9 shrink-0', className)} aria-hidden="true">
      <rect width="32" height="32" rx="9" className="fill-teal" />
      <path
        d="M8 23V15.5M8 23h5M14.2 23V12M14.2 23h5.2M20.8 23V8.5"
        fill="none"
        stroke="#f6f1e7"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function IconOverview({ className }: IconProps) {
  return (
    <Svg className={className}>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
    </Svg>
  )
}

export function IconCampaigns({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M4 10.5v3a2 2 0 0 0 2 2h1.2L14 20.5v-13L7.2 8.5H6a2 2 0 0 0-2 2Z" />
      <path d="M16.5 9.5a4.5 4.5 0 0 1 0 5" />
      <path d="M18.8 7a8 8 0 0 1 0 10" />
    </Svg>
  )
}

export function IconChannels({ className }: IconProps) {
  return (
    <Svg className={className}>
      <circle cx="6" cy="12" r="2.25" />
      <circle cx="18" cy="6.5" r="2.25" />
      <circle cx="18" cy="17.5" r="2.25" />
      <path d="M8.1 11.2 15.8 7.6M8.2 13.1l7.5 3.4" />
    </Svg>
  )
}

export function IconAudience({ className }: IconProps) {
  return (
    <Svg className={className}>
      <circle cx="9" cy="9" r="2.4" />
      <circle cx="16.5" cy="9.5" r="2" />
      <path d="M4.8 18.5c.6-2.4 2.4-3.7 4.2-3.7s3.6 1.3 4.2 3.7" />
      <path d="M13.2 14.9c.8-.5 1.8-.8 2.8-.7 1.6.1 2.9 1.2 3.4 3.3" />
    </Svg>
  )
}

export function IconMenu({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </Svg>
  )
}

export function IconClose({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M6 6l12 12M18 6 6 18" />
    </Svg>
  )
}

export function IconSun({ className }: IconProps) {
  return (
    <Svg className={className}>
      <circle cx="12" cy="12" r="3.25" />
      <path d="M12 3.5v1.8M12 18.7v1.8M3.5 12h1.8M18.7 12h1.8M6 6l1.3 1.3M16.7 16.7 18 18M18 6l-1.3 1.3M7.3 16.7 6 18" />
    </Svg>
  )
}

export function IconMoon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M15.5 4.8A7.2 7.2 0 1 0 19.2 15 5.6 5.6 0 0 1 15.5 4.8Z" />
    </Svg>
  )
}

export function IconPanel({ className }: IconProps) {
  return (
    <Svg className={className}>
      <rect x="4" y="4.5" width="16" height="15" rx="2" />
      <path d="M9 4.5v15" />
    </Svg>
  )
}

export function IconSearch({ className }: IconProps) {
  return (
    <Svg className={className}>
      <circle cx="11" cy="11" r="5.25" />
      <path d="M15.2 15.2 19 19" />
    </Svg>
  )
}

export function IconDownload({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M12 4.5v10" />
      <path d="M8.2 11.2 12 15l3.8-3.8" />
      <path d="M5 19.5h14" />
    </Svg>
  )
}

export function IconArrow({ className, direction }: IconProps & { direction: 'up' | 'down' }) {
  return (
    <Svg className={className}>
      {direction === 'up' ? <path d="M12 18V6M7.5 10.5 12 6l4.5 4.5" /> : <path d="M12 6v12M7.5 13.5 12 18l4.5-4.5" />}
    </Svg>
  )
}
