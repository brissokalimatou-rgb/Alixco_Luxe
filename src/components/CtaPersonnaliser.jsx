import { Link } from 'react-router-dom'

export default function CtaPersonnaliser() {
  return (
    <section className="bg-[#FAF8F5] px-6 pb-20 pt-16 transition-colors duration-300 dark:bg-[#111A15] md:px-12">
      <div className="container mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 md:grid-cols-2 md:gap-16">
        <div className="relative">
          <div className="overflow-hidden rounded-[1.25rem] border border-[#C59B27]/30 bg-[#FAF8F5] p-1.5 shadow-[0_14px_40px_rgba(35,51,41,0.08)] dark:border-[#C59B27]/25 dark:bg-[#18241D]">
            <img
              src="/images/produits/WhatsApp%20Image%202026-12-05%20at%2021.45.39.jpeg"
              alt="Gourmette maillons bicolore acier et or personnalisée"
              className="aspect-[4/3.8] h-full w-full rounded-[0.9rem] object-cover"
              loading="lazy"
            />
          </div>
          <div className="absolute bottom-5 left-5 rounded-full border border-[#C59B27]/25 bg-[#FAF8F5]/92 px-4 py-2 shadow-sm backdrop-blur-sm dark:border-[#C59B27]/25 dark:bg-[#18241D]/92">
            <p className="font-body text-[10px] font-semibold uppercase tracking-[0.18em] text-[#233329] dark:text-[#F4F1EA]">
              Gravure sur mesure
            </p>
          </div>
        </div>

        <div className="max-w-xl">
          <p className="font-body text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C59B27]">
            L&apos;atelier sur-mesure
          </p>
          <h2 className="mt-4 font-title text-3xl font-bold leading-tight text-[#233329] dark:text-[#F4F1EA] md:text-4xl">
            Créez votre pièce unique dès aujourd&apos;hui
          </h2>
          <div className="mt-5 h-px w-14 bg-[#C59B27]/70" aria-hidden="true" />
          <p className="mt-6 font-body text-[15px] leading-8 text-[#2D3B32]/90 dark:text-[#D7DCD7] sm:text-base">
            Alixco Luxe est spécialisée dans la <strong className="font-semibold text-[#233329] dark:text-[#F4F1EA]">personnalisation</strong>, la <strong className="font-semibold text-[#233329] dark:text-[#F4F1EA]">gravure</strong> et la <strong className="font-semibold text-[#233329] dark:text-[#F4F1EA]">découpe au laser</strong> sur bois, verre, métal et cuir. De l'objet d'art sur mesure au cadeau d'entreprise, en passant par les objets décoratifs et accessoires de mode, chaque création est réalisée avec soin pour marquer vos moments précieux.
          </p>

          <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
            <Link
              to="/personnaliser"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#233329] px-8 py-4 font-body text-sm font-semibold text-[#FAF8F5] shadow-[0_10px_26px_rgba(35,51,41,0.18)] transition duration-300 hover:-translate-y-0.5 hover:bg-[#2E4338] hover:text-[#F4E7C3] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C59B27] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF8F5] dark:bg-[#233329] dark:text-[#F4F1EA] dark:hover:bg-[#31473B] dark:focus-visible:ring-offset-[#111A15]"
            >
              Personnaliser un article
              <span aria-hidden="true" className="text-[#C59B27]">→</span>
            </Link>
            <Link
              to="/questions"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#233329]/30 bg-transparent px-8 py-4 font-body text-sm font-semibold text-[#233329] transition duration-300 hover:-translate-y-0.5 hover:border-[#C59B27]/70 hover:text-[#233329] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C59B27] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF8F5] dark:border-[#F4F1EA]/25 dark:text-[#F4F1EA] dark:hover:border-[#C59B27]/60 dark:hover:text-[#F4F1EA] dark:focus-visible:ring-offset-[#111A15]"
            >
              Des questions ?
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
