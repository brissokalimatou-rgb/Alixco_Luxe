import { useNavigate } from 'react-router-dom'
import BoutonRetour from '../components/BoutonRetour'
import { Watch, Wine, Gem, Wallet, BookOpen, PenLine } from 'lucide-react'
import BoutonFermer from '../components/BoutonFermer'
import { useCatalogue } from '../data/CatalogueContext'


const CATEGORIE_ICONS = {
  montres: Watch,
  gourdes: Wine,
  colliers: Gem,
  bracelets: Gem,
  portefeuilles: Wallet,
  agendas: BookOpen,
  stylos: PenLine,
}

export default function ChoisirMateriel() {
  const navigate = useNavigate()
  const { categories } = useCatalogue()


  return (
    <div className="relative min-h-screen overflow-x-hidden bg-beige-sable transition-colors duration-300 dark:bg-[#111A15]">
      <BoutonFermer
        label="Fermer et revenir à la page précédente"
        className="absolute right-4 top-4 z-10"
      />

      <header className="px-4 py-10 text-center sm:py-12">
        <p className="font-body text-xs uppercase tracking-widest text-cuivre md:text-sm">
          Commencez votre personnalisation
        </p>
        <h1 className="mx-auto mt-3 max-w-2xl font-title text-3xl font-bold text-vert-profond dark:text-[#F4F1EA] md:text-4xl">
          Quel article souhaitez-vous personnaliser ?
        </h1>
        <p className="mx-auto mt-4 max-w-xl font-body text-[#233329]/70 dark:text-[#B4BEB7]">
          Choisissez une catégorie pour découvrir nos créations et commencer la gravure.
        </p>
      </header>

      <div className="container mx-auto grid grid-cols-1 gap-4 px-4 pb-16 sm:grid-cols-2 sm:gap-5 md:grid-cols-4 md:gap-6 md:px-8">
        {categories.map((category) => {
          const Icon = CATEGORIE_ICONS[category.id] ?? Gem
          return (
            <button
              key={category.id}
              type="button"
              onClick={() =>
                navigate('/articles', { state: { categorieInitiale: category.id } })
              }
              className="group flex min-h-40 cursor-pointer flex-col items-center justify-center rounded-2xl border border-[#233329]/10 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#C59B27]/40 hover:shadow-[0_16px_36px_rgba(35,51,41,0.10)] dark:border-[#C59B27]/20 dark:bg-[#18241D] dark:hover:border-[#C59B27]/45 dark:hover:shadow-[0_16px_36px_rgba(0,0,0,0.25)]"
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#FAF8F5] ring-1 ring-[#C59B27]/20 transition-colors duration-300 group-hover:bg-[#C59B27]/10 dark:bg-[#111A15] dark:ring-[#C59B27]/30">
                <Icon size={30} className="text-cuivre" strokeWidth={1.5} />
              </span>
              <span className="mt-4 text-center font-title text-lg font-semibold text-vert-profond dark:text-[#F4F1EA]">
                {category.nom}
              </span>
              <span className="mt-2 h-px w-8 bg-[#C59B27]/50 transition-all duration-300 group-hover:w-12" aria-hidden="true" />
            </button>
          )
        })}
      </div>

      <div className="mx-auto flex max-w-7xl justify-center px-4 pb-12 sm:px-6 md:px-8">
        <BoutonRetour label="Retour à l'accueil" />
      </div>
    </div>
  )
}
