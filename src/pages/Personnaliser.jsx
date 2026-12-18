import { useMemo, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ShoppingBag, Check, AlertCircle, Copy, Store, Truck } from 'lucide-react'
import BoutonFermer from '../components/BoutonFermer'
import BoutonRetour from '../components/BoutonRetour'
import { useCatalogue } from '../data/CatalogueContext'
import { afficherPrix, buildWhatsappUrl, WHATSAPP_NUMBER, genererIdCommande } from '../lib/format'
import { creerCommande } from '../lib/api'

const AUTRE_EMPLACEMENT = 'Autre emplacement à préciser'

const POLICES = [
  { value: 'Great Vibes', label: 'Great Vibes — calligraphie', css: "'Great Vibes', cursive", category: 'Calligraphie' },
  { value: 'Allura', label: 'Allura — calligraphie', css: "'Allura', cursive", category: 'Calligraphie' },
  { value: 'Parisienne', label: 'Parisienne — calligraphie', css: "'Parisienne', cursive", category: 'Calligraphie' },
  { value: 'Monsieur La Doulaise', label: 'Monsieur La Doulaise — calligraphie', css: "'Monsieur La Doulaise', cursive", category: 'Calligraphie' },
  { value: 'Dancing Script', label: 'Dancing Script — manuscrite', css: "'Dancing Script', cursive", category: 'Manuscrite' },
  { value: 'Sacramento', label: 'Sacramento — manuscrite', css: "'Sacramento', cursive", category: 'Manuscrite' },
  { value: 'Pacifico', label: 'Pacifico — manuscrite', css: "'Pacifico', cursive", category: 'Manuscrite' },
  { value: 'Satisfy', label: 'Satisfy — manuscrite', css: "'Satisfy', cursive", category: 'Manuscrite' },
  { value: 'Caveat', label: 'Caveat — manuscrit naturel', css: "'Caveat', cursive", category: 'Manuscrite' },
  { value: 'Playfair Display', label: 'Playfair Display — serif élégante', css: "'Playfair Display', serif", category: 'Serif' },
  { value: 'Cormorant Garamond', label: 'Cormorant Garamond — serif classique', css: "'Cormorant Garamond', serif", category: 'Serif' },
  { value: 'Cinzel', label: 'Cinzel — serif romaine', css: "'Cinzel', serif", category: 'Serif' },
  { value: 'Montserrat', label: 'Montserrat — sans-serif moderne', css: "'Montserrat', sans-serif", category: 'Sans-serif' },
  { value: 'Poppins', label: 'Poppins — sans-serif épurée', css: "'Poppins', sans-serif", category: 'Sans-serif' },
  { value: 'Bebas Neue', label: 'Bebas Neue — affiche majuscules', css: "'Bebas Neue', sans-serif", category: 'Affiche', extra: { letterSpacing: '0.08em' } },
  { value: 'Monogramme', label: 'Monogramme — majuscules espacées', css: "'Montserrat', sans-serif", category: 'Monogramme', extra: { letterSpacing: '0.28em', textTransform: 'uppercase', fontWeight: 600 } },
]

const getPoliceStyle = (value) => {
  const p = POLICES.find((x) => x.value === value) || POLICES[0]
  return { fontFamily: p.css, ...(p.extra || {}) }
}

const COULEURS_AGENDA = [
  { nom: 'Noir', hex: '#1F1F1F' },
  { nom: 'Marron camel', hex: '#A06A43' },
  { nom: 'Vert forêt', hex: '#233329' },
  { nom: 'Bordeaux', hex: '#6D2C3A' },
  { nom: 'Bleu marine', hex: '#1E3557' },
  { nom: 'Beige crème', hex: '#E8DCCB', bord: true },
]

const COULEURS_PAR_CATEGORIE = {
  gourdes: [
    { nom: 'Noir mat', hex: '#1F1F1F' },
    { nom: 'Blanc perle', hex: '#F3EEE8', bord: true },
    { nom: 'Rose poudré', hex: '#D9A7B0' },
    { nom: 'Bleu nuit', hex: '#243A5E' },
    { nom: 'Vert forêt', hex: '#233329' },
    { nom: 'Doré', hex: '#C59B27' },
  ],
  agendas: COULEURS_AGENDA,
  stylos: COULEURS_AGENDA,
  bic: COULEURS_AGENDA,
  portefeuilles: [
    { nom: 'Noir', hex: '#1F1F1F' },
    { nom: 'Marron', hex: '#7A4A2E' },
  ],
  montres: [
    { nom: 'Or', hex: '#D4AF37' },
    { nom: 'Argent', hex: '#C9CED6' },
  ],
  colliers: [
    { nom: 'Or', hex: '#D4AF37' },
    { nom: 'Argent', hex: '#C9CED6' },
  ],
  metal: [
    { nom: 'Or (Doré)', hex: '#D4AF37' },
    { nom: 'Argent (Argenté)', hex: '#C9CED6' },
    { nom: 'Noir', hex: '#1F1F1F' },
  ],
  'bracelets-corde': [
    { nom: 'Noir', hex: '#1F1F1F' },
    { nom: 'Rose', hex: '#D8A7B5' },
    { nom: 'Rouge', hex: '#B23A48' },
    { nom: 'Beige / Doré', hex: '#D8C29A', bord: true },
  ],
}

const COULEURS_DEFAUT = [
  { nom: 'Or (Doré)', hex: '#D4AF37' },
  { nom: 'Argent (Argenté)', hex: '#C9CED6' },
  { nom: 'Noir', hex: '#1F1F1F' },
]

function getCouleursForProduit(categoryId, article) {
  const identite = `${article?.id || ''} ${article?.nom || ''}`.toLowerCase()
  if (identite.includes('corde') || categoryId === 'bracelets-corde') {
    return COULEURS_PAR_CATEGORIE['bracelets-corde']
  }
  if (categoryId === 'bracelets' || categoryId === 'bracelets-acier' || categoryId === 'gourmettes') {
    return COULEURS_PAR_CATEGORIE.metal
  }
  if (categoryId === 'portefeuilles') {
    return COULEURS_PAR_CATEGORIE.portefeuilles
  }
  return COULEURS_PAR_CATEGORIE[categoryId] || COULEURS_DEFAUT
}

function getEmplacements(categoryId, article) {
  const map = {
    gourdes: ['Centré horizontal', 'Vertical', 'Sur le couvercle'],
    colliers: ['Sur la plaque', 'Sur le fermoir'],
    montres: ['Dos du boîtier', 'Sur le bracelet'],
    gourmettes: ['Sur la plaque', 'Intérieur de la plaque', 'Sur le fermoir'],
    bracelets: ['Sur la plaque', 'Intérieur du bracelet', 'Sur le fermoir'],
    'bracelets-acier': ['Sur la plaque', 'Intérieur du bracelet'],
    'bracelets-corde': ['Sur la plaque', 'Sur le fermoir'],
    agendas: ['Sur la couverture', 'En bas à droite', 'À l’intérieur / première page', 'Sur le stylo assorti'],
    portefeuilles: ['Centré horizontal', 'À l’intérieur', 'En bas à droite'],
    stylos: ['Centré horizontal', 'Sur le clip / capuchon'],
    bic: ['Centré horizontal', 'Sur le clip / capuchon'],
    defaut: ['Centré horizontal', 'Sur la plaque'],
  }
  const obsolete = /face\s+(avant|arrière)|devant\s*\/\s*derrière|\bdevant\b|\bderrière\b|\bverso\b|face extérieure/i
  if (Array.isArray(article?.emplacements) && article.emplacements.length > 0) {
    const base = article.emplacements.filter((e) => !obsolete.test(String(e)))
    if (base.length > 0) return [...base, AUTRE_EMPLACEMENT]
  }
  return [...(map[categoryId] || map.defaut), AUTRE_EMPLACEMENT]
}

export default function Personnaliser() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { findProductById } = useCatalogue()
  const result = findProductById(id)

  const [gravure, setGravure] = useState('')
  const [emplacement, setEmplacement] = useState('')
  const [emplacementAutre, setEmplacementAutre] = useState('')
  const [police, setPolice] = useState('Great Vibes')
  const [couleur, setCouleur] = useState('')
  const [consignes, setConsignes] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [modeReception, setModeReception] = useState('livraison')
  const [form, setForm] = useState({
    nom: '',
    whatsapp: '',
    ville: '',
    quartier: '',
    notes: '',
  })
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [orderId, setOrderId] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [apiError, setApiError] = useState('')
  const [copied, setCopied] = useState(false)

  const isGourde = result?.category?.id === 'gourdes'
  const typeGourdeOptions = ['Isothermique', 'Bois']
  const [typeGourde, setTypeGourde] = useState('')
  const typeGourdeEffectif = isGourde
    ? (typeGourdeOptions.includes(typeGourde) ? typeGourde : (result?.article?.typeGourde || 'Isothermique'))
    : null
  const emplacements = useMemo(
    () => getEmplacements(result?.category?.id, result?.article),
    [result?.category?.id, result?.article],
  )
  const couleursDisponibles = useMemo(() => {
    if (isGourde && typeGourdeEffectif !== 'Isothermique') return []
    return getCouleursForProduit(result?.category?.id, result?.article)
  }, [isGourde, typeGourdeEffectif, result?.category?.id, result?.article])
  const couleurEffective = !isGourde || typeGourdeEffectif === 'Isothermique'
    ? (couleur && couleursDisponibles.some((c) => c.nom === couleur) ? couleur : (couleursDisponibles[0]?.nom || ''))
    : 'Naturel (bois)'

  if (!result) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF8F5] transition-colors duration-300 dark:bg-[#111A15]">
        <div className="text-center">
          <p className="font-body text-lg text-[#233329]/70 dark:text-[#B4BEB7]">
            Article introuvable.
          </p>
          <button
            onClick={() => navigate('/articles')}
            className="mt-4 font-body text-sm text-[#C59B27] underline underline-offset-4 hover:text-[#C59B27]/80"
          >
            Retour au catalogue
          </button>
        </div>
      </div>
    )
  }

  const { article, category } = result
  const prix = article.prix ?? article.prixBase ?? 5000
  const categoryNom = category.nom
  const apercuUrl = (() => {
    try {
      return new URL(article.image, window.location.origin).href
    } catch {
      return article.image
    }
  })()
  const emplacementFinal = emplacement === AUTRE_EMPLACEMENT ? (emplacementAutre.trim() || emplacement) : emplacement
  const lieuLivraison = modeReception === 'livraison'
    ? [form.ville.trim(), form.quartier.trim()].filter(Boolean).join(', ')
    : 'Retrait en boutique'
  const remarques = [
    `Mode: ${modeReception === 'livraison' ? 'Livraison' : 'Retrait en boutique'}`,
    consignes.trim() ? `Consignes: ${consignes.trim()}` : '',
    form.notes.trim() ? `Note: ${form.notes.trim()}` : '',
  ].filter(Boolean).join(' | ')

  const validate = () => {
    const e = {}
    if (isGourde && !typeGourdeEffectif) e.typeGourde = 'Choisissez le type de gourde'
    if (couleursDisponibles.length > 0 && !couleurEffective) e.couleur = 'Choisissez une couleur'
    if (!emplacement) e.emplacement = "Choisissez l'emplacement / la disposition de la gravure"
    if (emplacement === AUTRE_EMPLACEMENT && !emplacementAutre.trim()) e.emplacementAutre = "Précisez l'emplacement souhaité"
    if (!form.nom.trim()) e.nom = 'Le nom et prénom sont requis'
    if (!form.whatsapp.trim()) e.whatsapp = 'Le numéro de téléphone / WhatsApp est requis'
    else if (!/^\+?\d{8,15}$/.test(form.whatsapp.replace(/\s/g, '')))
      e.whatsapp = 'Numéro invalide (8 à 15 chiffres)'
    if (modeReception === 'livraison') {
      if (!form.ville.trim()) e.ville = 'La ville est requise pour la livraison'
      if (!form.quartier.trim()) e.quartier = 'Le quartier est requis pour la livraison'
    }
    return e
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      return
    }
    setSubmitting(true)
    setApiError('')
    const referenceLocale = genererIdCommande()
    const payload = {
      client_nom: form.nom.trim(),
      client_telephone: form.whatsapp.trim(),
      client_ville: lieuLivraison,
      article_nom: article.nom,
      materiau: isGourde ? `Gourde ${typeGourdeEffectif}` : categoryNom,
      texte_gravure: gravure.trim(),
      police,
      couleur_gravure: couleurEffective,
      emplacement_gravure: emplacementFinal,
      remarques_gravure: remarques,
      prix_total: prix,
    }
    let reference = referenceLocale
    try {
      const commande = await creerCommande(payload)
      reference = commande?.reference || commande?.id || referenceLocale
    } catch {
      reference = referenceLocale
    }

    const commandeLocale = {
      reference,
      statut: 'en cours',
      createdAt: new Date().toISOString(),
      ...payload,
    }
    try {
      const key = 'alixco_commandes_locales'
      const existantes = JSON.parse(localStorage.getItem(key) || '[]')
      existantes.unshift(commandeLocale)
      localStorage.setItem(key, JSON.stringify(existantes.slice(0, 50)))
      localStorage.setItem('alixco_derniere_commande', JSON.stringify(commandeLocale))
    } catch {
      // stockage local indisponible : la commande reste transmise via WhatsApp
    }

    setOrderId(reference)
    const message = [
      'Bonjour Alixco Luxe, je souhaite finaliser une commande personnalisée.',
      '',
      `Référence : ${reference}`,
      '',
      "--- Aperçu de l'article choisi ---",
      `Aperçu modèle : ${article.nom} — ${categoryNom}`,
      `Lien de l'aperçu : ${apercuUrl}`,
      `Catégorie : ${categoryNom}`,
      ...(isGourde ? [`Type / matière : ${typeGourdeEffectif}`] : []),
      `Couleur choisie : ${couleurEffective}`,
      `Prix : ${afficherPrix(prix)} FCFA`,
      `Texte gravé : ${gravure.trim() || 'Aucune gravure'}`,
      `Police : ${police}`,
      `Emplacement / disposition : ${emplacementFinal || '-'}`,
      `Consignes particulières : ${consignes.trim() || 'Aucune'}`,
      '',
      '--- Coordonnées client ---',
      `Nom et prénom : ${form.nom.trim()}`,
      `Téléphone / WhatsApp : ${form.whatsapp.trim()}`,
      `Mode de réception : ${modeReception === 'livraison' ? 'Livraison' : 'Retrait en boutique'}`,
      ...(modeReception === 'livraison'
        ? [`Ville : ${form.ville.trim()}`, `Quartier : ${form.quartier.trim()}`]
        : []),
      `Note complémentaire : ${form.notes.trim() || 'Non précisée'}`,
    ].join('\n')
    const whatsappUrl = buildWhatsappUrl(WHATSAPP_NUMBER, message)
    setSubmitted(true)
    setSubmitting(false)
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer')
  }

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }))
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  const closeModal = () => {
    setModalOpen(false)
    setSubmitted(false)
    setErrors({})
    setApiError('')
    setCopied(false)
  }

  const openModal = () => {
    const e = {}
    if (!emplacement) e.emplacement = "Choisissez l'emplacement / la disposition de la gravure"
    if (emplacement === AUTRE_EMPLACEMENT && !emplacementAutre.trim()) e.emplacementAutre = "Précisez l'emplacement souhaité"
    setErrors(e)
    setApiError('')
    if (Object.keys(e).length === 0) setModalOpen(true)
  }

  const copyOrderId = async () => {
    try {
      await navigator.clipboard.writeText(orderId)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  const whatsappMessage = [
    'Bonjour Alixco Luxe, je souhaite finaliser une commande personnalisée.',
    '',
    `Référence : ${orderId || 'en cours'}`,
    '',
    "--- Aperçu de l'article choisi ---",
    `Aperçu modèle : ${article.nom} — ${categoryNom}`,
    `Lien de l'aperçu : ${apercuUrl}`,
    `Catégorie : ${categoryNom}`,
    ...(isGourde ? [`Type / matière : ${typeGourdeEffectif}`] : []),
    `Couleur choisie : ${couleurEffective}`,
    `Prix : ${afficherPrix(prix)} FCFA`,
    `Texte gravé : ${gravure.trim() || 'Aucune gravure'}`,
    `Police : ${police}`,
    `Emplacement / disposition : ${emplacementFinal || '-'}`,
    `Consignes particulières : ${consignes.trim() || 'Aucune'}`,
    '',
    '--- Coordonnées client ---',
    `Nom et prénom : ${form.nom.trim() || '-'}`,
    `Téléphone / WhatsApp : ${form.whatsapp.trim() || '-'}`,
    `Mode de réception : ${modeReception === 'livraison' ? 'Livraison' : 'Retrait en boutique'}`,
    ...(modeReception === 'livraison'
      ? [`Ville : ${form.ville.trim() || '-'}`, `Quartier : ${form.quartier.trim() || '-'}`]
      : []),
    `Note complémentaire : ${form.notes.trim() || 'Non précisée'}`,
  ].join('\n')

  const gravurePreview = gravure.trim() || 'Votre texte ici'

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#FAF8F5] transition-colors duration-300 dark:bg-[#111A15]">
      <BoutonFermer
        label="Fermer et revenir au catalogue"
        onFermer={() => navigate('/articles')}
        className="absolute right-4 top-4 z-10"
      />

      <div className="mx-auto grid max-w-6xl grid-cols-1 items-start gap-6 px-4 py-6 pt-16 sm:px-6 lg:grid-cols-2 lg:items-start lg:gap-10 lg:px-10 lg:py-10 lg:pt-10">

        <div className="min-w-0 lg:sticky lg:top-24 lg:self-start">
          <div className="overflow-hidden rounded-2xl border border-[#233329]/10 bg-white shadow-sm dark:border-[#C59B27]/20 dark:bg-[#18241D]">
            <img
              src={article.image}
              alt={article.nom}
              className="aspect-[4/5] max-h-[72vh] w-full object-cover sm:max-h-[78vh] lg:aspect-auto lg:h-[min(calc(100vh-8rem),820px)] lg:max-h-none"
            />
          </div>
          <p className="mt-3 text-center font-body text-xs text-[#233329]/45 dark:text-[#B4BEB7]">
            Aperçu du produit — la gravure est réalisée selon vos indications.
          </p>
        </div>

        <div className="flex min-w-0 flex-col justify-start lg:max-h-[min(calc(100vh-8rem),860px)] lg:overflow-y-auto lg:pr-2 scroll-polices">
          <p className="font-body text-xs font-semibold uppercase tracking-[0.2em] text-[#C59B27]">
            {categoryNom}
          </p>

          <h1 className="mt-2 font-title text-3xl font-bold text-[#233329] dark:text-[#F4F1EA] md:text-4xl">
            {article.nom}
          </h1>

          {article.description && (
            <p className="mt-2 font-body text-sm leading-relaxed text-[#233329]/60 dark:text-[#B4BEB7]">
              {article.description}
            </p>
          )}

          <p className="mt-3 font-body text-2xl font-semibold text-[#233329] dark:text-[#F4F1EA]">
            {afficherPrix(prix)} <span className="text-base font-normal text-[#233329]/55 dark:text-[#B4BEB7]">FCFA</span>
          </p>

          <div className="my-6 h-px bg-[#233329]/10 dark:bg-[#C59B27]/20" />

          <div className="space-y-4">
            {isGourde && (
              <div>
                <p className="font-body text-sm font-medium text-[#233329] dark:text-[#F4F1EA]">
                  Type / matière <span className="text-red-500">*</span>
                </p>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {typeGourdeOptions.map((opt) => {
                    const actif = typeGourdeEffectif === opt
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => { setTypeGourde(opt); setCouleur(''); if (errors.typeGourde) setErrors((p) => ({ ...p, typeGourde: undefined })) }}
                        className={`rounded-xl border px-3 py-2.5 font-body text-sm font-medium transition ${actif ? 'border-[#C59B27] bg-[#C59B27]/10 text-[#233329] ring-1 ring-[#C59B27]/30 dark:text-[#F4F1EA]' : 'border-[#233329]/15 bg-white text-[#233329]/75 hover:border-[#C59B27]/50 dark:border-[#C59B27]/20 dark:bg-[#1E2E25] dark:text-[#B4BEB7]'}`}
                        aria-pressed={actif}
                      >
                        {opt}
                      </button>
                    )
                  })}
                </div>
                <p className="mt-1.5 font-body text-[11px] text-[#233329]/55 dark:text-[#B4BEB7]">
                  {typeGourdeEffectif === 'Bois' ? 'Finition bois naturel — la gravure ressort sur le bois.' : 'Gourde isotherme — choisissez la couleur ci-dessous.'}
                </p>
                {errors.typeGourde && <p className="mt-1 flex items-center gap-1 font-body text-xs text-red-500"><AlertCircle size={12} /> {errors.typeGourde}</p>}
              </div>
            )}

            {couleursDisponibles.length > 0 && (
              <div>
                <p className="font-body text-sm font-medium text-[#233329] dark:text-[#F4F1EA]">
                  Couleur du produit <span className="text-red-500">*</span>
                </p>
                <div className="mt-2 flex flex-wrap gap-3">
                  {couleursDisponibles.map((c) => {
                    const actif = couleurEffective === c.nom
                    const checkDark = ['Blanc perle', 'Beige crème', 'Beige / Doré', 'Argent (Argenté)', 'Argent', 'Or (Doré)'].includes(c.nom)
                    return (
                      <button
                        key={c.nom}
                        type="button"
                        onClick={() => { setCouleur(c.nom); if (errors.couleur) setErrors((p) => ({ ...p, couleur: undefined })) }}
                        className="group flex flex-col items-center gap-1.5"
                        aria-pressed={actif}
                        aria-label={`Couleur ${c.nom}`}
                        title={c.nom}
                      >
                        <span className={`relative flex h-9 w-9 items-center justify-center rounded-full transition ${actif ? 'ring-2 ring-[#C59B27] ring-offset-2 ring-offset-[#FAF8F5] dark:ring-offset-[#111A15]' : 'ring-1 ring-[#233329]/15 hover:ring-[#C59B27]/60 dark:ring-[#C59B27]/25'}`}>
                          <span className={`h-7 w-7 rounded-full ${c.bord ? 'border border-[#233329]/15' : ''}`} style={{ backgroundColor: c.hex }} />
                          {actif && <Check size={13} className={`absolute ${checkDark ? 'text-[#233329]' : 'text-white'}`} strokeWidth={3} />}
                        </span>
                        <span className={`max-w-[68px] text-center font-body text-[10px] leading-tight ${actif ? 'font-semibold text-[#C59B27]' : 'text-[#233329]/60 dark:text-[#B4BEB7]'}`}>{c.nom}</span>
                      </button>
                    )
                  })}
                </div>
                {errors.couleur && <p className="mt-2 flex items-center gap-1 font-body text-xs text-red-500"><AlertCircle size={12} /> {errors.couleur}</p>}
              </div>
            )}

            <div>
              <label htmlFor="emplacement" className="font-body text-sm font-medium text-[#233329] dark:text-[#F4F1EA]">
                Emplacement / disposition <span className="text-red-500">*</span>
              </label>
              <select
                id="emplacement"
                value={emplacement}
                onChange={(e) => { setEmplacement(e.target.value); if (errors.emplacement) setErrors((p) => ({ ...p, emplacement: undefined })) }}
                className={`mt-1.5 w-full rounded-lg border bg-white px-3 py-2.5 font-body text-sm text-[#233329] outline-none transition-colors focus:ring-2 focus:ring-[#C59B27]/20 dark:bg-[#1E2E25] dark:text-[#F4F1EA] ${errors.emplacement ? 'border-red-400' : 'border-[#233329]/15 focus:border-[#C59B27] dark:border-[#C59B27]/20 dark:focus:border-[#D4AE3A]'}`}
              >
                <option value="">Choisir l'emplacement…</option>
                {emplacements.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
              {errors.emplacement && <p className="mt-1 flex items-center gap-1 font-body text-xs text-red-500"><AlertCircle size={12} /> {errors.emplacement}</p>}
              {emplacement === AUTRE_EMPLACEMENT && (
                <input
                  type="text"
                  value={emplacementAutre}
                  onChange={(e) => { setEmplacementAutre(e.target.value); if (errors.emplacementAutre) setErrors((p) => ({ ...p, emplacementAutre: undefined })) }}
                  placeholder="Précisez l'emplacement exact…"
                  className={`mt-2 w-full rounded-lg border bg-white px-3 py-2.5 font-body text-sm text-[#233329] placeholder-[#233329]/35 outline-none transition-colors focus:ring-2 focus:ring-[#C59B27]/20 dark:bg-[#1E2E25] dark:text-[#F4F1EA] dark:placeholder-[#B4BEB7]/70 ${errors.emplacementAutre ? 'border-red-400' : 'border-[#233329]/15 focus:border-[#C59B27] dark:border-[#C59B27]/20 dark:focus:border-[#D4AE3A]'}`}
                />
              )}
              {errors.emplacementAutre && <p className="mt-1 flex items-center gap-1 font-body text-xs text-red-500"><AlertCircle size={12} /> {errors.emplacementAutre}</p>}
            </div>

            <div>
              <div className="flex items-center justify-between gap-3">
                <label htmlFor="gravure" className="font-body text-sm font-medium text-[#233329] dark:text-[#F4F1EA]">
                  Texte à graver
                </label>
                <span className="font-body text-xs text-[#233329]/45 dark:text-[#B4BEB7]">{gravure.length}/40</span>
              </div>
              <textarea
                id="gravure"
                rows={2}
                maxLength={40}
                value={gravure}
                onChange={(e) => setGravure(e.target.value)}
                placeholder="Ex : ASIYA, Joyeux Anniversaire Marie…"
                style={{ ...getPoliceStyle(police), fontSize: '1.1rem', lineHeight: '1.5' }}
                className="mt-1.5 w-full resize-none rounded-lg border border-[#233329]/15 bg-white px-3 py-2.5 text-[#233329] placeholder-[#233329]/35 outline-none transition-colors focus:border-[#C59B27] focus:ring-2 focus:ring-[#C59B27]/20 dark:border-[#C59B27]/20 dark:bg-[#1E2E25] dark:text-[#F4F1EA] dark:placeholder-[#B4BEB7]/70 dark:focus:border-[#D4AE3A]"
              />
              <div className="mt-2 flex items-start gap-2 rounded-lg border border-amber-300/70 bg-amber-50 px-3 py-2 dark:border-[#C59B27]/40 dark:bg-[#C59B27]/10">
                <AlertCircle size={14} className="mt-0.5 shrink-0 text-amber-700 dark:text-[#E7C96A]" />
                <p className="font-body text-[11px] leading-relaxed text-amber-900 dark:text-[#F2E6BF]">
                  <span className="font-semibold">Important :</span> l&apos;orthographe, la casse et les espaces saisis seront strictement respectés lors de la gravure. Merci de vérifier avant de valider.
                </p>
              </div>
            </div>

            <div>
              <label htmlFor="police" className="font-body text-sm font-medium text-[#233329] dark:text-[#F4F1EA]">
                Style de police
              </label>
              <div className="relative mt-1.5">
                <select
                  id="police"
                  value={police}
                  onChange={(e) => setPolice(e.target.value)}
                  className="w-full appearance-none rounded-lg border border-[#233329]/15 bg-white px-3 py-2.5 pr-9 font-body text-sm text-[#233329] outline-none transition-colors focus:border-[#C59B27] focus:ring-2 focus:ring-[#C59B27]/20 dark:border-[#C59B27]/20 dark:bg-[#1E2E25] dark:text-[#F4F1EA] dark:focus:border-[#D4AE3A]"
                  style={getPoliceStyle(police)}
                >
                  {['Calligraphie', 'Manuscrite', 'Serif', 'Sans-serif', 'Affiche', 'Monogramme'].map((group) => (
                    <optgroup key={group} label={group}>
                      {POLICES.filter((p) => p.category === group).map((p) => (
                        <option key={p.value} value={p.value} style={{ fontFamily: p.css, ...(p.extra || {}) }}>
                          {p.label}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#233329]/50 dark:text-[#B4BEB7]" aria-hidden="true">▾</span>
              </div>
            </div>

            <div>
              <label htmlFor="consignes" className="font-body text-sm font-medium text-[#233329] dark:text-[#F4F1EA]">
                Consignes particulières <span className="text-[#233329]/40 dark:text-[#B4BEB7]/80">(optionnel)</span>
              </label>
              <textarea
                id="consignes"
                rows={2}
                value={consignes}
                onChange={(e) => setConsignes(e.target.value)}
                placeholder="Ex : ajouter un cœur, symbole infini, respecter les majuscules…"
                className="mt-1.5 w-full resize-none rounded-lg border border-[#233329]/15 bg-white px-3 py-2.5 font-body text-sm text-[#233329] placeholder-[#233329]/35 outline-none transition-colors focus:border-[#C59B27] focus:ring-2 focus:ring-[#C59B27]/20 dark:border-[#C59B27]/20 dark:bg-[#1E2E25] dark:text-[#F4F1EA] dark:placeholder-[#B4BEB7]/70 dark:focus:border-[#D4AE3A]"
              />
            </div>
          </div>

          <div className="mt-4 rounded-lg border border-[#C59B27]/30 bg-[#C59B27]/[0.08] px-4 py-3 dark:bg-[#C59B27]/10">
            <p className="font-body text-[11px] uppercase tracking-wider text-[#C59B27]">
              Aperçu de la gravure
            </p>
            <p
              className={`mt-1.5 break-words text-xl text-[#233329] dark:text-[#F4F1EA] ${gravure.trim() ? '' : 'opacity-40'}`}
              style={getPoliceStyle(police)}
            >
              « {gravurePreview} »
            </p>
            <p className="mt-1.5 font-body text-[11px] text-[#233329]/55 dark:text-[#B4BEB7]">
              {isGourde ? `${typeGourdeEffectif} · ` : ''}{emplacementFinal || 'Emplacement à confirmer'} · {police}
            </p>
          </div>

          <button
            onClick={openModal}
            className="mt-8 flex w-full items-center justify-center gap-3 rounded-xl bg-[#233329] px-6 py-4 font-body text-sm font-semibold uppercase tracking-wide text-[#FAF8F5] transition-colors hover:bg-[#2f4639] dark:bg-[#C59B27] dark:text-[#1A1F1C] dark:hover:bg-[#d4aa3a]"
          >
            <ShoppingBag size={18} />
            Commander cet article
          </button>

          <p className="mt-4 text-center font-body text-xs text-[#233329]/45 dark:text-[#B4BEB7]">
            Livraison partout au Bénin ou retrait en boutique
          </p>
        </div>
      </div>

      <div className="mx-auto flex max-w-6xl justify-center px-4 pb-12 sm:px-6 lg:px-10">
        <BoutonRetour label="Retour au catalogue" to="/articles" />
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#111A15]/60 p-0 backdrop-blur-[2px] sm:items-center sm:p-4">
          <div
            className="absolute inset-0"
            onClick={closeModal}
            aria-hidden="true"
          />

          <div className="relative max-h-[92dvh] w-full overflow-y-auto rounded-t-2xl border border-[#233329]/10 bg-[#FAF8F5] p-5 shadow-2xl transition-colors duration-300 dark:border-[#C59B27]/20 dark:bg-[#18241D] sm:max-h-[90vh] sm:max-w-lg sm:rounded-2xl sm:p-6 md:p-8">
            <BoutonFermer
              onFermer={closeModal}
              label="Fermer"
              className="absolute right-4 top-4"
            />

            {submitted ? (
              <div className="py-6 text-center sm:py-8">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#C59B27]/15 ring-4 ring-[#C59B27]/10">
                  <Check size={30} className="text-[#C59B27]" />
                </div>
                <p className="mt-5 font-body text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C59B27]">Alixco Luxe</p>
                <h2 className="mt-2 font-title text-3xl font-bold text-[#233329] dark:text-[#F4F1EA]">
                  Commande bien prise en compte
                </h2>
                <div className="mx-auto mt-4 inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-4 py-2 dark:border-amber-500/30 dark:bg-amber-500/10">
                  <span className="h-2 w-2 rounded-full bg-amber-500" aria-hidden="true" />
                  <span className="font-body text-xs font-semibold text-amber-800 dark:text-amber-300">Statut : En cours</span>
                </div>
                <p className="mx-auto mt-4 max-w-sm font-body text-sm leading-relaxed text-[#233329]/70 dark:text-[#B4BEB7]">
                  Merci {form.nom.trim().split(/\s+/)[0] || ''}. Votre commande a bien été prise en compte et est actuellement <span className="font-semibold text-[#233329] dark:text-[#F4F1EA]">en cours</span> de traitement.
                </p>

                <div className="mt-6 rounded-2xl border border-[#C59B27]/25 bg-white p-5 text-left shadow-sm dark:bg-[#1E2E25]">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-body text-[10px] font-semibold uppercase tracking-[0.16em] text-[#233329]/45 dark:text-[#B4BEB7]">Référence</p>
                      <p className="mt-1 font-body text-2xl font-bold tracking-wider text-[#C59B27]">{orderId}</p>
                    </div>
                    <button
                      onClick={copyOrderId}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#233329]/10 px-3 py-2 font-body text-xs text-[#233329]/70 transition hover:border-[#C59B27]/40 hover:text-[#C59B27] dark:border-[#C59B27]/20 dark:text-[#B4BEB7]"
                    >
                      <Copy size={13} />
                      {copied ? 'Copié !' : 'Copier'}
                    </button>
                  </div>
                  <div className="mt-4 space-y-2 border-t border-[#233329]/8 pt-4 dark:border-[#C59B27]/15">
                    <div className="flex items-center gap-3">
                      <img src={article.image} alt={article.nom} className="h-14 w-14 rounded-lg object-cover" />
                      <div>
                        <p className="font-body text-sm text-[#233329] dark:text-[#F4F1EA]"><span className="text-[#233329]/50 dark:text-[#B4BEB7]">Article :</span> {article.nom}</p>
                        {isGourde && <p className="font-body text-sm text-[#233329] dark:text-[#F4F1EA]"><span className="text-[#233329]/50 dark:text-[#B4BEB7]">Type / matière :</span> {typeGourdeEffectif}</p>}
                    <p className="font-body text-sm text-[#233329] dark:text-[#F4F1EA]"><span className="text-[#233329]/50 dark:text-[#B4BEB7]">Couleur :</span> {couleurEffective}</p>
                      </div>
                    </div>
                    <p className="font-body text-sm text-[#233329] dark:text-[#F4F1EA]"><span className="text-[#233329]/50 dark:text-[#B4BEB7]">Gravure :</span> <span style={getPoliceStyle(police)}>{gravure.trim() || 'Aucune'}</span></p>
                  </div>
                </div>

                <a
                  href={buildWhatsappUrl(WHATSAPP_NUMBER, whatsappMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 block w-full rounded-xl bg-[#25D366] px-6 py-3 text-center font-body text-sm font-semibold text-white transition-colors hover:bg-[#1fb85a]"
                >
                  Continuer sur WhatsApp
                </a>
              </div>
) : (
              <>
                <h2 className="font-title text-2xl font-bold text-[#233329] dark:text-[#F4F1EA]">
                  Finaliser la commande
                </h2>
                <p className="mt-1 font-body text-sm text-[#233329]/60 dark:text-[#B4BEB7]">
                  Vérifiez votre personnalisation puis renseignez vos coordonnées.
                </p>

                <div className="mt-5 rounded-xl border border-[#C59B27]/20 bg-white px-4 py-4 dark:bg-[#1E2E25]">
                  <p className="font-body text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C59B27]">Récapitulatif</p>
                  <div className="mt-3 space-y-2">
                    <div className="flex items-center gap-3">
                      <img src={article.image} alt={article.nom} className="h-14 w-14 rounded-lg object-cover" />
                      <div>
                        <p className="font-body text-sm text-[#233329] dark:text-[#F4F1EA]"><span className="text-[#233329]/50 dark:text-[#B4BEB7]">Article :</span> {article.nom}</p>
                        {isGourde && <p className="font-body text-sm text-[#233329] dark:text-[#F4F1EA]"><span className="text-[#233329]/50 dark:text-[#B4BEB7]">Type / matière :</span> {typeGourdeEffectif}</p>}
                    <p className="font-body text-sm text-[#233329] dark:text-[#F4F1EA]"><span className="text-[#233329]/50 dark:text-[#B4BEB7]">Couleur :</span> {couleurEffective}</p>
                      </div>
                    </div>
                    <p className="font-body text-sm text-[#233329] dark:text-[#F4F1EA]"><span className="text-[#233329]/50 dark:text-[#B4BEB7]">Prix :</span> {afficherPrix(prix)} FCFA</p>
                    <p className="font-body text-sm text-[#233329] dark:text-[#F4F1EA]"><span className="text-[#233329]/50 dark:text-[#B4BEB7]">Emplacement :</span> {emplacementFinal || <span className="text-red-500">À choisir</span>}</p>
                    <p className="font-body text-sm text-[#233329] dark:text-[#F4F1EA]"><span className="text-[#233329]/50 dark:text-[#B4BEB7]">Texte à graver :</span> <span style={getPoliceStyle(police)} className="text-base">{gravure.trim() || 'Aucune gravure'}</span></p>
                    <p className="font-body text-sm text-[#233329] dark:text-[#F4F1EA]"><span className="text-[#233329]/50 dark:text-[#B4BEB7]">Police :</span> {police}</p>
                    <p className="font-body text-sm text-[#233329] dark:text-[#F4F1EA]"><span className="text-[#233329]/50 dark:text-[#B4BEB7]">Consignes :</span> {consignes.trim() || 'Aucune'}</p>
                  </div>
                  {errors.emplacement && <p className="mt-3 flex items-center gap-1 font-body text-xs text-red-500"><AlertCircle size={12} /> {errors.emplacement}</p>}
                  {errors.emplacementAutre && <p className="mt-1 flex items-center gap-1 font-body text-xs text-red-500"><AlertCircle size={12} /> {errors.emplacementAutre}</p>}
                </div>

                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                  <div>
                    <label htmlFor="nom" className="font-body text-sm font-medium text-[#233329] dark:text-[#F4F1EA]">
                      Nom et prénom <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="nom"
                      type="text"
                      value={form.nom}
                      onChange={handleChange('nom')}
                      placeholder="Votre nom et prénom"
                      className={`mt-1.5 w-full rounded-xl border bg-white px-4 py-3 font-body text-sm text-[#233329] placeholder-[#233329]/35 outline-none transition-colors focus:ring-2 focus:ring-[#C59B27]/20 dark:bg-[#1E2E25] dark:text-[#F4F1EA] dark:placeholder-[#B4BEB7]/70 ${errors.nom ? 'border-red-400' : 'border-[#233329]/15 focus:border-[#C59B27] dark:border-[#C59B27]/20 dark:focus:border-[#D4AE3A]'}`}
                    />
                    {errors.nom && (
                      <p className="mt-1 flex items-center gap-1 font-body text-xs text-red-500">
                        <AlertCircle size={12} /> {errors.nom}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="whatsapp" className="font-body text-sm font-medium text-[#233329] dark:text-[#F4F1EA]">
                      Numéro de téléphone / WhatsApp <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="whatsapp"
                      type="tel"
                      value={form.whatsapp}
                      onChange={handleChange('whatsapp')}
                      placeholder="+229 01 46 61 66 05"
                      className={`mt-1.5 w-full rounded-xl border bg-white px-4 py-3 font-body text-sm text-[#233329] placeholder-[#233329]/35 outline-none transition-colors focus:ring-2 focus:ring-[#C59B27]/20 dark:bg-[#1E2E25] dark:text-[#F4F1EA] dark:placeholder-[#B4BEB7]/70 ${errors.whatsapp ? 'border-red-400' : 'border-[#233329]/15 focus:border-[#C59B27] dark:border-[#C59B27]/20 dark:focus:border-[#D4AE3A]'}`}
                    />
                    {errors.whatsapp && (
                      <p className="mt-1 flex items-center gap-1 font-body text-xs text-red-500">
                        <AlertCircle size={12} /> {errors.whatsapp}
                      </p>
                    )}
                  </div>

                  <div>
                    <p className="font-body text-sm font-medium text-[#233329] dark:text-[#F4F1EA]">
                      Mode de réception <span className="text-red-500">*</span>
                    </p>
                    <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <label className={`flex cursor-pointer items-start gap-3 rounded-xl border px-4 py-3 transition-all ${modeReception === 'livraison' ? 'border-[#C59B27] bg-[#C59B27]/[0.07] ring-1 ring-[#C59B27]/30 dark:bg-[#C59B27]/10' : 'border-[#233329]/15 bg-white hover:border-[#C59B27]/40 dark:border-[#C59B27]/20 dark:bg-[#1E2E25]'}`}>
                        <input
                          type="radio"
                          name="modeReception"
                          value="livraison"
                          checked={modeReception === 'livraison'}
                          onChange={() => { setModeReception('livraison'); setErrors((p) => ({ ...p, ville: undefined, quartier: undefined })) }}
                          className="mt-1 h-4 w-4 accent-[#C59B27]"
                        />
                        <span className="min-w-0">
                          <span className="flex items-center gap-2 font-body text-sm font-semibold text-[#233329] dark:text-[#F4F1EA]"><Truck size={16} className="text-[#C59B27]" /> Livraison</span>
                          <span className="mt-0.5 block font-body text-xs text-[#233329]/55 dark:text-[#B4BEB7]">Je me fais livrer</span>
                        </span>
                      </label>
                      <label className={`flex cursor-pointer items-start gap-3 rounded-xl border px-4 py-3 transition-all ${modeReception === 'retrait' ? 'border-[#C59B27] bg-[#C59B27]/[0.07] ring-1 ring-[#C59B27]/30 dark:bg-[#C59B27]/10' : 'border-[#233329]/15 bg-white hover:border-[#C59B27]/40 dark:border-[#C59B27]/20 dark:bg-[#1E2E25]'}`}>
                        <input
                          type="radio"
                          name="modeReception"
                          value="retrait"
                          checked={modeReception === 'retrait'}
                          onChange={() => { setModeReception('retrait'); setErrors((p) => ({ ...p, ville: undefined, quartier: undefined })) }}
                          className="mt-1 h-4 w-4 accent-[#C59B27]"
                        />
                        <span className="min-w-0">
                          <span className="flex items-center gap-2 font-body text-sm font-semibold text-[#233329] dark:text-[#F4F1EA]"><Store size={16} className="text-[#C59B27]" /> Retrait en boutique</span>
                          <span className="mt-0.5 block font-body text-xs text-[#233329]/55 dark:text-[#B4BEB7]">Je viens récupérer</span>
                        </span>
                      </label>
                    </div>
                  </div>

                  {modeReception === 'livraison' && (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="ville" className="font-body text-sm font-medium text-[#233329] dark:text-[#F4F1EA]">
                          Ville <span className="text-red-500">*</span>
                        </label>
                        <input
                          id="ville"
                          type="text"
                          value={form.ville}
                          onChange={handleChange('ville')}
                          placeholder="Ex : Cotonou"
                          className={`mt-1.5 w-full rounded-xl border bg-white px-4 py-3 font-body text-sm text-[#233329] placeholder-[#233329]/35 outline-none transition-colors focus:ring-2 focus:ring-[#C59B27]/20 dark:bg-[#1E2E25] dark:text-[#F4F1EA] dark:placeholder-[#B4BEB7]/70 ${errors.ville ? 'border-red-400' : 'border-[#233329]/15 focus:border-[#C59B27] dark:border-[#C59B27]/20 dark:focus:border-[#D4AE3A]'}`}
                        />
                        {errors.ville && (
                          <p className="mt-1 flex items-center gap-1 font-body text-xs text-red-500">
                            <AlertCircle size={12} /> {errors.ville}
                          </p>
                        )}
                      </div>
                      <div>
                        <label htmlFor="quartier" className="font-body text-sm font-medium text-[#233329] dark:text-[#F4F1EA]">
                          Quartier <span className="text-red-500">*</span>
                        </label>
                        <input
                          id="quartier"
                          type="text"
                          value={form.quartier}
                          onChange={handleChange('quartier')}
                          placeholder="Ex : Akpakpa"
                          className={`mt-1.5 w-full rounded-xl border bg-white px-4 py-3 font-body text-sm text-[#233329] placeholder-[#233329]/35 outline-none transition-colors focus:ring-2 focus:ring-[#C59B27]/20 dark:bg-[#1E2E25] dark:text-[#F4F1EA] dark:placeholder-[#B4BEB7]/70 ${errors.quartier ? 'border-red-400' : 'border-[#233329]/15 focus:border-[#C59B27] dark:border-[#C59B27]/20 dark:focus:border-[#D4AE3A]'}`}
                        />
                        {errors.quartier && (
                          <p className="mt-1 flex items-center gap-1 font-body text-xs text-red-500">
                            <AlertCircle size={12} /> {errors.quartier}
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  <div>
                    <label htmlFor="notes" className="font-body text-sm font-medium text-[#233329] dark:text-[#F4F1EA]">
                      Note complémentaire <span className="text-[#233329]/40 dark:text-[#B4BEB7]/80">(optionnel)</span>
                    </label>
                    <textarea
                      id="notes"
                      rows={2}
                      value={form.notes}
                      onChange={handleChange('notes')}
                      placeholder={modeReception === 'livraison' ? "Ex : livraison à domicile, heure souhaitée, repère..." : "Ex : heure de passage souhaitée, personne mandatée..."}
                      className="mt-1.5 w-full resize-none rounded-xl border border-[#233329]/15 bg-white px-4 py-3 font-body text-sm text-[#233329] placeholder-[#233329]/35 outline-none transition-colors focus:border-[#C59B27] focus:ring-2 focus:ring-[#C59B27]/20 dark:border-[#C59B27]/20 dark:bg-[#1E2E25] dark:text-[#F4F1EA] dark:placeholder-[#B4BEB7]/70 dark:focus:border-[#D4AE3A]"
                    />
                  </div>

                  {apiError && (
                    <p className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 font-body text-xs text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
                      <AlertCircle size={14} /> {apiError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="mt-2 w-full rounded-xl bg-[#233329] px-6 py-3.5 font-body text-sm font-semibold uppercase tracking-wide text-[#FAF8F5] transition-colors hover:bg-[#2f4639] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#C59B27] dark:text-[#1A1F1C] dark:hover:bg-[#d4aa3a]"
                  >
                    {submitting ? 'Enregistrement…' : 'Valider et continuer sur WhatsApp'}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
