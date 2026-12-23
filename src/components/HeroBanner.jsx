import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

export default function HeroBanner() {
  const sectionRef = useRef(null)
  const [floatY, setFloatY] = useState(0)

  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const el = sectionRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const vh = window.innerHeight || 1
      const progress = Math.min(1, Math.max(-1, (rect.top + rect.height * 0.2) / vh))
      setFloatY(progress * -10)
    }
    const onScroll = () => {
      if (raf) return
      raf = window.requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (raf) window.cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden bg-[#FAF8F5] transition-colors duration-300 dark:bg-[#111A15]"
    >
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-[#C59B27]/10 blur-3xl dark:bg-[#C59B27]/[0.07]" />
        <div className="absolute bottom-0 right-0 h-80 w-80 rounded-full bg-[#233329]/[0.05] blur-3xl dark:bg-[#C59B27]/[0.05]" />
      </div>

      {/* Mobile hero (< md) */}
      <div className="relative mx-auto max-w-7xl px-5 pb-8 pt-6 md:hidden">
        <div className="relative min-h-[72svh] max-h-[540px] overflow-hidden rounded-2xl border border-[#C59B27]/30 bg-[#233329] shadow-[0_20px_50px_rgba(35,51,41,0.18)]">
          <img
            src="/images/produits/WhatsApp%20Image%202026-12-05%20at%2021.45.29%20(1).jpeg"
            alt="Collier pendentif cœur doré personnalisé ASIYA Alixco Luxe"
            className="absolute inset-0 h-full w-full object-cover object-center"
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#233329]/95 via-[#233329]/55 to-transparent" aria-hidden="true" />
          <div className="absolute inset-0 bg-gradient-to-br from-[#C59B27]/10 via-transparent to-transparent" aria-hidden="true" />

          <div className="absolute inset-x-0 bottom-0 z-10 p-6 pb-7">
            <p className="font-body text-[10px] font-semibold uppercase tracking-[0.28em] text-[#E7C86A]">
              L&apos;ART DE LA PERSONNALISATION
            </p>
            <h1 className="mt-3 font-title text-[2rem] font-bold leading-[1.12] tracking-tight text-[#FAF8F5]">
              Chaque détail
              <span className="mt-1 block text-[#C59B27]">raconte votre histoire.</span>
            </h1>
            <div className="mt-6">
              <Link
                to="/personnaliser"
                className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#C59B27] px-7 py-3.5 font-body text-[11px] font-semibold uppercase tracking-[0.18em] text-[#233329] shadow-[0_12px_30px_rgba(197,155,39,0.28)] transition duration-300 hover:bg-[#b48b22] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C59B27] focus-visible:ring-offset-2 focus-visible:ring-offset-[#233329]"
              >
                Personnaliser
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Desktop hero (>= md) - unchanged layout */}
      <div className="relative mx-auto hidden min-h-[calc(100svh-8.5rem)] max-w-7xl grid-cols-1 items-center gap-10 px-5 pb-10 pt-10 sm:min-h-[calc(100svh-9.5rem)] sm:px-6 sm:pb-14 sm:pt-14 md:grid lg:grid-cols-2 lg:gap-14 lg:px-10 lg:pb-16 lg:pt-14">
        <div className="order-2 max-w-xl lg:order-1">
          <p className="font-body text-[11px] font-semibold uppercase tracking-[0.32em] text-[#C59B27] sm:text-xs">
            L&apos;ART DE LA PERSONNALISATION
          </p>

          <p className="mt-4 font-body text-sm font-medium tracking-[0.18em] text-[#233329]/70 dark:text-[#B4BEB7]">
            Alixco Luxe
          </p>

          <h1 className="mt-3 font-title text-4xl font-bold leading-[1.1] tracking-tight text-[#233329] dark:text-[#F4F1EA] sm:text-5xl md:text-6xl">
            Chaque détail
            <span className="mt-1 block text-[#C59B27]">raconte votre histoire.</span>
          </h1>

          <div className="mt-6 flex items-center gap-3" aria-hidden="true">
            <span className="h-px w-12 bg-[#C59B27]" />
            <span className="h-1.5 w-1.5 rotate-45 bg-[#C59B27]" />
            <span className="h-px w-12 bg-[#C59B27]/40" />
          </div>

          <p className="mt-6 max-w-lg font-body text-base leading-relaxed text-[#2D3B32] dark:text-[#F4F1EA]/78 sm:text-lg">
            Des créations uniques, gravées avec soin pour célébrer les moments qui comptent. Offrez un cadeau qui porte un sens.
          </p>

          <div className="mt-8 sm:mt-10">
            <Link
              to="/articles"
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#C59B27] px-8 py-3.5 font-body text-[11px] font-semibold uppercase tracking-[0.18em] text-[#233329] shadow-[0_12px_30px_rgba(197,155,39,0.22)] transition duration-300 hover:-translate-y-0.5 hover:bg-[#b48b22] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C59B27] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF8F5] dark:focus-visible:ring-offset-[#1A1F1C] sm:text-xs"
            >
              Découvrir nos créations
            </Link>
          </div>
        </div>

        <div className="order-1 mx-auto w-full max-w-[34rem] lg:order-2 lg:max-w-none">
          <div
            className="relative mx-auto aspect-[4/5] w-full max-w-[30rem] sm:max-w-[32rem] lg:ml-auto lg:mr-0"
            style={{ transform: `translate3d(0, ${floatY}px, 0)`, transition: 'transform 180ms ease-out' }}
          >
            <div className="absolute -inset-3 rounded-[2.2rem] border border-[#C59B27]/20 dark:border-[#C59B27]/20" aria-hidden="true" />
            <div className="absolute -right-4 -bottom-4 h-28 w-28 rounded-full border border-[#C59B27]/20" aria-hidden="true" />
            <div className="absolute -left-2 -top-2 h-16 w-16 rounded-full bg-[#C59B27]/10 blur-xl" aria-hidden="true" />

            <div className="hero-frame group relative h-full w-full overflow-hidden rounded-[1.75rem] border border-[#C59B27]/35 bg-[#233329] shadow-[0_24px_70px_rgba(35,51,41,0.18)] transition-shadow duration-500 hover:shadow-[0_30px_80px_rgba(35,51,41,0.24)] dark:shadow-[0_24px_70px_rgba(0,0,0,0.35)]">
              <img
                src="/images/produits/WhatsApp%20Image%202026-12-05%20at%2021.45.29%20(1).jpeg"
                alt="Collier pendentif cœur doré personnalisé ASIYA Alixco Luxe"
                className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.02]"
                loading="eager"
                fetchPriority="high"
                decoding="async"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#111614]/35 via-transparent to-[#111614]/5" aria-hidden="true" />
              <div className="absolute inset-0 bg-gradient-to-br from-[#C59B27]/10 via-transparent to-transparent opacity-80" aria-hidden="true" />
              <div className="hero-sheen pointer-events-none absolute inset-0" aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
