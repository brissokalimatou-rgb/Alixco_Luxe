import { Moon, Sun } from 'lucide-react'

const THEME_KEY = 'alixco-theme'

export function appliquerThemeSombre(isDark) {
  document.documentElement.classList.toggle('dark', isDark)
  try {
    localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light')
  } catch {}
}

export function lireThemeSombre() {
  try {
    const saved = localStorage.getItem(THEME_KEY)
    if (saved === 'dark') return true
    if (saved === 'light') return false
  } catch {}
  return document.documentElement.classList.contains('dark')
}

export default function ThemeToggle({ isDarkMode, toggleDarkMode, className = '' }) {
  return (
    <button
      type="button"
      onClick={toggleDarkMode}
      aria-label={isDarkMode ? 'Passer en mode clair' : 'Passer en mode sombre'}
      className={`flex h-8 w-14 shrink-0 cursor-pointer items-center rounded-full border border-white/15 bg-white/10 transition-colors duration-300 hover:bg-white/20 dark:border-[#C59B27]/25 ${className}`}
    >
      <span
        className={`flex h-6 w-6 items-center justify-center rounded-full shadow transition-transform duration-300 ${
          isDarkMode ? 'translate-x-7 bg-beige-sable' : 'translate-x-1 bg-gold'
        }`}
      >
        {isDarkMode ? <Moon className="h-3.5 w-3.5 text-forest" /> : <Sun className="h-3.5 w-3.5 text-white" />}
      </span>
    </button>
  )
}
