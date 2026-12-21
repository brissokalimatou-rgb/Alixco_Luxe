import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Pause, Play, Quote, Star } from 'lucide-react'

const AVIS = [
  { nom: 'Aïcha M.', article: 'Montre personnalisée', note: 5, message: "Montre gravée magnifique, finition propre et livraison rapide. Le cadeau a fait son effet.", date: '12 octobre 2026' },
  { nom: 'David K.', article: 'Gourde isotherme gravée', note: 5, message: "Très belle gourde personnalisée, gravure nette et service client réactif sur WhatsApp.", date: '28 septembre 2026' },
  { nom: 'Mireille A.', article: 'Bracelet plaque dorée', note: 5, message: "Bracelet élégant et conforme à ma demande. L'emballage et la gravure sont soignés.", date: '15 août 2026' },
  { nom: 'Sèdjro H.', article: 'Collier prénom doré', note: 5, message: "Le collier est superbe, exactement comme je l'imaginais. La gravure du prénom est très fine.", date: '3 novembre 2026' },
  { nom: 'Nadine T.', article: 'Agenda et stylo gravés', note: 5, message: "Coffret agenda et stylo impeccable. Cadeau professionnel très apprécié, merci Alixco Luxe.", date: '19 juillet 2026' },
  { nom: 'Ismaël B.', article: 'Gourmette homme acier', note: 5, message: "Gourmette solide, gravure lisible et rendu premium. Je recommande sans hésiter.", date: '6 décembre 2026' },
  { nom: 'Grâce E.', article: 'Montre duo élégance', note: 5, message: "Un travail minutieux et un rendu luxueux. Notre montre de couple est juste parfaite.", date: '22 janvier 2026' },
  { nom: 'Rodrigue S.', article: 'Portefeuille cuir gravé', note: 5, message: "Portefeuille de belle qualité, gravure discrète et élégante. Service sérieux du début à la fin.", date: '9 mai 2026' },
  { nom: 'Félicia D.', article: 'Bracelet personnalisé', note: 5, message: "Très satisfaite de mon bracelet. La personnalisation est fidèle et la livraison a été rapide.", date: '30 mars 2026' },
]

function Etoiles({ note }) {
  return (
    <div className="flex items-center gap-1" aria-label={note + ' sur 5'}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} className={'h-4 w-4 ' + (n <= note ? 'fill-[#C59B27] text-[#C59B27]' : 'text-[#C59B27]/25')} />
      ))}
    </div>
  )
}

function initiales(nom) {
  return nom
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('')
}

function CarteAvis({ a }) {
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-[#C59B27]/20 bg-white/95 p-6 shadow-[0_10px_30px_rgba(35,51,41,0.06)] ring-1 ring-[#233329]/[0.03] transition-all duration-300 hover:-translate-y-1 hover:border-[#C59B27]/45 hover:shadow-[0_20px_44px_rgba(35,51,41,0.12)] dark:border-[#C59B27]/20 dark:bg-[#18241D] dark:shadow-[0_10px_30px_rgba(0,0,0,0.22)] dark:ring-[#C59B27]/10 dark:hover:border-[#C59B27]/45 dark:hover:shadow-[0_20px_44px_rgba(0,0,0,0.35)]">
      <span className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#C59B27]/70 to-transparent" aria-hidden="true" />
      <div className="flex items-start justify-between gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FAF8F5] ring-1 ring-[#C59B27]/25 dark:bg-[#111A15] dark:ring-[#C59B27]/30">
          <Quote className="h-4 w-4 text-[#C59B27]" aria-hidden="true" />
        </span>
        <Etoiles note={a.note} />
      </div>
      <p className="mt-5 flex-1 font-body text-[15px] leading-7 text-[#233329]/80 dark:text-[#E8E3DA]">« {a.message} »</p>
      <div className="mt-6 flex items-center gap-3 border-t border-[#C59B27]/15 pt-4 dark:border-[#C59B27]/20">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#233329] font-body text-xs font-bold tracking-wide text-[#FAF8F5] shadow-[0_0_0_3px_rgba(197,155,39,0.12)] dark:bg-[#C59B27] dark:text-[#1A1F1C] dark:shadow-[0_0_0_3px_rgba(197,155,39,0.18)]">
          {initiales(a.nom)}
        </span>
        <div className="min-w-0">
          <p className="truncate font-body text-sm font-semibold text-[#233329] dark:text-[#F4F1EA]">{a.nom}</p>
          <p className="truncate font-body text-xs font-medium text-[#C59B27]">{a.article}</p>
          <p className="mt-0.5 font-body text-[11px] text-[#233329]/50 dark:text-[#B4BEB7]">{a.date}</p>
        </div>
      </div>
    </article>
  )
}

export default function Temoignages() {
  const [avisParPage, setAvisParPage] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches ? 3 : 1,
  )
  const [pageActive, setPageActive] = useState(0)
  const [pauseManuelle, setPauseManuelle] = useState(false)
  const [interactions, setInteractions] = useState({
    hover: false,
    focus: false,
    touch: false,
  })
  const [reducedMotion, setReducedMotion] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const timerTouch = useRef(null)
  const nombrePages = Math.ceil(AVIS.length / avisParPage)
  const enPause = pauseManuelle || reducedMotion || Object.values(interactions).some(Boolean)

  useEffect(() => {
    const breakpoint = window.matchMedia('(min-width: 1024px)')
    const synchroniserAffichage = () => {
      setAvisParPage(breakpoint.matches ? 3 : 1)
      setPageActive(0)
    }
    breakpoint.addEventListener('change', synchroniserAffichage)
    return () => breakpoint.removeEventListener('change', synchroniserAffichage)
  }, [])

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const synchroniserPreference = () => setReducedMotion(preference.matches)
    preference.addEventListener('change', synchroniserPreference)
    return () => preference.removeEventListener('change', synchroniserPreference)
  }, [])

  useEffect(() => {
    if (enPause || nombrePages < 2) return undefined
    const timer = window.setInterval(() => {
      setPageActive((page) => (page + 1) % nombrePages)
    }, 2800)
    return () => window.clearInterval(timer)
  }, [enPause, nombrePages, pageActive])

  useEffect(() => () => {
    if (timerTouch.current) window.clearTimeout(timerTouch.current)
  }, [])

  const afficherPage = (index) => {
    setPageActive((index + nombrePages) % nombrePages)
  }

  const changerPauseInteraction = (raison, active) => {
    setInteractions((precedentes) => ({ ...precedentes, [raison]: active }))
  }

  const commencerTouch = () => {
    if (timerTouch.current) window.clearTimeout(timerTouch.current)
    changerPauseInteraction('touch', true)
  }

  const terminerTouch = () => {
    if (timerTouch.current) window.clearTimeout(timerTouch.current)
    timerTouch.current = window.setTimeout(
      () => changerPauseInteraction('touch', false),
      900,
    )
  }

  const gererToucheClavier = (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      afficherPage(pageActive - 1)
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      afficherPage(pageActive + 1)
    } else if (event.key === 'Home') {
      event.preventDefault()
      afficherPage(0)
    } else if (event.key === 'End') {
      event.preventDefault()
      afficherPage(nombrePages - 1)
    }
  }

  return (
    <section id="temoignages" className="overflow-hidden bg-[#FAF8F5] px-4 py-16 transition-colors duration-300 dark:bg-[#111A15] sm:px-6 sm:py-20">
      <div className="mx-auto max-w-6xl">
        <p className="text-center font-body text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C59B27]">La parole à nos clients</p>
        <h2 className="mt-3 text-center font-title text-3xl font-bold text-[#233329] dark:text-[#F4F1EA] md:text-4xl">Livre d'Or</h2>
        <div className="mx-auto mt-4 h-px w-14 bg-[#C59B27]/70" aria-hidden="true" />
        <p className="mx-auto mt-4 mb-10 max-w-2xl text-center font-body text-base text-[#233329]/65 dark:text-[#B4BEB7]">
          Ils ont confié leurs moments précieux à Alixco Luxe. Découvrez leurs retours.
        </p>

        <div
          className="mx-auto"
          role="region"
          aria-roledescription="carrousel"
          aria-label="Avis clients"
          tabIndex={0}
          onMouseEnter={() => changerPauseInteraction('hover', true)}
          onMouseLeave={() => changerPauseInteraction('hover', false)}
          onFocusCapture={() => changerPauseInteraction('focus', true)}
          onBlurCapture={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) {
              changerPauseInteraction('focus', false)
            }
          }}
          onTouchStart={commencerTouch}
          onTouchEnd={terminerTouch}
          onTouchCancel={terminerTouch}
          onKeyDown={gererToucheClavier}
        >
          <div className="overflow-hidden rounded-2xl" aria-live={enPause ? 'polite' : 'off'}>
            <div
              className="flex items-stretch transition-transform duration-500 ease-in-out motion-reduce:transition-none"
              style={{
                width: `${nombrePages * 100}%`,
                transform: `translateX(-${(pageActive * 100) / nombrePages}%)`,
              }}
            >
              {Array.from({ length: nombrePages }, (_, pageIndex) => {
                const debut = pageIndex * avisParPage
                const fin = Math.min(debut + avisParPage, AVIS.length)
                return (
                  <div
                    key={pageIndex}
                    className="grid shrink-0 grid-cols-1 gap-4 px-1 py-1 lg:grid-cols-3"
                    style={{ width: `${100 / nombrePages}%` }}
                    aria-hidden={pageIndex !== pageActive}
                    role="group"
                    aria-roledescription="diapositive"
                    aria-label={`Avis ${debut + 1} à ${fin} sur ${AVIS.length}`}
                  >
                    {AVIS.slice(debut, fin).map((avis) => (
                      <CarteAvis key={avis.nom} a={avis} />
                    ))}
                  </div>
                )
              })}
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => afficherPage(pageActive - 1)}
              aria-label="Avis précédent"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#C59B27]/35 text-[#233329] transition-colors hover:bg-[#233329] hover:text-[#FAF8F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C59B27] dark:text-[#F4F1EA] dark:hover:bg-[#C59B27] dark:hover:text-[#1A1F1C]"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="flex items-center gap-2" role="group" aria-label="Choisir une page d'avis">
              {Array.from({ length: nombrePages }, (_, index) => {
                const debut = index * avisParPage + 1
                const fin = Math.min(debut + avisParPage - 1, AVIS.length)
                return (
                  <button
                    key={index}
                    type="button"
                    onClick={() => afficherPage(index)}
                    aria-label={`Afficher les avis ${debut} à ${fin}`}
                    aria-current={index === pageActive ? 'true' : undefined}
                    className={`h-2.5 rounded-full transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C59B27] ${
                      index === pageActive
                        ? 'w-6 bg-[#C59B27]'
                        : 'w-2.5 bg-[#C59B27]/35 hover:bg-[#C59B27]/70'
                    }`}
                  />
                )
              })}
            </div>

            {!reducedMotion && (
              <button
                type="button"
                onClick={() => setPauseManuelle((pause) => !pause)}
                aria-label={pauseManuelle ? 'Reprendre le défilement automatique' : 'Mettre en pause le défilement automatique'}
                aria-pressed={pauseManuelle}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#C59B27]/35 text-[#233329] transition-colors hover:bg-[#233329] hover:text-[#FAF8F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C59B27] dark:text-[#F4F1EA] dark:hover:bg-[#C59B27] dark:hover:text-[#1A1F1C]"
              >
                {pauseManuelle
                  ? <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  : <Pause className="h-3.5 w-3.5" aria-hidden="true" />}
              </button>
            )}

            <button
              type="button"
              onClick={() => afficherPage(pageActive + 1)}
              aria-label="Avis suivant"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#C59B27]/35 text-[#233329] transition-colors hover:bg-[#233329] hover:text-[#FAF8F5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C59B27] dark:text-[#F4F1EA] dark:hover:bg-[#C59B27] dark:hover:text-[#1A1F1C]"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <p className="sr-only" aria-live={enPause ? 'polite' : 'off'}>
            Avis {pageActive * avisParPage + 1} à {Math.min((pageActive + 1) * avisParPage, AVIS.length)} sur {AVIS.length}
          </p>
        </div>
      </div>
    </section>
  )
}
