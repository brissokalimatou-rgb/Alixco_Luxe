import { useState } from 'react'
import { NavLink, Link } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import LogoAlixco from './LogoAlixco'
import ThemeToggle from './ThemeToggle'

const NAV_LINKS = [
  { to: '/', label: 'Maison Alixco' },
  { to: '/articles', label: 'Nos Créations' },
  { to: { pathname: '/', hash: '#temoignages' }, label: "Livre d'Or" },
  { to: '/contact', label: 'Nous Contacter' },
]

const linkBase =
  'font-body text-sm tracking-wide transition-colors duration-300 hover:text-cuivre'

export default function Header({ isDarkMode, toggleDarkMode }) {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-[#C59B27]/30 bg-[#FAF8F5]/95 backdrop-blur-sm transition-colors duration-300 dark:border-[#C59B27]/20 dark:bg-[#233329]/95">
      <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between gap-4 px-4 sm:h-20 sm:px-6 lg:px-10">
        <Link
          to="/"
          className="group flex min-w-0 shrink items-center gap-2.5 sm:gap-3"
          aria-label="Alixco Luxe - Accueil"
        >
          <LogoAlixco size="sm" className="shrink-0 transition-transform duration-300 group-hover:scale-[1.03]" />
          <span className="flex min-w-0 items-baseline leading-none">
            <span className="font-title text-2xl font-bold tracking-tight text-cuivre sm:text-[1.7rem]">
              Alixco
            </span>
            <span className="ml-1.5 font-title text-2xl font-light italic tracking-wide text-vert-profond dark:text-[#F4F1EA] sm:text-[1.7rem]">
              Luxe
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-6 lg:gap-8 md:flex" aria-label="Navigation principale">
          {NAV_LINKS.map(({ to, label }) => (
            <NavLink
              key={label}
              to={to}
              className={({ isActive }) =>
                `${linkBase} ${isActive && typeof to === 'string' ? 'font-semibold text-cuivre' : 'text-vert-profond dark:text-[#F4F1EA]/85'}`
              }
              end={to === '/'}
            >
              {label}
            </NavLink>
          ))}
          <ThemeToggle isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />
          <Link
            to="/personnaliser"
            className="ml-1 inline-flex items-center justify-center rounded-sm border border-cuivre px-5 py-2.5 font-body text-[11px] font-semibold uppercase tracking-[0.18em] text-cuivre transition-all duration-300 hover:bg-cuivre hover:text-[#1A1F1C] focus:outline-none focus-visible:ring-2 focus-visible:ring-cuivre focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF8F5] dark:focus-visible:ring-offset-[#233329]"
          >
            Commander
          </Link>
        </nav>

        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} className="h-10 w-10" />
          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-sm text-vert-profond transition-colors hover:bg-vert-profond/5 hover:text-cuivre focus:outline-none focus-visible:ring-2 focus-visible:ring-cuivre dark:text-[#F4F1EA] dark:hover:bg-white/5"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={menuOpen}
            aria-controls="menu-mobile"
          >
            {menuOpen ? <X size={22} strokeWidth={1.5} /> : <Menu size={22} strokeWidth={1.5} />}
          </button>
        </div>
      </div>

      <div
        id="menu-mobile"
        className={`overflow-hidden border-t border-[#C59B27]/15 bg-[#FAF8F5] transition-all duration-300 ease-out dark:bg-[#233329] md:hidden ${menuOpen ? 'max-h-[28rem] opacity-100' : 'max-h-0 border-transparent opacity-0'}`}
      >
        <nav className="flex flex-col gap-1 px-4 py-5 sm:px-6" aria-label="Navigation mobile">
          {NAV_LINKS.map(({ to, label }) => (
            <NavLink
              key={label}
              to={to}
              end={to === '/'}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `${linkBase} rounded-sm px-2 py-3 ${isActive && typeof to === 'string' ? 'font-semibold text-cuivre' : 'text-vert-profond dark:text-[#F4F1EA]/85'}`
              }
            >
              {label}
            </NavLink>
          ))}
          <Link
            to="/personnaliser"
            onClick={() => setMenuOpen(false)}
            className="mt-3 inline-flex items-center justify-center border border-cuivre bg-cuivre px-5 py-3 font-body text-[11px] font-semibold uppercase tracking-[0.18em] text-[#1A1F1C] transition-colors hover:bg-cuivre/90"
          >
            Commander
          </Link>
        </nav>
      </div>
    </header>
  )
}
