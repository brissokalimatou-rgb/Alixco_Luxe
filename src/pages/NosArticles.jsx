import { useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import BoutonRetour from '../components/BoutonRetour'
import { Search } from 'lucide-react'
import { useCatalogue } from '../data/CatalogueContext'
import ProductCard from '../components/ProductCard'

const TOUT = 'Tout'
const ORDRE_CATEGORIES = ['Gourdes', 'Colliers', 'Montres', 'Bracelets', 'Agendas', 'Portefeuilles']


function norm(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

function normCat(str) {
  const n = norm(str)
  return n.endsWith('s') ? n.slice(0, -1) : n
}


export default function NosArticles() {
  const location = useLocation()
  const { categories } = useCatalogue()

  const categoriesFiltre = useMemo(() => {
    const noms = new Set(categories.map((cat) => cat.nom))
    const connues = ORDRE_CATEGORIES.filter((nom) => noms.has(nom))
    const autres = [...noms].filter((nom) => !connues.includes(nom)).sort((a, b) => a.localeCompare(b, 'fr'))
    return [...connues, ...autres]
  }, [categories])

  const categorieInitiale = useMemo(() => {
    const id = location.state?.categorieInitiale
    if (!id) return TOUT
    const nom = categories.find((cat) => cat.id === id)?.nom
    if (!nom) return TOUT
    const match = categoriesFiltre.find((c) => normCat(c) === normCat(nom))
    return match || TOUT
  }, [location.state, categories, categoriesFiltre])


  const [searchTerm, setSearchTerm] = useState('')
  const [activeCategorie, setActiveCategorie] = useState(categorieInitiale)

  const articles = useMemo(() => {
    const allArticles = categories.flatMap((cat) =>
      cat.articles.map((article) => ({
        ...article,
        categorie: cat.nom,
      })),
    )

    const term = norm(searchTerm)
    const selectedCategory = activeCategorie

    return allArticles.filter((article) => {
      const matchesCategorie =
        selectedCategory === TOUT || normCat(article.categorie) === normCat(selectedCategory)
      const matchesSearch = term === '' || norm(article.nom).includes(term)
      return matchesCategorie && matchesSearch
    })
  }, [searchTerm, activeCategorie, categories])


  return (
    <div className="min-h-screen overflow-x-hidden bg-beige-sable transition-colors duration-300 dark:bg-[#111A15]">
      <header className="px-4 pb-6 pt-10 text-center sm:pt-12 md:pt-16">
        <p className="font-body text-xs font-semibold uppercase tracking-widest text-cuivre md:text-sm">
          Alixco Luxe Collection
        </p>
        <h1 className="mt-3 font-title text-4xl font-bold text-vert-profond dark:text-[#F4F1EA] sm:text-5xl md:text-6xl">
          Catalogue
        </h1>
      </header>

      <div className="mx-auto mb-8 w-full max-w-md px-4">
        <div className="relative">
          <Search
            aria-hidden="true"
            className="absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-cuivre/60"
          />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Rechercher un article (ex: Montre, Gourde, Collier...)"
            className="w-full rounded-full border border-[#233329]/15 bg-white px-6 py-3 font-body text-sm text-vert-profond shadow-sm placeholder:text-gray-400 focus:border-cuivre focus:outline-none dark:border-[#C59B27]/20 dark:bg-[#18241D] dark:text-[#F4F1EA] dark:placeholder:text-[#FAF8F5]/40"
            style={{ paddingLeft: '3rem' }}
          />
        </div>
      </div>

      <div className="mb-10 flex flex-wrap items-center justify-center gap-2 px-4 sm:gap-3">
        {[TOUT, ...categoriesFiltre].map((categorie) => {
          const isActive = activeCategorie === categorie
          return (
            <button
              key={categorie}
              type="button"
              onClick={() => setActiveCategorie(categorie)}
              className={`min-h-10 rounded-full px-4 py-2.5 font-body text-sm font-medium transition-all sm:px-6 ${isActive ? 'bg-[#233329] text-[#FAF8F5] shadow-md dark:bg-[#C59B27] dark:text-[#1A1F1C]' : 'border border-[#233329]/15 bg-white text-vert-profond hover:border-[#C59B27] hover:text-[#C59B27] dark:border-[#C59B27]/20 dark:bg-[#18241D] dark:text-[#F4F1EA] dark:hover:border-[#C59B27]'}`}
            >
              {categorie}
            </button>
          )
        })}
      </div>

      {articles.length > 0 ? (
        <div className="container mx-auto grid grid-cols-1 gap-4 px-4 pb-16 sm:grid-cols-2 sm:gap-5 md:grid-cols-3 md:px-8 lg:grid-cols-4 lg:gap-6">
          {articles.map((article) => (
            <ProductCard
              key={article.id}
              article={article}
              categorie={article.categorie}
            />
          ))}
        </div>
      ) : (
        <p className="px-4 pb-16 text-center font-body text-base text-[#233329]/60 dark:text-[#B4BEB7]">
          Aucun article ne correspond à votre recherche.
        </p>
      )}

      <div className="mx-auto flex max-w-7xl justify-center px-4 pb-12 sm:px-6 md:px-8">
        <BoutonRetour label="Retour à l'accueil" />
      </div>
    </div>
  )
}
