import { useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import Header from './Header'
import Footer from './Footer'
import WhatsAppFloat from './WhatsAppFloat'

const THEME_KEY = 'alixco-theme'

function lireThemeInitial() {
  try {
    const saved = localStorage.getItem(THEME_KEY)
    if (saved === 'dark') return true
    if (saved === 'light') return false
  } catch {}
  return false
}

export default function PublicLayout() {
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const dark = lireThemeInitial()
    document.documentElement.classList.toggle('dark', dark)
    return dark
  })

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDarkMode)
    try {
      localStorage.setItem(THEME_KEY, isDarkMode ? 'dark' : 'light')
    } catch {}
  }, [isDarkMode])

  const toggleDarkMode = () => setIsDarkMode((prev) => !prev)

  return (
    <div className="min-h-screen bg-beige-sable text-vert-profond transition-colors duration-300 dark:bg-[#111A15] dark:text-[#F4F1EA]">
      <Header isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />
      <main className="min-h-screen overflow-x-hidden bg-beige-sable pt-[4.5rem] sm:pt-20 transition-colors duration-300 dark:bg-[#111A15]">
        <Outlet />
      </main>
      <WhatsAppFloat />
      <Footer />
    </div>
  )
}