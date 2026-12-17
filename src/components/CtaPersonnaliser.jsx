import { Link } from 'react-router-dom'

export default function CtaPersonnaliser() {
  return (
    <section className="bg-[#FAF8F5] px-6 pb-20 pt-16 transition-colors duration-300 dark:bg-[#111A15] md:px-12">
      <div className="container mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 md:grid-cols-2 md:gap-16">
        <div className="rounded-2xl border border-[#C59B27]/25 bg-white p-2 shadow-[0_18px_50px_rgba(35,51,41,0.10)] dark:border-[#C59B27]/20 dark:bg-[#18241D]">
          <img
            src="/images/produits/WhatsApp%20Image%202026-12-05%20at%2021.45.39.jpeg"
            alt="Gourmette maillons bicolore acier et or personnalisée"
            className="aspect-[4/3] h-full w-full rounded-2xl object-cover"
            loading="lazy"
          />
        </div>

        <div className="max-w-xl">
          <p className="font-body text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C59B27]">
            L'atelier sur-mesure
          </p>
          <h2 className="mt-4 font-title text-3xl font-bold leading-tight text-[#233329] dark:text-[#F4F1EA] md:text-4xl">
            Créez votre pièce unique dès aujourd'hui
          </h2>
          <div className="mt-5 h-px w-14 bg-[#C59B27]/70" aria-hidden="true" />
          <p className="mt-5 font-body text-base leading-relaxed text-[#2D3B32] dark:text-[#D7DCD7]">
            Remplissez votre fiche de personnalisation en quelques étapes :
            <strong className="font-semibold text-[#233329] dark:text-[#F4F1EA]"> choix de l'article</strong>,
            <strong className="font-semibold text-[#233329] dark:text-[#F4F1EA]"> emplacement de la gravure</strong>,
            <strong className="font-semibold text-[#233329] dark:text-[#F4F1EA]"> texte</strong>,
            <strong className="font-semibold text-[#233329] dark:text-[#F4F1EA]"> police</strong>,
            <strong className="font-semibold text-[#233329] dark:text-[#F4F1EA]"> couleur</strong> et
            <strong className="font-semibold text-[#233329] dark:text-[#F4F1EA]"> consignes particulières</strong>.
            Votre demande est transmise à notre atelier pour une réalisation soignée.
          </p>
          <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
            <Link
              to="/personnaliser"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#C59B27] px-8 py-4 font-body text-sm font-bold text-[#233329] shadow-[0_12px_30px_rgba(197,155,39,0.24)] transition duration-300 hover:-translate-y-0.5 hover:bg-[#b48b22] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C59B27] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF8F5] dark:focus-visible:ring-offset-[#1A1F1C]"
            >
              Personnaliser un article
              <span aria-hidden="true">→</span>
            </Link>
            <Link
              to="/questions"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#233329]/25 bg-transparent px-8 py-4 font-body text-sm font-semibold text-[#233329] transition duration-300 hover:-translate-y-0.5 hover:border-[#C59B27] hover:text-[#C59B27] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C59B27] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF8F5] dark:border-[#C59B27]/35 dark:text-[#F4F1EA] dark:hover:border-[#C59B27] dark:hover:text-[#C59B27] dark:focus-visible:ring-offset-[#1A1F1C]"
            >
              Des questions ?
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
