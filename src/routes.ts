export type AppRoute = {
  to: string
  label: string
  description: string
}

const overview: AppRoute = {
  to: '/',
  label: 'Overview',
  description: 'Revenue, demand, and mix for the sample workspace.',
}

export const ROUTES: AppRoute[] = [
  overview,
  {
    to: '/campaigns',
    label: 'Campaigns',
    description: 'Spend, return, and lead cost for fictional campaigns.',
  },
  {
    to: '/channels',
    label: 'Channels',
    description: 'How paid and owned channels contribute in this range.',
  },
  {
    to: '/audience',
    label: 'Audience',
    description: 'Visitors, devices, regions, and landing pages.',
  },
]

export function routeFor(pathname: string): AppRoute {
  const match = ROUTES.find((route) => {
    if (route.to === '/') return pathname === '/'
    return pathname === route.to || pathname.startsWith(`${route.to}/`)
  })
  return match ?? overview
}
