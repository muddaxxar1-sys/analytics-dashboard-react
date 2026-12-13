import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout.tsx'
import { DashboardProvider } from './context/DashboardContext.tsx'
import { ThemeProvider } from './context/ThemeContext.tsx'
import { Audience } from './pages/Audience.tsx'
import { Campaigns } from './pages/Campaigns.tsx'
import { Channels } from './pages/Channels.tsx'
import { Overview } from './pages/Overview.tsx'

const basename = import.meta.env.BASE_URL.replace(/\/$/, '')

export default function App() {
  return (
    <ThemeProvider>
      <DashboardProvider>
        <BrowserRouter basename={basename}>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<Overview />} />
              <Route path="campaigns" element={<Campaigns />} />
              <Route path="channels" element={<Channels />} />
              <Route path="audience" element={<Audience />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </DashboardProvider>
    </ThemeProvider>
  )
}
