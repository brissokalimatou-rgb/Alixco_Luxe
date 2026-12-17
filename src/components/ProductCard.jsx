import { Link } from 'react-router-dom'
import { afficherPrix } from '../lib/format'

export default function ProductCard({ article, categorie }) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#233329]/10 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg dark:border-[#C59B27]/20 dark:bg-[#18241D]">
      <div className="relative aspect-square overflow-hidden bg-[#FAF8F5] dark:bg-[#1E2E25]">
        <span className="absolute left-3 top-3 z-10 rounded-full border border-[#C59B27]/25 bg-white/92 px-3 py-1 font-body text-[10px] font-semibold uppercase tracking-[0.14em] text-[#233329] shadow-sm backdrop-blur-sm dark:border-[#C59B27]/25 dark:bg-[#18241D]/92 dark:text-[#F4F1EA]">
          {categorie}
        </span>
        <img
          src={article.image}
          alt={article.nom}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <h3 className="font-title text-lg font-semibold leading-snug text-[#233329] dark:text-[#F4F1EA] sm:text-xl">
          {article.nom}
        </h3>
        <p className="mt-2 line-clamp-2 font-body text-sm text-[#233329]/55 dark:text-[#B4BEB7]">
          {article.description || 'Personnalisation sur mesure'}
        </p>

        <p className="mt-3 inline-flex w-fit items-center rounded-full bg-[#C59B27]/10 px-3 py-1 font-body text-sm font-semibold text-[#233329] dark:bg-[#C59B27]/12 dark:text-[#F4F1EA]">
          {afficherPrix(article.prixBase ?? article.prix ?? 0)} <span className="ml-1 text-xs font-medium text-[#233329]/65 dark:text-[#B4BEB7]">FCFA</span>
        </p>

        <Link
          to={`/personnaliser/${article.id}`}
          className="mt-5 inline-flex min-h-11 items-center justify-center rounded-full bg-[#233329] px-4 py-2.5 font-body text-sm font-medium text-[#FAF8F5] transition-colors duration-300 hover:bg-[#2f4639] dark:bg-[#C59B27] dark:text-[#1A1F1C] dark:hover:bg-[#d4aa3a]"
        >
          Personnaliser
        </Link>
      </div>
    </article>
  )
}
