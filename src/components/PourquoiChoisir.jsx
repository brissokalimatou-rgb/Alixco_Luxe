import { useEffect, useRef, useState } from 'react'
import { Gem, Truck, MessageCircleHeart } from 'lucide-react'

const engagements = [
  {
    icon: Gem,
    titre: 'Qualité premium',
    description:
      'Des matériaux soigneusement sélectionnés pour un rendu durable, élégant et digne des plus beaux moments.',
  },
  {
    icon: Truck,
    titre: 'Livraison partout',
    description:
      "Recevez vos créations personnalisées à Cotonou comme dans les autres villes et régions, avec un suivi attentif jusqu'à la remise.",
  },
  {
    icon: MessageCircleHeart,
    titre: 'Service attentionné',
    description:
      "Une équipe à l'écoute sur WhatsApp pour vous conseiller et donner vie à chaque détail.",
  },
]

const stats = [
  { value: 120, suffix: '+', label: 'Créations personnalisées' },
  { value: 98, suffix: '%', label: 'Clients satisfaits' },
  { value: 100, suffix: '%', label: 'Fait avec soin' },
]

function StatCounter({ value, suffix, label, active }) {
  const [count, setCount] = useState(0)

  useEffect(() => {
    if (!active) return
    let frame = 0
    const duration = 1400
    const start = performance.now()
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - t, 3)
      setCount(Math.round(eased * value))
      if (t < 1) frame = window.requestAnimationFrame(tick)
    }
    frame = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(frame)
  }, [active, value])

  return (
    <div className="px-4 py-5 text-center sm:py-6">
      <p className="font-title text-3xl font-bold tracking-tight text-[#C59B27] sm:text-4xl">
        {count}
        <span className="ml-0.5">{suffix}</span>
      </p>
      <p className="mt-2 font-body text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FAF8F5]/72 sm:text-xs">
        {label}
      </p>
    </div>
  )
}

export default function PourquoiChoisir() {
  const [cardsRef, setCardsRef] = useState(null)
  const [cardsInView, setCardsInView] = useState(false)
  const localRef = useRef(null)

  useEffect(() => {
    setCardsRef(localRef.current)
  }, [])

  useEffect(() => {
    const el = cardsRef
    if (!el) return
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setCardsInView(true)
        obs.disconnect()
      }
    }, { threshold: 0.2 })
    obs.observe(el)
    return () => obs.disconnect()
  }, [cardsRef])

  return (
    <section className="bg-[#233329] transition-colors duration-300 dark:bg-[#111A15]">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <p className="text-center font-body text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C59B27]">
          Pourquoi nous choisir
        </p>
        <h2 className="mt-3 text-center font-title text-3xl font-bold text-[#FAF8F5] md:text-4xl">
          L'excellence au service de vos émotions
        </h2>
        <div className="mx-auto mt-4 h-px w-14 bg-[#C59B27]/70" aria-hidden="true" />

        <div ref={localRef} className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-8">
          {engagements.map((item, i) => {
            const Icon = item.icon
            const tilts = ['md:-rotate-2', 'md:rotate-2', 'md:-rotate-2']
            const tilt = tilts[i] || ''
            return (
              <div
                key={item.titre}
                className={`transition-all duration-700 ease-out ${cardsInView ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}`}
                style={{ transitionDelay: cardsInView ? `${i * 150}ms` : '0ms' }}
              >
                <div
                  className={`flex h-full flex-col items-center rounded-2xl border border-[#C59B27]/20 bg-[#FAF8F5] px-7 py-9 text-center shadow-lg transition-all duration-500 ease-out dark:border-[#C59B27]/20 dark:bg-[#18241D] ${tilt} ${cardsInView ? '' : 'md:rotate-0'} hover:-translate-y-1.5 hover:rotate-0 hover:shadow-xl`}
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#C59B27]/45 bg-white/70 dark:bg-[#233329]/60">
                    <Icon className="h-5 w-5 text-[#C59B27]" strokeWidth={1.4} aria-hidden="true" />
                  </div>
                  <h3 className="mt-6 font-title text-[1.35rem] font-semibold tracking-tight text-[#233329] dark:text-[#F4F1EA]">
                    {item.titre}
                  </h3>
                  <p className="mt-3 max-w-[18rem] font-body text-[0.93rem] leading-7 text-[#233329]/72 dark:text-[#B4BEB7]">
                    {item.description}
                  </p>
                </div>
              </div>
            )
          })}
        </div>

        <div className="mt-14 rounded-2xl border border-[#C59B27]/20 bg-[#1A2621]/70 backdrop-blur-sm dark:bg-[#1E2E25]">
          <div className="grid grid-cols-1 divide-y divide-[#C59B27]/15 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {stats.map((s) => (
              <StatCounter key={s.label} value={s.value} suffix={s.suffix} label={s.label} active={cardsInView} />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
