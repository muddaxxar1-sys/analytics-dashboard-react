import { useTheme } from '../context/theme.ts'
import { IconMoon, IconSun } from './Icons.tsx'

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()
  const isDark = theme === 'dark'
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-pressed={isDark}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className="inline-flex size-10 items-center justify-center rounded-full border border-line bg-panel text-ink shadow-card hover:border-teal"
    >
      {isDark ? <IconSun /> : <IconMoon />}
    </button>
  )
}
