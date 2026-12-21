import { Link } from 'react-router-dom'

export default function CtaPersonnaliser() {
  return (
    <section className="bg-[#FAF8F5] px-5 pb-24 pt-14 transition-colors duration-300 dark:bg-[#111A15] sm:px-6 sm:pb-20 sm:pt-16 md:px-12">
      <div className="container mx-auto grid max-w-6xl grid-cols-1 items-center gap-9 md:grid-cols-2 md:gap-16">
        <div className="relative mx-auto w-full max-w-[34rem] md:max-w-none">
          <div className="overflow-hidden rounded-2xl border border-[#C59B27]/30 bg-[#F5F2EB] p-1.5 shadow-[0_14px_40px_rgba(35,51,41,0.08)] dark:border-[#C59B27]/25 dark:bg-[#18241D]">
            <img
              src="/images/produits/WhatsApp%20Image%202026-12-05%20at%2021.45.39.jpeg"
              alt="Gourmette maillons bicolore acier et or personnalisée"
              className="aspect-[4/3.8] h-full w-full rounded-xl object-cover"
              loading="lazy"
            />
          </div>
          <div className="absolute bottom-5 left-5 rounded-full border border-[#C59B27]/25 bg-[#FAF8F5]/92 px-4 py-2 shadow-sm backdrop-blur-sm dark:border-[#C59B27]/25 dark:bg-[#18241D]/92">
            <p className="font-body text-[9px] font-semibold uppercase tracking-[0.14em] text-[#233329] dark:text-[#F4F1EA] sm:text-[10px] sm:tracking-[0.18em]">
              Gravure laser · Bénin
            </p>
          </div>
        </div>

        <div className="max-w-xl">
          <div className="mb-4 h-px w-10 bg-[#C59B27]" aria-hidden="true" />
          <p className="font-body text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C59B27]">
            L&apos;atelier sur-mesure
          </p>
          <h2 className="mt-4 font-title text-3xl font-bold leading-tight text-[#233329] dark:text-[#F4F1EA] md:text-4xl">
            Créez votre pièce unique dès aujourd&apos;hui
          </h2>
          <p className="mt-6 font-body text-[15px] leading-8 text-[#2D3B32]/90 dark:text-[#D7DCD7] sm:text-base">
            Alixco Luxe est spécialisée dans la <strong className="font-semibold text-[#233329] dark:text-[#F4F1EA]">personnalisation</strong>, la <strong className="font-semibold text-[#233329] dark:text-[#F4F1EA]">gravure</strong> et la <strong className="font-semibold text-[#233329] dark:text-[#F4F1EA]">découpe au laser</strong> sur bois, verre, métal et cuir. De l'objet d'art sur mesure au cadeau d'entreprise, en passant par les objets décoratifs et accessoires de mode, chaque création est réalisée avec soin pour marquer vos moments précieux.
          </p>

          <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 font-body text-xs text-[#233329]/70 dark:text-[#B4BEB7] sm:text-sm">
            <li className="inline-flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#C59B27]" aria-hidden="true" />
              Personnalisation sur mesure
            </li>
            <li className="inline-flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#C59B27]" aria-hidden="true" />
              Gravure laser soignée
            </li>
            <li className="inline-flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#C59B27]" aria-hidden="true" />
              Livraison partout au Bénin
            </li>
          </ul>

          <div className="mt-7 flex flex-col items-stretch gap-3 sm:mt-8 sm:flex-row sm:items-center">
            <Link
              to="/personnaliser"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#233329] px-7 py-3.5 font-body text-sm font-semibold text-[#FAF8F5] shadow-[0_10px_26px_rgba(35,51,41,0.18)] transition duration-300 hover:-translate-y-0.5 hover:bg-[#2E4338] hover:text-[#F4F1EA] hover:shadow-[0_12px_30px_rgba(197,155,39,0.18)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C59B27] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF8F5] dark:bg-[#233329] dark:text-[#F4F1EA] dark:hover:bg-[#31473B] dark:focus-visible:ring-offset-[#111A15]"
            >
              Personnaliser un article
              <span aria-hidden="true" className="text-[#C59B27]">→</span>
            </Link>
            <Link
              to="/questions"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#233329]/25 bg-transparent px-7 py-3.5 font-body text-sm font-semibold text-[#233329] transition duration-300 hover:-translate-y-0.5 hover:border-[#C59B27]/70 hover:bg-[#FAF8F5] hover:text-[#233329] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C59B27] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF8F5] dark:border-[#F4F1EA]/25 dark:bg-transparent dark:text-[#F4F1EA] dark:hover:border-[#C59B27]/60 dark:hover:bg-[#18241D] dark:hover:text-[#F4F1EA] dark:focus-visible:ring-offset-[#111A15]"
            >
              Des questions ?
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
