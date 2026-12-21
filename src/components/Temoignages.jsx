import { useEffect, useState } from 'react'
import { Quote, Star } from 'lucide-react'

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

function pickPair(excludeIds) {
  const indices = AVIS.map((_, i) => i)
  const pool = indices.filter((i) => !excludeIds.includes(i))
  const source = pool.length >= 2 ? pool : indices
  const first = source[Math.floor(Math.random() * source.length)]
  const rest = source.filter((i) => i !== first)
  const fallback = indices.filter((i) => i !== first)
  const second = (rest.length ? rest : fallback)[Math.floor(Math.random() * (rest.length ? rest.length : fallback.length))]
  return [first, second]
}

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
  const [pair, setPair] = useState(() => pickPair([]))
  const [phase, setPhase] = useState('enter')
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (paused) return
    const t = setInterval(() => {
      setPhase('exit')
      setTimeout(() => {
        setPair((prev) => pickPair(prev))
        setPhase('enter')
      }, 450)
    }, 3000)
    return () => clearInterval(t)
  }, [paused, pair])

  const enter = phase === 'enter'
  const avisA = AVIS[pair[0]]
  const avisB = AVIS[pair[1]]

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
          className="relative overflow-hidden"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onTouchStart={() => setPaused(true)}
          onTouchEnd={() => setPaused(false)}
        >
          <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2">
            <div className={`transform transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${enter ? 'translate-x-0 opacity-100' : '-translate-x-8 opacity-0'}`}>
              {avisA && <CarteAvis a={avisA} />}
            </div>
            <div className={`transform transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] delay-100 ${enter ? 'translate-x-0 opacity-100' : 'translate-x-8 opacity-0'}`}>
              {avisB && <CarteAvis a={avisB} />}
            </div>
          </div>
        </div>

        <div className="mt-8 flex items-center justify-center gap-2" aria-hidden="true">
          <span className="h-1.5 w-1.5 rounded-full bg-[#C59B27]" />
          <span className="h-px w-10 bg-[#C59B27]/40" />
          <span className="h-1.5 w-1.5 rounded-full bg-[#C59B27]/40" />
        </div>
      </div>
    </section>
  )
}
