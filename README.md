# Fieldnote

A portfolio marketing-analytics dashboard by **Muddassar Raza**. It is a front-end demo: every campaign, channel, and figure is fictional and generated in the browser. Nothing in the UI is a client report or a metric about the author.

**Live demo:** [muddaxxar1-sys.github.io/analytics-dashboard-react](https://muddaxxar1-sys.github.io/analytics-dashboard-react/)

[![Live demo](https://img.shields.io/badge/live%20demo-GitHub%20Pages-0c6e58)](https://muddaxxar1-sys.github.io/analytics-dashboard-react/)
![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Recharts](https://img.shields.io/badge/Recharts-3-E57373)
![License](https://img.shields.io/badge/license-MIT-22c55e)

## Features

- Collapsible sidebar on desktop and a focus-trapped drawer on small screens
- KPI cards with period-over-period trend pills and sparklines
- Area, line, bar, and donut charts that follow the active date range
- Presets for 7, 30, and 90 days, plus a custom range (up to 180 days)
- Seeded local data so the same range always draws the same sample figures
- Sortable, searchable, paginated tables with CSV export of the filtered rows
- Light and dark themes, persisted in `localStorage`, with the system theme as the default until you choose
- Loading bar, dimmed content, and skeleton placeholders while a range is applied
- Responsive layout, skip link, visible focus, and text alternatives for the charts

## Run locally

Node.js 22 or newer.

```bash
git clone https://github.com/muddaxxar1-sys/analytics-dashboard-react.git
cd analytics-dashboard-react
npm install
npm run dev
```

Open [http://localhost:5173/analytics-dashboard-react/](http://localhost:5173/analytics-dashboard-react/). The dev server uses the same base path as GitHub Pages.

```bash
npm run build    # typecheck, production bundle, and Pages SPA fallback
npm run preview  # serve the production build
npm run lint
```

## Project structure

```text
.
├── .github/workflows/pages.yml   # build and deploy to GitHub Pages
├── public/favicon.svg
├── scripts/spa-fallback.js       # copies dist/index.html to dist/404.html
├── src
│   ├── components                # shell, charts, table, KPI cards
│   ├── context                   # theme and dashboard state
│   ├── data/generate.ts          # seeded fictional series
│   ├── lib                       # dates, formatting, CSV, PRNG
│   ├── pages                     # Overview, Campaigns, Channels, Audience
│   ├── App.tsx
│   └── main.tsx
├── index.html
├── LICENSE
└── vite.config.ts                # base: /analytics-dashboard-react/
```

## Deployment

Pushes to `main` run [`.github/workflows/pages.yml`](.github/workflows/pages.yml). The workflow installs dependencies, runs `npm run build`, and deploys `dist` with GitHub's Pages actions.

Vite is configured with `base: '/analytics-dashboard-react/'`, which matches the project site URL. Client-side routes such as `/campaigns` need a fallback file, so the build copies `index.html` to `404.html`. GitHub Pages serves that file for unknown paths and React Router takes over.

The repository owner still has to point Pages at the workflow once:

1. Open **Settings → Pages**.
2. Under **Build and deployment**, set **Source** to **GitHub Actions**.

The first run creates the `github-pages` environment. If the environment asks for approval, approve it. After a green deploy, the site is at the live demo link above.

## Data

Figures are produced by a seeded generator in `src/data/generate.ts`. Changing the date range rebuilds the series, the prior-period comparison, and the tables. Campaign names (Cedar launch, Harbor lookbook, and the rest) are sample labels for the demo workspace. They are not clients, and the totals are not measurements of a real business.

## License

[MIT](LICENSE) © 2026 Muddassar Raza
