const normaliserTexte = (valeur) =>
  String(valeur ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()

const cleTexte = (valeur) =>
  normaliserTexte(valeur).replace(/[^\p{L}\p{N}]+/gu, ' ').trim()

const PRIX_PAR_ID = new Map([
  ['bracelet fin acier grave', 5000],
  ['bracelet fin acier grave 2', 4000],
  ['bracelet jonc grave', 5000],
  ['bracelet corde personnalise', 4000],
  ['bracelet corde personnalise 2', 3000],
  ['bracelet jonc grave 2', 4000],
  ['bracelet jonc grave 3', 8000],
  ['bracelet fin acier grave 4', 8000],
  ['bracelet corde personnalise 3', 8000],
  ['bracelet jonc grave 4', 8000],
  ['bracelet corde grave falone', 3000],
  ['bracelet femme calligraphie arabe', 5000],
  ['bracelet femme argente ej', 5000],
  ['bracelet femme dore fin jummie', 8000],
  ['bracelet corde homme chaine foncee', 5000],
  ['gourmette maillons or', 5000],
  ['gourmette maillons acier', 8000],
  ['gourmette maillons noir', 8000],
  ['gourmette maillons bicolore', 5000],
  ['gourmette maillons or 2', 3000],
  ['gourmette homme chaine doree', 5000],
])

const PRIX_PAR_NOM = new Map([
  ['bracelet fin acier grave variante 1', 5000],
  ['bracelet fin acier grave variante 2', 4000],
  ['bracelet jonc grave variante 1', 5000],
  ['bracelet corde personnalise variante 1', 4000],
  ['bracelet corde personnalise variante 2', 3000],
  ['bracelet jonc grave variante 2', 4000],
  ['bracelet jonc grave variante 3', 8000],
  ['bracelet fin acier grave variante 4', 8000],
  ['bracelet corde personnalise variante 3', 8000],
  ['bracelet jonc grave variante 4', 8000],
  ['bracelet corde grave falone', 3000],
  ['bracelet femme calligraphie arabe', 5000],
  ['bracelet femme argente elegance', 5000],
  ['bracelet femme dore fin', 8000],
  ['bracelet corde homme chaine foncee', 5000],
  ['gourmette maillons or variante 1', 5000],
  ['gourmette maillons acier variante 1', 8000],
  ['gourmette maillons noir variante 1', 8000],
  ['gourmette maillons bicolore variante 1', 5000],
  ['gourmette maillons or variante 2', 3000],
  ['gourmette homme chaine doree', 5000],
])

const idVarianteCollier = 'bracelet fin acier grave 2'
const nomVarianteCollier = 'bracelet fin acier grave variante 2'

export function categorieCatalogueProduit(produit) {
  const id = cleTexte(produit.id)
  const nom = cleTexte(produit.nom ?? produit.name)
  if (id === idVarianteCollier || nom === nomVarianteCollier) return 'colliers'
  return produit.categorieId ?? produit.categorie_id ?? produit.categoryId
}

export function prixCatalogueProduit(produit) {
  const prixSpecifique =
    PRIX_PAR_ID.get(cleTexte(produit.id)) ??
    PRIX_PAR_NOM.get(cleTexte(produit.nom ?? produit.name))
  if (prixSpecifique !== undefined) return prixSpecifique

  const categorieId = normaliserTexte(categorieCatalogueProduit(produit))
  const identite = normaliserTexte(`${produit.id ?? ''} ${produit.nom ?? produit.name ?? ''}`)

  if (categorieId === 'gourdes') return 6000
  if (categorieId === 'colliers') return 4000
  if (categorieId === 'montres') return 8000

  if (['bracelets', 'bracelets-acier', 'bracelets-corde', 'gourmettes'].includes(categorieId)) {
    if (categorieId === 'bracelets-corde' || identite.includes('corde')) return 3000
    if (/gourmette.*acier.*grave/.test(identite)) return 5000
    if (/gourmette|maillon|prestige|epais/.test(identite)) return 8000
    return 5000
  }

  return null
}

export function normaliserPrixCatalogue(produit) {
  const categorieId = categorieCatalogueProduit(produit)
  const prix = prixCatalogueProduit(produit)

  const categorieNormalisee = categorieId === 'colliers' ? 'Colliers' : undefined
  const resultat = { ...produit }
  if (Object.hasOwn(produit, 'categorieId')) resultat.categorieId = categorieId
  if (Object.hasOwn(produit, 'categorie_id')) resultat.categorie_id = categorieId
  if (Object.hasOwn(produit, 'categoryId')) resultat.categoryId = categorieId
  if (categorieNormalisee && Object.hasOwn(produit, 'categorieNom')) {
    resultat.categorieNom = categorieNormalisee
  }
  if (categorieNormalisee && Object.hasOwn(produit, 'categorie_nom')) {
    resultat.categorie_nom = categorieNormalisee
  }
  if (prix === null) return resultat

  resultat.prix = prix
  if (Object.hasOwn(produit, 'prixBase')) resultat.prixBase = prix
  return resultat
}

const cleNom = (produit) => cleTexte(produit.nom ?? produit.name)

const IMAGES_EQUIVALENTES = new Map([
  [
    '/images/produits/couple stainless steel wrist watches available in….jpg',
    '/images/produits/couple stainless steel wrist watches available in… (1).jpg',
  ],
  [
    '/images/produits/683843524672120973 (1).jpg',
    '/images/produits/683843524672120973.jpg',
  ],
  [
    '/images/produits/whatsapp image 2026-12-05 at 21.40.21 (1).jpeg',
    '/images/produits/whatsapp image 2026-12-05 at 21.45.28.jpeg',
  ],
])

const cleImage = (image) => {
  const valeur = String(image ?? '').trim()
  if (/^data:/i.test(valeur)) return valeur
  const normalisee = valeur.toLowerCase()
  return IMAGES_EQUIVALENTES.get(normalisee) ?? normalisee
}

export function dedupliquerProduits(produits, dejaPresents = []) {
  const ids = new Set()
  const noms = new Set()
  const images = new Set()

  const ajouterIdentites = (produit) => {
    if (produit.id) ids.add(normaliserTexte(produit.id))
    const nom = cleNom(produit)
    if (nom) noms.add(nom)
    if (produit.image) images.add(cleImage(produit.image))
  }

  dejaPresents.forEach(ajouterIdentites)

  return produits.filter((produit) => {
    const id = normaliserTexte(produit.id)
    const nom = cleNom(produit)
    const image = produit.image ? cleImage(produit.image) : ''
    if ((id && ids.has(id)) || (nom && noms.has(nom)) || (image && images.has(image))) {
      return false
    }

    ajouterIdentites(produit)
    return true
  })
}
