import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { api } from '../lib/api'
import { categories as categoriesBase } from './products'

const CatalogueContext = createContext(null)

const IMAGE_PAR_DEFAUT = '/images/vierges/gourdes/gourde-vierge-blanche-paille.jpg'

const fusionnerCatalogue = (produitsAjoutes) => {
  const categories = categoriesBase.map((categorie) => ({
    ...categorie,
    articles: [...categorie.articles],
  }))
  const parId = new Map(categories.map((categorie) => [categorie.id, categorie]))

  produitsAjoutes.forEach((produit) => {
    let categorie = parId.get(produit.categorieId)
    if (!categorie) {
      categorie = {
        id: produit.categorieId,
        nom: produit.categorieNom || produit.categorieId,
        articles: [],
      }
      categories.push(categorie)
      parId.set(categorie.id, categorie)
    }

    categorie.articles.push({
      id: produit.id,
      nom: produit.nom,
      image: produit.image || IMAGE_PAR_DEFAUT,
      prixBase: Number(produit.prix) || 0,
      prix: Number(produit.prix) || 0,
      materiau: produit.materiau || categorie.nom,
      description: produit.description || '',
      emplacements: produit.emplacements || [],
      ajouteParAdmin: true,
    })
  })

  return categories
}

export function CatalogueProvider({ children }) {
  const [produitsAjoutes, setProduitsAjoutes] = useState([])

  useEffect(() => {
    let actif = true
    api.produits()
      .then((produits) => {
        if (actif && Array.isArray(produits)) setProduitsAjoutes(produits)
      })
      .catch(() => {})
    return () => { actif = false }
  }, [])

  const ajouterProduit = useCallback((produit) => {
    setProduitsAjoutes((precedents) => [
      produit,
      ...precedents.filter((element) => element.id !== produit.id),
    ])
  }, [])

  const categories = useMemo(
    () => fusionnerCatalogue(produitsAjoutes),
    [produitsAjoutes],
  )

  const findProductById = useCallback(
    (id) => {
      if (!id) return null
      for (const categorie of categories) {
        const article = categorie.articles.find((element) => element.id === id)
        if (article) {
          return {
            article: { ...article, prix: article.prix ?? article.prixBase ?? 0 },
            category: categorie,
          }
        }
      }
      return null
    },
    [categories],
  )

  const valeur = useMemo(
    () => ({ categories, ajouterProduit, findProductById }),
    [categories, ajouterProduit, findProductById],
  )

  return (
    <CatalogueContext.Provider value={valeur}>
      {children}
    </CatalogueContext.Provider>
  )
}

export function useCatalogue() {
  const contexte = useContext(CatalogueContext)
  if (!contexte) {
    throw new Error('useCatalogue doit être utilisé dans CatalogueProvider.')
  }
  return contexte
}
