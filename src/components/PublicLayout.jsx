import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Header from './Header'
import Footer from './Footer'
import WhatsAppFloat from './WhatsAppFloat'

const THEME_KEY = 'alixco-theme'
const TOP_BANNER_TEXT = 'Gravure laser & personnalisation sur mesure — cadeaux uniques, faits pour durer — livraison partout au Bénin'

function lireThemeInitial() {
  try {
    const saved = localStorage.getItem(THEME_KEY)
    if (saved === 'dark') return true
    if (saved === 'light') return false
  } catch {}
  return false
}

export default function PublicLayout() {
  const { pathname } = useLocation()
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
  const commandeEnCours = pathname === '/personnaliser' || pathname.startsWith('/personnaliser/')

  return (
    <div className="min-h-screen bg-beige-sable text-vert-profond transition-colors duration-300 dark:bg-[#111A15] dark:text-[#F4F1EA]">
      <div className="sticky top-0 z-50">
        <Header isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />
        <div className="overflow-hidden border-b border-[#C59B27]/25 bg-[#233329] text-[#FAF8F5] dark:border-[#C59B27]/20 dark:bg-[#141A17]">
          <div className="banner-marquee">
            <div className="banner-marquee-track items-center py-2 sm:py-2.5">
              <p className="flex min-w-full shrink-0 items-center justify-around whitespace-nowrap px-4 font-body text-[10px] font-medium uppercase tracking-[0.14em] text-[#FAF8F5]/92 sm:text-[11px] sm:tracking-[0.24em]">
                <span className="inline-flex items-center gap-4 px-6"><span className="text-[#C59B27]" aria-hidden="true">✦</span><span>{TOP_BANNER_TEXT}</span><span className="text-[#C59B27]" aria-hidden="true">✦</span></span>
                <span className="inline-flex items-center gap-4 px-6"><span className="text-[#C59B27]" aria-hidden="true">✦</span><span>{TOP_BANNER_TEXT}</span><span className="text-[#C59B27]" aria-hidden="true">✦</span></span>
              </p>
              <p aria-hidden="true" className="flex min-w-full shrink-0 items-center justify-around whitespace-nowrap px-4 font-body text-[10px] font-medium uppercase tracking-[0.14em] text-[#FAF8F5]/92 sm:text-[11px] sm:tracking-[0.24em]">
                <span className="inline-flex items-center gap-4 px-6"><span className="text-[#C59B27]" aria-hidden="true">✦</span><span>{TOP_BANNER_TEXT}</span><span className="text-[#C59B27]" aria-hidden="true">✦</span></span>
                <span className="inline-flex items-center gap-4 px-6"><span className="text-[#C59B27]" aria-hidden="true">✦</span><span>{TOP_BANNER_TEXT}</span><span className="text-[#C59B27]" aria-hidden="true">✦</span></span>
              </p>
            </div>
          </div>
        </div>
      </div>
      <main className="min-h-screen overflow-x-clip bg-beige-sable transition-colors duration-300 dark:bg-[#111A15]">
        <Outlet />
      </main>
      <WhatsAppFloat className={commandeEnCours ? 'hidden sm:flex' : ''} />
      <Footer />
    </div>
  )
}