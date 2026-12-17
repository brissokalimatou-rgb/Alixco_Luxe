import { useEffect, useState } from 'react'
import { Moon, Sun } from 'lucide-react'

const THEME_KEY = 'alixco-theme'

function lireThemeSombre() {
  try {
    const saved = localStorage.getItem(THEME_KEY)
    if (saved === 'dark') return true
    if (saved === 'light') return false
  } catch {}
  return document.documentElement.classList.contains('dark')
}

export default function AdminThemeToggle({ className = '' }) {
  const [isDark, setIsDark] = useState(() => {
    const dark = lireThemeSombre()
    document.documentElement.classList.toggle('dark', dark)
    return dark
  })

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark)
    try { localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light') } catch {}
  }, [isDark])

  return (
    <button
      type="button"
      onClick={() => setIsDark((v) => !v)}
      aria-label={isDark ? 'Passer en mode clair' : 'Passer en mode sombre'}
      className={'inline-flex h-10 w-10 items-center justify-center rounded-xl border border-forest/10 bg-white text-forest transition hover:border-gold/40 hover:text-gold dark:border-white/10 dark:bg-[#18241D] dark:text-[#F4F1EA] ' + className}
    >
      {isDark ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
    </button>
  )
}
