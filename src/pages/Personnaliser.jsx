import { useEffect, useMemo, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ShoppingBag, Check, AlertCircle, Copy, Store, Truck, ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react'
import BoutonFermer from '../components/BoutonFermer'
import BoutonRetour from '../components/BoutonRetour'
import { useCatalogue } from '../data/CatalogueContext'
import { afficherPrix, buildWhatsappUrl, WHATSAPP_NUMBER, genererIdCommande } from '../lib/format'
import { creerCommande } from '../lib/api'

const EMPLACEMENTS = ['Devant', 'Derrière']

const POLICES = [
  { value: 'Great Vibes', label: 'Great Vibes - calligraphie', css: "'Great Vibes', cursive", category: 'Calligraphie' },
  { value: 'Allura', label: 'Allura - calligraphie', css: "'Allura', cursive", category: 'Calligraphie' },
  { value: 'Parisienne', label: 'Parisienne - calligraphie', css: "'Parisienne', cursive", category: 'Calligraphie' },
  { value: 'Monsieur La Doulaise', label: 'Monsieur La Doulaise - calligraphie', css: "'Monsieur La Doulaise', cursive", category: 'Calligraphie' },
  { value: 'Dancing Script', label: 'Dancing Script - manuscrite', css: "'Dancing Script', cursive", category: 'Manuscrite' },
  { value: 'Sacramento', label: 'Sacramento - manuscrite', css: "'Sacramento', cursive", category: 'Manuscrite' },
  { value: 'Pacifico', label: 'Pacifico - manuscrite', css: "'Pacifico', cursive", category: 'Manuscrite' },
  { value: 'Satisfy', label: 'Satisfy - manuscrite', css: "'Satisfy', cursive", category: 'Manuscrite' },
  { value: 'Caveat', label: 'Caveat - manuscrit naturel', css: "'Caveat', cursive", category: 'Manuscrite' },
  { value: 'Playfair Display', label: 'Playfair Display - serif élégante', css: "'Playfair Display', serif", category: 'Serif' },
  { value: 'Cormorant Garamond', label: 'Cormorant Garamond - serif classique', css: "'Cormorant Garamond', serif", category: 'Serif' },
  { value: 'Cinzel', label: 'Cinzel - serif romaine', css: "'Cinzel', serif", category: 'Serif' },
  { value: 'Montserrat', label: 'Montserrat - sans-serif moderne', css: "'Montserrat', sans-serif", category: 'Sans-serif' },
  { value: 'Poppins', label: 'Poppins - sans-serif épurée', css: "'Poppins', sans-serif", category: 'Sans-serif' },
  { value: 'Bebas Neue', label: 'Bebas Neue - affiche majuscules', css: "'Bebas Neue', sans-serif", category: 'Affiche', extra: { letterSpacing: '0.08em' } },
  { value: 'Monogramme', label: 'Monogramme - majuscules espacées', css: "'Montserrat', sans-serif", category: 'Monogramme', extra: { letterSpacing: '0.28em', textTransform: 'uppercase', fontWeight: 600 } },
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
  { nom: 'Rose', hex: '#D9A7B0' },
  { nom: 'Bleu ciel', hex: '#A9C7E8' },
  { nom: 'Gris', hex: '#9AA3A8' },
]

const COULEURS_GOURDE = [
  { nom: 'Noir mat', hex: '#1F1F1F' },
  { nom: 'Blanc perle', hex: '#F3EEE8', bord: true },
  { nom: 'Rose poudré', hex: '#D9A7B0' },
  { nom: 'Bleu nuit', hex: '#243A5E' },
  { nom: 'Vert forêt', hex: '#233329' },
  { nom: 'Doré', hex: '#C59B27' },
]

const COULEURS_PORTEFEUILLE = [
  { nom: 'Noir', hex: '#1F1F1F' },
  { nom: 'Marron', hex: '#7A4A2E' },
  { nom: 'Gris', hex: '#8C8F94' },
  { nom: 'Beige crème', hex: '#E8DCCB', bord: true },
]

function isBraceletCorde(categoryId, article) {
  const identite = `${article?.id || ''} ${article?.nom || ''}`.toLowerCase()
  return identite.includes('corde') || categoryId === 'bracelets-corde'
}

function getMatiereConfig(categoryId, article) {
  if (categoryId === 'colliers') return { label: 'Matière / finition', options: ['Or', 'Argent'], defaultValue: 'Or', allowAutre: false }
  if (categoryId === 'montres') return { label: 'Couleur / finition', options: ['Noir', 'Or', 'Argent'], defaultValue: 'Noir', allowAutre: true, autreLabel: 'Autre couleur à préciser', placeholder: 'Ex : Rose gold, Bleu...' }
  if (isBraceletCorde(categoryId, article)) return { label: 'Couleur de la corde', options: ['Noir'], defaultValue: 'Noir', allowAutre: true, autreLabel: 'Préciser une autre couleur', placeholder: 'Ex : Marron, Beige...' }
  if (categoryId === 'bracelets' || categoryId === 'bracelets-acier' || categoryId === 'gourmettes') return { label: 'Matière / finition', options: ['Or', 'Argent'], defaultValue: 'Or', allowAutre: false }
  return null
}

export default function Personnaliser() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { findProductById } = useCatalogue()
  const result = findProductById(id)

  const [step, setStep] = useState(1)
  const [gravure, setGravure] = useState('')
  const [emplacement, setEmplacement] = useState('Devant')
  const [emplacementDetail, setEmplacementDetail] = useState('')
  const [police, setPolice] = useState('Great Vibes')
  const [couleur, setCouleur] = useState('')
  const [couleurAutre, setCouleurAutre] = useState('')
  const [consignes, setConsignes] = useState('')
  const [modeReception, setModeReception] = useState('livraison')
  const [form, setForm] = useState({ nom: '', whatsapp: '', ville: '', quartier: '', notes: '' })
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [redirecting, setRedirecting] = useState(false)
  const [compteARebours, setCompteARebours] = useState(2)
  const [ouvertureManuelle, setOuvertureManuelle] = useState(false)
  const [whatsappUrl, setWhatsappUrl] = useState('')
  const [orderId, setOrderId] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [apiError, setApiError] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!submitted || !whatsappUrl) return undefined

    const transitionTimer = window.setTimeout(() => {
      setRedirecting(true)
    }, 1500)

    return () => window.clearTimeout(transitionTimer)
  }, [submitted, whatsappUrl])

  useEffect(() => {
    if (!redirecting || !whatsappUrl || ouvertureManuelle) return undefined

    const compteAReboursTimer = window.setTimeout(() => setCompteARebours(1), 900)
    const ouvertureTimer = window.setTimeout(() => {
      setCompteARebours(0)
      window.open(whatsappUrl, '_blank', 'noopener,noreferrer')
    }, 1800)

    return () => {
      window.clearTimeout(compteAReboursTimer)
      window.clearTimeout(ouvertureTimer)
    }
  }, [redirecting, ouvertureManuelle, whatsappUrl])

  const isGourde = result?.category?.id === 'gourdes'
  const isAgenda = result?.category?.id === 'agendas'
  const isPortefeuille = result?.category?.id === 'portefeuilles'

  const formatOptions = (isGourde || isAgenda) ? ['Isothermique', 'Bois'] : []
  const [formatProduit, setFormatProduit] = useState('')
  const formatEffectif = formatOptions.length
    ? (formatOptions.includes(formatProduit) ? formatProduit : (isGourde ? (result?.article?.typeGourde || 'Isothermique') : 'Isothermique'))
    : null

  const matiereConfig = useMemo(
    () => getMatiereConfig(result?.category?.id, result?.article),
    [result?.category?.id, result?.article],
  )

  const couleursDisponibles = useMemo(() => {
    if (isGourde) return formatEffectif === 'Isothermique' ? COULEURS_GOURDE : []
    if (isAgenda) return formatEffectif === 'Isothermique' ? COULEURS_AGENDA : []
    if (isPortefeuille) return COULEURS_PORTEFEUILLE
    if (matiereConfig) return []
    return []
  }, [isGourde, isAgenda, isPortefeuille, formatEffectif, matiereConfig])

  const couleurChoisie = matiereConfig
    ? (couleur || matiereConfig.defaultValue)
    : (couleur && couleursDisponibles.some((c) => c.nom === couleur) ? couleur : (couleursDisponibles[0]?.nom || ''))

  const couleurEffective = (isGourde || isAgenda) && formatEffectif !== 'Isothermique'
    ? 'Naturel (bois)'
    : (matiereConfig?.allowAutre && couleurChoisie === '__autre__'
        ? (couleurAutre.trim() || 'Autre couleur (à préciser)')
        : couleurChoisie)

  if (!result) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF8F5] transition-colors duration-300 dark:bg-[#111A15]">
        <div className="text-center">
          <p className="font-body text-lg text-[#233329]/70 dark:text-[#B4BEB7]">Article introuvable.</p>
          <button onClick={() => navigate('/articles')} className="mt-4 font-body text-sm text-[#C59B27] underline underline-offset-4 hover:text-[#C59B27]/80">Retour au catalogue</button>
        </div>
      </div>
    )
  }

  const { article, category } = result
  const prix = article.prix ?? article.prixBase ?? 5000
  const categoryNom = category.nom
  const apercuUrl = (() => { try { return new URL(article.image, window.location.origin).href } catch { return article.image } })()
  const emplacementFinal = emplacementDetail.trim() ? `${emplacement} (${emplacementDetail.trim()})` : emplacement
  const lieuLivraison = modeReception === 'livraison' ? [form.ville.trim(), form.quartier.trim()].filter(Boolean).join(', ') : 'Retrait en boutique'
  const remarques = [
    `Mode: ${modeReception === 'livraison' ? 'Livraison' : 'Retrait en boutique'}`,
    consignes.trim() ? `Consignes: ${consignes.trim()}` : '',
    form.notes.trim() ? `Note: ${form.notes.trim()}` : '',
  ].filter(Boolean).join(' | ')

  const validateStep1 = () => {
    const e = {}
    if (formatOptions.length && !formatEffectif) e.formatProduit = 'Choisissez un format'
    if (matiereConfig && !couleurEffective) e.couleur = 'Choisissez une option'
    if (matiereConfig?.allowAutre && couleurChoisie === '__autre__' && !couleurAutre.trim()) e.couleurAutre = 'Précisez la couleur souhaitée'
    if (!matiereConfig && couleursDisponibles.length > 0 && !couleurEffective) e.couleur = 'Choisissez une couleur'
    if (!emplacement) e.emplacement = "Choisissez l'emplacement de la gravure"
    return e
  }

  const validateStep2 = () => {
    const e = {}
    if (!form.nom.trim()) e.nom = 'Le nom et prénom sont requis'
    if (!form.whatsapp.trim()) e.whatsapp = 'Le numéro de téléphone / WhatsApp est requis'
    else if (!/^\+?\d{8,15}$/.test(form.whatsapp.replace(/\s/g, ''))) e.whatsapp = 'Numéro invalide (8 à 15 chiffres)'
    if (modeReception === 'livraison') {
      if (!form.ville.trim()) e.ville = 'La ville est requise pour la livraison'
      if (!form.quartier.trim()) e.quartier = 'Le quartier est requis pour la livraison'
    }
    return e
  }

  const goToStep2 = () => {
    const e = validateStep1()
    setErrors(e)
    if (Object.keys(e).length === 0) { setStep(2); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  }

  const retourEtape1 = () => {
    setStep(1)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (step < 2) { goToStep2(); return }
    const errs = { ...validateStep1(), ...validateStep2() }
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      if (Object.keys(validateStep1()).length > 0) setStep(1)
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
      materiau: isGourde ? `Gourde ${formatEffectif}` : isAgenda ? `Agenda ${formatEffectif}` : categoryNom,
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

    const commandeLocale = { reference, statut: 'en cours', createdAt: new Date().toISOString(), ...payload }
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
      `Aperçu modèle : ${article.nom} - ${categoryNom}`,
      `Lien de l'aperçu : ${apercuUrl}`,
      `Catégorie : ${categoryNom}`,
      ...((isGourde || isAgenda) ? [`Format / matière : ${formatEffectif}`] : []),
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
      ...(modeReception === 'livraison' ? [`Ville : ${form.ville.trim()}`, `Quartier : ${form.quartier.trim()}`] : []),
      `Note complémentaire : ${form.notes.trim() || 'Non précisée'}`,
    ].join('\n')
    setCompteARebours(2)
    setOuvertureManuelle(false)
    setWhatsappUrl(buildWhatsappUrl(WHATSAPP_NUMBER, message))
    setSubmitted(true)
    setSubmitting(false)
  }

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }))
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  const copyOrderId = async () => {
    try { await navigator.clipboard.writeText(orderId); setCopied(true); setTimeout(() => setCopied(false), 2000) } catch { setCopied(false) }
  }

  const gravurePreview = gravure.trim() || 'Votre texte ici'
  const steps = [
    { n: 1, label: 'Personnalisation' },
    { n: 2, label: 'Vos informations' },
    { n: 3, label: 'Validation' },
  ]

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#FAF8F5] transition-colors duration-300 dark:bg-[#111A15]">
      <BoutonFermer label="Fermer et revenir au catalogue" onFermer={() => navigate('/articles')} className="absolute right-4 top-4 z-10" />

      <div className="mx-auto max-w-6xl px-4 pt-16 pb-24 sm:px-6 sm:pb-28 lg:px-10 lg:pt-10 lg:pb-28">
        <div className="mb-6">
          <p className="font-body text-xs font-semibold uppercase tracking-[0.2em] text-[#C59B27]">Personnalisation sur mesure</p>
          <h1 className="mt-2 font-title text-2xl font-bold text-[#233329] dark:text-[#F4F1EA] md:text-3xl">Créez votre pièce unique</h1>
          <div className="mt-5 rounded-2xl border border-[#C59B27]/25 bg-[#FAF8F5]/90 p-2.5 shadow-sm dark:border-[#C59B27]/20 dark:bg-[#111A15] sm:p-3">
            <div role="group" aria-label="Progression de la personnalisation" className="flex items-center">
              {steps.map((s, i) => {
                const active = step === s.n || (submitted && s.n === 3)
                const done = s.n < step || (submitted && s.n < 3)
                const interactive = !submitted && s.n < 3
                const contenu = (
                  <>
                    <span className={`flex h-8 w-8 items-center justify-center rounded-full border font-body text-xs font-bold transition duration-300 ${
                      active
                        ? 'border-[#C59B27] bg-[#C59B27] text-[#233329] ring-4 ring-[#C59B27]/15 dark:text-[#111A15]'
                        : done
                          ? 'border-[#C59B27]/50 bg-[#C59B27]/10 text-[#233329] dark:text-[#F4F1EA]'
                          : 'border-[#233329]/20 bg-white/80 text-[#233329] dark:border-[#C59B27]/30 dark:bg-[#18241D] dark:text-[#F4F1EA]'
                    }`}>
                      {done ? <Check size={14} strokeWidth={2.5} /> : s.n}
                    </span>
                    <span className={`max-w-full font-body text-[10px] font-semibold leading-tight sm:text-xs ${
                      active ? 'text-[#233329] dark:text-[#F4F1EA]' : 'text-[#233329]/80 dark:text-[#F4F1EA]/80'
                    }`}>
                      {s.label}
                    </span>
                  </>
                )

                return (
                  <div key={s.n} className={`flex min-w-0 items-center ${i < steps.length - 1 ? 'flex-1' : ''}`}>
                    {interactive ? (
                      <button
                        type="button"
                        onClick={() => { if (s.n === 1) retourEtape1(); if (s.n === 2) goToStep2() }}
                        className="flex min-w-0 flex-1 flex-col items-center gap-1.5 rounded-xl px-1 py-1.5 transition hover:bg-[#C59B27]/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C59B27]/50"
                        aria-current={active ? 'step' : undefined}
                      >
                        {contenu}
                      </button>
                    ) : (
                      <div className="flex min-w-0 flex-1 flex-col items-center gap-1.5 px-1 py-1.5" aria-current={active ? 'step' : undefined}>
                        {contenu}
                      </div>
                    )}
                    {i < steps.length - 1 && (
                      <div className="mx-1 h-px flex-1 overflow-hidden rounded-full bg-[#233329]/15 dark:bg-[#C59B27]/20" aria-hidden="true">
                        <span className={`block h-full w-full origin-left bg-[#C59B27] transition-transform duration-500 ease-out motion-reduce:transition-none ${submitted || step > s.n ? 'scale-x-100' : 'scale-x-0'}`} />
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(300px,420px)_1fr] lg:gap-8">
          <div className={`${step === 2 ? 'hidden lg:block' : 'block'} min-w-0 self-start lg:sticky lg:top-28`}>
            <div className="mx-auto w-full max-w-[440px] overflow-hidden rounded-2xl border border-[#233329]/10 bg-white shadow-sm dark:border-[#C59B27]/20 dark:bg-[#18241D]">
              <img src={article.image} alt={article.nom} className="aspect-[4/3] max-h-[380px] w-full rounded-2xl object-cover" />
            </div>
            <p className="mt-3 text-center font-body text-xs text-[#233329]/65 dark:text-[#CFD8D1]">Aperçu du produit - la gravure est réalisée selon vos indications.</p>
          </div>

          <div key={step} className={`step-transition flex min-w-0 flex-col justify-start ${
            step === 2
              ? 'rounded-2xl border border-[#233329]/10 bg-[#FAF8F5] p-4 shadow-sm dark:border-[#C59B27]/20 dark:bg-[#111A15] sm:p-6'
              : ''
          }`}>
            {step === 1 ? (
              <>
                <p className="font-body text-xs font-semibold uppercase tracking-[0.2em] text-[#C59B27]">{categoryNom}</p>
                <h2 className="mt-2 font-title text-3xl font-bold text-[#233329] dark:text-[#F4F1EA] md:text-4xl">{article.nom}</h2>
                {article.description && <p className="mt-2 font-body text-sm leading-relaxed text-[#233329]/60 dark:text-[#B4BEB7]">{article.description}</p>}
                <p className="mt-3 font-body text-2xl font-semibold text-[#233329] dark:text-[#F4F1EA]">{afficherPrix(prix)} <span className="text-base font-normal text-[#233329]/55 dark:text-[#B4BEB7]">FCFA</span></p>
              </>
            ) : (
              <>
                <p className="font-body text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C59B27]">Étape 2 sur 3</p>
                <h2 className="mt-1 font-title text-2xl font-bold text-[#233329] dark:text-[#F4F1EA] sm:text-3xl">Vos informations</h2>
                <p className="mt-1 font-body text-sm text-[#233329]/60 dark:text-[#B4BEB7]">Vérifiez votre pièce et indiquez comment vous joindre.</p>
              </>
            )}

            <div className={`my-4 h-px bg-[#233329]/10 dark:bg-[#C59B27]/20 ${step === 2 ? 'hidden' : ''}`} />

            <div className={step === 2 ? 'hidden' : 'block'}>
              <div className="space-y-3.5">
                {formatOptions.length > 0 && (
                  <div>
                    <p className="font-body text-sm font-medium text-[#233329] dark:text-[#F4F1EA]">Format / matière <span className="text-red-500">*</span></p>
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      {formatOptions.map((opt) => {
                        const actif = formatEffectif === opt
                        return (
                          <button key={opt} type="button" onClick={() => { setFormatProduit(opt); setCouleur(''); if (errors.formatProduit) setErrors((p) => ({ ...p, formatProduit: undefined })) }}
                            className={`rounded-xl border px-3 py-2.5 font-body text-sm font-medium transition ${actif ? 'border-[#C59B27] bg-[#C59B27]/10 text-[#233329] ring-1 ring-[#C59B27]/30 dark:text-[#F4F1EA]' : 'border-[#233329]/15 bg-white text-[#233329]/75 hover:border-[#C59B27]/50 dark:border-[#C59B27]/20 dark:bg-[#1E2E25] dark:text-[#B4BEB7]'}`}
                            aria-pressed={actif}>{opt}</button>
                        )
                      })}
                    </div>
                    <p className="mt-1.5 font-body text-[11px] text-[#233329]/55 dark:text-[#B4BEB7]">
                      {formatEffectif === 'Bois' ? 'Finition bois naturel - la gravure ressort sur le bois.' : 'Finition isothermique - choisissez la couleur ci-dessous.'}
                    </p>
                  </div>
                )}

                {matiereConfig && (
                  <div>
                    <p className="font-body text-sm font-medium text-[#233329] dark:text-[#F4F1EA]">{matiereConfig.label} <span className="text-red-500">*</span></p>
                    <div className={`mt-2 grid gap-2 ${matiereConfig.options.length === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
                      {matiereConfig.options.map((opt) => {
                        const actif = (couleur || matiereConfig.defaultValue) === opt
                        return (
                          <button key={opt} type="button" onClick={() => { setCouleur(opt); setCouleurAutre(''); if (errors.couleur) setErrors((p) => ({ ...p, couleur: undefined, couleurAutre: undefined })) }}
                            className={`rounded-xl border px-3 py-2.5 font-body text-sm font-medium transition ${actif ? 'border-[#C59B27] bg-[#C59B27]/10 text-[#233329] ring-1 ring-[#C59B27]/30 dark:text-[#F4F1EA]' : 'border-[#233329]/15 bg-white text-[#233329]/75 hover:border-[#C59B27]/50 dark:border-[#C59B27]/20 dark:bg-[#1E2E25] dark:text-[#B4BEB7]'}`}
                            aria-pressed={actif}>{opt}</button>
                        )
                      })}
                    </div>
                    {matiereConfig.allowAutre && (
                      <div className="mt-2">
                        <label className="flex cursor-pointer items-center gap-2 font-body text-xs text-[#233329]/70 dark:text-[#B4BEB7]">
                          <input type="checkbox" checked={couleurChoisie === '__autre__'} onChange={(e) => { setCouleur(e.target.checked ? '__autre__' : matiereConfig.defaultValue); if (!e.target.checked) setCouleurAutre(''); if (errors.couleurAutre) setErrors((p) => ({ ...p, couleurAutre: undefined })) }} className="h-4 w-4 accent-[#C59B27]" />
                          {matiereConfig.autreLabel}
                        </label>
                        {couleurChoisie === '__autre__' && (
                          <input type="text" value={couleurAutre} onChange={(e) => { setCouleurAutre(e.target.value); if (errors.couleurAutre) setErrors((p) => ({ ...p, couleurAutre: undefined })) }} placeholder={matiereConfig.placeholder || 'Précisez la couleur'}
                            className={`mt-2 w-full rounded-lg border bg-white px-3 py-2.5 font-body text-sm text-[#233329] placeholder-[#233329]/35 outline-none transition-colors focus:ring-2 focus:ring-[#C59B27]/20 dark:bg-[#1E2E25] dark:text-[#F4F1EA] dark:placeholder-[#B4BEB7]/70 ${errors.couleurAutre ? 'border-red-400' : 'border-[#233329]/15 focus:border-[#C59B27] dark:border-[#C59B27]/20 dark:focus:border-[#D4AE3A]'}`} />
                        )}
                        {errors.couleurAutre && <p className="mt-1 flex items-center gap-1 font-body text-xs text-red-500"><AlertCircle size={12} /> {errors.couleurAutre}</p>}
                      </div>
                    )}
                    {errors.couleur && <p className="mt-2 flex items-center gap-1 font-body text-xs text-red-500"><AlertCircle size={12} /> {errors.couleur}</p>}
                  </div>
                )}

                {!matiereConfig && couleursDisponibles.length > 0 && (
                  <div>
                    <p className="font-body text-sm font-medium text-[#233329] dark:text-[#F4F1EA]">Couleur du produit <span className="text-red-500">*</span></p>
                    <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                      {couleursDisponibles.map((c) => {
                        const actif = couleurEffective === c.nom
                        const clair = ['Blanc perle', 'Beige crème', 'Rose poudré', 'Bleu ciel', 'Doré'].includes(c.nom)
                        return (
                          <button key={c.nom} type="button" onClick={() => { setCouleur(c.nom); if (errors.couleur) setErrors((p) => ({ ...p, couleur: undefined })) }}
                            className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition ${actif ? 'border-[#C59B27] bg-[#C59B27]/10 ring-1 ring-[#C59B27]/30' : 'border-[#233329]/15 bg-white hover:border-[#C59B27]/50 dark:border-[#C59B27]/20 dark:bg-[#1E2E25]'}`}
                            aria-pressed={actif} aria-label={`Couleur ${c.nom}`}>
                            <span className={`relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${c.bord ? 'border border-[#233329]/15' : ''}`} style={{ backgroundColor: c.hex }}>
                              {actif && <Check size={12} className={clair ? 'text-[#233329]' : 'text-white'} strokeWidth={3} />}
                            </span>
                            <span className={`font-body text-xs font-medium leading-tight ${actif ? 'text-[#233329] dark:text-[#F4F1EA]' : 'text-[#233329]/70 dark:text-[#B4BEB7]'}`}>{c.nom}</span>
                          </button>
                        )
                      })}
                    </div>
                    {errors.couleur && <p className="mt-2 flex items-center gap-1 font-body text-xs text-red-500"><AlertCircle size={12} /> {errors.couleur}</p>}
                  </div>
                )}

                <div>
                  <p className="font-body text-sm font-medium text-[#233329] dark:text-[#F4F1EA]">Emplacement de la gravure <span className="text-red-500">*</span></p>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {EMPLACEMENTS.map((opt) => {
                      const actif = emplacement === opt
                      return (
                        <button key={opt} type="button" onClick={() => { setEmplacement(opt); if (errors.emplacement) setErrors((p) => ({ ...p, emplacement: undefined })) }}
                          className={`rounded-xl border px-3 py-2.5 font-body text-sm font-medium transition ${actif ? 'border-[#C59B27] bg-[#C59B27]/10 text-[#233329] ring-1 ring-[#C59B27]/30 dark:text-[#F4F1EA]' : 'border-[#233329]/15 bg-white text-[#233329]/75 hover:border-[#C59B27]/50 dark:border-[#C59B27]/20 dark:bg-[#1E2E25] dark:text-[#B4BEB7]'}`}
                          aria-pressed={actif}>{opt}</button>
                      )
                    })}
                  </div>
                  <input id="emplacementDetail" type="text" value={emplacementDetail} onChange={(e) => setEmplacementDetail(e.target.value)} placeholder="Détail optionnel (ex : côté gauche, bas du bracelet...)"
                    className="mt-2 w-full rounded-lg border border-[#233329]/15 bg-white px-3 py-2.5 font-body text-sm text-[#233329] placeholder-[#233329]/35 outline-none transition-colors focus:border-[#C59B27] focus:ring-2 focus:ring-[#C59B27]/20 dark:border-[#C59B27]/20 dark:bg-[#1E2E25] dark:text-[#F4F1EA] dark:placeholder-[#B4BEB7]/70 dark:focus:border-[#D4AE3A]" />
                  {errors.emplacement && <p className="mt-1 flex items-center gap-1 font-body text-xs text-red-500"><AlertCircle size={12} /> {errors.emplacement}</p>}
                </div>

                <div>
                  <div className="flex items-center justify-between gap-3">
                    <label htmlFor="gravure" className="font-body text-sm font-medium text-[#233329] dark:text-[#F4F1EA]">Texte à graver</label>
                    <span className="font-body text-xs text-[#233329]/45 dark:text-[#B4BEB7]">{gravure.length}/40</span>
                  </div>
                  <textarea id="gravure" rows={1} maxLength={40} value={gravure} onChange={(e) => setGravure(e.target.value)} placeholder="Ex : ASIYA, Joyeux Anniversaire Marie..."
                    style={{ ...getPoliceStyle(police), fontSize: '1.1rem', lineHeight: '1.5' }}
                    className="mt-1.5 w-full resize-none rounded-lg border border-[#233329]/15 bg-white px-3 py-2.5 text-[#233329] placeholder-[#233329]/35 outline-none transition-colors focus:border-[#C59B27] focus:ring-2 focus:ring-[#C59B27]/20 dark:border-[#C59B27]/20 dark:bg-[#1E2E25] dark:text-[#F4F1EA] dark:placeholder-[#B4BEB7]/70 dark:focus:border-[#D4AE3A]" />
                  <div className="mt-2 flex items-start gap-2.5 rounded-lg border border-[#C59B27]/50 bg-[#FFF9E8] px-3 py-2.5 shadow-sm dark:border-[#C59B27]/50 dark:bg-[#2A2414]">
                    <AlertCircle size={15} className="mt-0.5 shrink-0 text-[#B8860B] dark:text-[#E7C96A]" />
                    <p className="font-body text-[11px] leading-relaxed text-[#6B4F00] dark:text-[#F2E6BF]">
                      <span className="font-semibold">Important :</span> l&apos;orthographe, la casse et les espaces saisis seront strictement respectés lors de la gravure. Merci de vérifier avant de valider.
                    </p>
                  </div>
                </div>

                <div>
                  <label htmlFor="police" className="font-body text-sm font-medium text-[#233329] dark:text-[#F4F1EA]">Style de police</label>
                  <div className="relative mt-1.5">
                    <select id="police" value={police} onChange={(e) => setPolice(e.target.value)}
                      className="w-full appearance-none rounded-lg border border-[#233329]/15 bg-white px-3 py-2.5 pr-9 font-body text-sm text-[#233329] outline-none transition-colors focus:border-[#C59B27] focus:ring-2 focus:ring-[#C59B27]/20 dark:border-[#C59B27]/20 dark:bg-[#1E2E25] dark:text-[#F4F1EA] dark:focus:border-[#D4AE3A]"
                      style={getPoliceStyle(police)}>
                      {['Calligraphie', 'Manuscrite', 'Serif', 'Sans-serif', 'Affiche', 'Monogramme'].map((group) => (
                        <optgroup key={group} label={group}>
                          {POLICES.filter((p) => p.category === group).map((p) => (
                            <option key={p.value} value={p.value} style={{ fontFamily: p.css, ...(p.extra || {}) }}>{p.label}</option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#233329]/50 dark:text-[#B4BEB7]" aria-hidden="true">▾</span>
                  </div>
                </div>

                <div>
                  <label htmlFor="consignes" className="font-body text-sm font-medium text-[#233329] dark:text-[#F4F1EA]">Consignes particulières <span className="text-[#233329]/40 dark:text-[#B4BEB7]/80">(optionnel)</span></label>
                  <textarea id="consignes" rows={1} value={consignes} onChange={(e) => setConsignes(e.target.value)} placeholder="Ex : ajouter un cœur, symbole infini, respecter les majuscules..."
                    className="mt-1.5 w-full resize-none rounded-lg border border-[#233329]/15 bg-white px-3 py-2.5 font-body text-sm text-[#233329] placeholder-[#233329]/35 outline-none transition-colors focus:border-[#C59B27] focus:ring-2 focus:ring-[#C59B27]/20 dark:border-[#C59B27]/20 dark:bg-[#1E2E25] dark:text-[#F4F1EA] dark:placeholder-[#B4BEB7]/70 dark:focus:border-[#D4AE3A]" />
                </div>
              </div>

              <div className="mt-4 rounded-lg border border-[#C59B27]/30 bg-[#C59B27]/[0.08] px-4 py-3 dark:bg-[#C59B27]/10">
                <p className="font-body text-[11px] uppercase tracking-wider text-[#C59B27]">Aperçu de la gravure</p>
                <p className={`mt-1.5 break-words text-xl text-[#233329] dark:text-[#F4F1EA] ${gravure.trim() ? '' : 'opacity-40'}`} style={getPoliceStyle(police)}>« {gravurePreview} »</p>
                <p className="mt-1.5 font-body text-[11px] text-[#233329]/55 dark:text-[#B4BEB7]">{(isGourde || isAgenda) ? `${formatEffectif} · ` : ''}{emplacementFinal || 'Emplacement à confirmer'} · {police}</p>
              </div>

              <button onClick={goToStep2} className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#233329] px-6 py-3.5 font-body text-sm font-semibold uppercase tracking-wide text-[#FAF8F5] transition-colors hover:bg-[#2f4639] dark:bg-[#C59B27] dark:text-[#1A1F1C] dark:hover:bg-[#d4aa3a]">
                Continuer
                <ChevronRight size={18} />
              </button>
            </div>

            <div className={step === 2 ? 'block' : 'hidden'}>
              <div className="mb-5 rounded-2xl border border-[#233329]/10 bg-white p-3.5 shadow-sm dark:border-[#C59B27]/15 dark:bg-[#18241D] sm:p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-center gap-3">
                    <img src={article.image} alt={article.nom} className="h-16 w-16 shrink-0 rounded-xl object-cover" />
                    <div className="min-w-0">
                      <p className="font-body text-[10px] font-semibold uppercase tracking-[0.14em] text-[#C59B27]">{categoryNom}</p>
                      <p className="mt-0.5 truncate font-title text-base font-semibold text-[#233329] dark:text-[#F4F1EA]">{article.nom}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={retourEtape1}
                    className="inline-flex items-center gap-1 self-start rounded-lg border border-[#233329]/12 px-3 py-2 font-body text-xs font-semibold text-[#233329]/75 transition hover:border-[#C59B27]/50 hover:text-[#C59B27] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C59B27]/50 dark:border-[#C59B27]/20 dark:text-[#F4F1EA]/80 sm:self-auto"
                  >
                    <ChevronLeft size={14} />
                    Retour à l’étape 1
                  </button>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-3 border-t border-[#233329]/10 pt-3 dark:border-[#C59B27]/15">
                  <div className="min-w-0">
                    <p className="font-body text-[10px] font-semibold uppercase tracking-wide text-[#233329]/45 dark:text-[#B4BEB7]">Matière / couleur</p>
                    <p className="mt-1 break-words font-body text-sm font-medium text-[#233329] dark:text-[#F4F1EA]">
                      {[formatEffectif, couleurEffective].filter(Boolean).join(' · ') || 'Finition du modèle'}
                    </p>
                  </div>
                  <div>
                    <p className="font-body text-[10px] font-semibold uppercase tracking-wide text-[#233329]/45 dark:text-[#B4BEB7]">Prix</p>
                    <p className="mt-1 font-body text-sm font-semibold text-[#233329] dark:text-[#F4F1EA]">{afficherPrix(prix)} FCFA</p>
                  </div>
                  <div className="col-span-2 min-w-0">
                    <p className="font-body text-[10px] font-semibold uppercase tracking-wide text-[#233329]/45 dark:text-[#B4BEB7]">Gravure</p>
                    <p className="mt-1 break-words font-body text-base text-[#233329] dark:text-[#F4F1EA]" style={getPoliceStyle(police)}>
                      {gravure.trim() || 'Aucune gravure'}
                    </p>
                  </div>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="nom" className="font-body text-sm font-medium text-[#233329] dark:text-[#F4F1EA]">Nom et prénom <span className="text-red-500">*</span></label>
                  <input id="nom" type="text" value={form.nom} onChange={handleChange('nom')} placeholder="Votre nom et prénom"
                    className={`mt-1.5 w-full rounded-xl border bg-white px-4 py-3 font-body text-sm text-[#233329] placeholder-[#233329]/35 outline-none transition-colors focus:ring-2 focus:ring-[#C59B27]/20 dark:bg-[#1E2E25] dark:text-[#F4F1EA] dark:placeholder-[#B4BEB7]/70 ${errors.nom ? 'border-red-400' : 'border-[#233329]/15 focus:border-[#C59B27] dark:border-[#C59B27]/20 dark:focus:border-[#D4AE3A]'}`} />
                  {errors.nom && <p className="mt-1 flex items-center gap-1 font-body text-xs text-red-500"><AlertCircle size={12} /> {errors.nom}</p>}
                </div>

                <div>
                  <label htmlFor="whatsapp" className="font-body text-sm font-medium text-[#233329] dark:text-[#F4F1EA]">Numéro de téléphone / WhatsApp <span className="text-red-500">*</span></label>
                  <input id="whatsapp" type="tel" value={form.whatsapp} onChange={handleChange('whatsapp')} placeholder="+229 01 46 61 66 05"
                    className={`mt-1.5 w-full rounded-xl border bg-white px-4 py-3 font-body text-sm text-[#233329] placeholder-[#233329]/35 outline-none transition-colors focus:ring-2 focus:ring-[#C59B27]/20 dark:bg-[#1E2E25] dark:text-[#F4F1EA] dark:placeholder-[#B4BEB7]/70 ${errors.whatsapp ? 'border-red-400' : 'border-[#233329]/15 focus:border-[#C59B27] dark:border-[#C59B27]/20 dark:focus:border-[#D4AE3A]'}`} />
                  {errors.whatsapp && <p className="mt-1 flex items-center gap-1 font-body text-xs text-red-500"><AlertCircle size={12} /> {errors.whatsapp}</p>}
                </div>

                <div>
                  <p className="font-body text-sm font-medium text-[#233329] dark:text-[#F4F1EA]">Mode de réception <span className="text-red-500">*</span></p>
                  <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className={`flex cursor-pointer items-start gap-3 rounded-xl border px-4 py-3 transition-all ${modeReception === 'livraison' ? 'border-[#C59B27] bg-[#C59B27]/[0.07] ring-1 ring-[#C59B27]/30 dark:bg-[#C59B27]/10' : 'border-[#233329]/15 bg-white hover:border-[#C59B27]/40 dark:border-[#C59B27]/20 dark:bg-[#1E2E25]'}`}>
                      <input type="radio" name="modeReception" value="livraison" checked={modeReception === 'livraison'} onChange={() => { setModeReception('livraison'); setErrors((p) => ({ ...p, ville: undefined, quartier: undefined })) }} className="mt-1 h-4 w-4 accent-[#C59B27]" />
                      <span className="min-w-0">
                        <span className="flex items-center gap-2 font-body text-sm font-semibold text-[#233329] dark:text-[#F4F1EA]"><Truck size={16} className="text-[#C59B27]" /> Livraison</span>
                        <span className="mt-0.5 block font-body text-xs text-[#233329]/55 dark:text-[#B4BEB7]">Je me fais livrer</span>
                      </span>
                    </label>
                    <label className={`flex cursor-pointer items-start gap-3 rounded-xl border px-4 py-3 transition-all ${modeReception === 'retrait' ? 'border-[#C59B27] bg-[#C59B27]/[0.07] ring-1 ring-[#C59B27]/30 dark:bg-[#C59B27]/10' : 'border-[#233329]/15 bg-white hover:border-[#C59B27]/40 dark:border-[#C59B27]/20 dark:bg-[#1E2E25]'}`}>
                      <input type="radio" name="modeReception" value="retrait" checked={modeReception === 'retrait'} onChange={() => { setModeReception('retrait'); setErrors((p) => ({ ...p, ville: undefined, quartier: undefined })) }} className="mt-1 h-4 w-4 accent-[#C59B27]" />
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
                      <label htmlFor="ville" className="font-body text-sm font-medium text-[#233329] dark:text-[#F4F1EA]">Ville <span className="text-red-500">*</span></label>
                      <input id="ville" type="text" value={form.ville} onChange={handleChange('ville')} placeholder="Ex : Cotonou"
                        className={`mt-1.5 w-full rounded-xl border bg-white px-4 py-3 font-body text-sm text-[#233329] placeholder-[#233329]/35 outline-none transition-colors focus:ring-2 focus:ring-[#C59B27]/20 dark:bg-[#1E2E25] dark:text-[#F4F1EA] dark:placeholder-[#B4BEB7]/70 ${errors.ville ? 'border-red-400' : 'border-[#233329]/15 focus:border-[#C59B27] dark:border-[#C59B27]/20 dark:focus:border-[#D4AE3A]'}`} />
                      {errors.ville && <p className="mt-1 flex items-center gap-1 font-body text-xs text-red-500"><AlertCircle size={12} /> {errors.ville}</p>}
                    </div>
                    <div>
                      <label htmlFor="quartier" className="font-body text-sm font-medium text-[#233329] dark:text-[#F4F1EA]">Quartier <span className="text-red-500">*</span></label>
                      <input id="quartier" type="text" value={form.quartier} onChange={handleChange('quartier')} placeholder="Ex : Akpakpa"
                        className={`mt-1.5 w-full rounded-xl border bg-white px-4 py-3 font-body text-sm text-[#233329] placeholder-[#233329]/35 outline-none transition-colors focus:ring-2 focus:ring-[#C59B27]/20 dark:bg-[#1E2E25] dark:text-[#F4F1EA] dark:placeholder-[#B4BEB7]/70 ${errors.quartier ? 'border-red-400' : 'border-[#233329]/15 focus:border-[#C59B27] dark:border-[#C59B27]/20 dark:focus:border-[#D4AE3A]'}`} />
                      {errors.quartier && <p className="mt-1 flex items-center gap-1 font-body text-xs text-red-500"><AlertCircle size={12} /> {errors.quartier}</p>}
                    </div>
                  </div>
                )}

                <div>
                  <label htmlFor="notes" className="font-body text-sm font-medium text-[#233329] dark:text-[#F4F1EA]">Note complémentaire <span className="text-[#233329]/40 dark:text-[#B4BEB7]/80">(optionnel)</span></label>
                  <textarea id="notes" rows={2} value={form.notes} onChange={handleChange('notes')} placeholder={modeReception === 'livraison' ? "Ex : livraison à domicile, heure souhaitée, repère..." : "Ex : heure de passage souhaitée, personne mandatée..."}
                    className="mt-1.5 w-full resize-none rounded-xl border border-[#233329]/15 bg-white px-4 py-3 font-body text-sm text-[#233329] placeholder-[#233329]/35 outline-none transition-colors focus:border-[#C59B27] focus:ring-2 focus:ring-[#C59B27]/20 dark:border-[#C59B27]/20 dark:bg-[#1E2E25] dark:text-[#F4F1EA] dark:placeholder-[#B4BEB7]/70 dark:focus:border-[#D4AE3A]" />
                </div>

                {apiError && <p className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 font-body text-xs text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300"><AlertCircle size={14} /> {apiError}</p>}

                <button type="submit" disabled={submitting} className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#233329] px-6 py-3.5 font-body text-sm font-semibold uppercase tracking-wide text-[#FAF8F5] transition-colors hover:bg-[#2f4639] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#C59B27] dark:text-[#1A1F1C] dark:hover:bg-[#d4aa3a]">
                  <ShoppingBag size={18} />
                  {submitting ? 'Enregistrement...' : 'Valider et continuer sur WhatsApp'}
                </button>
              </form>
            </div>

            <p className="mt-4 text-center font-body text-xs text-[#233329]/45 dark:text-[#B4BEB7]">Livraison partout au Bénin ou retrait en boutique</p>
          </div>
        </div>
      </div>

      <div className="mx-auto flex max-w-6xl justify-center px-4 pb-12 sm:px-6 lg:px-10">
        <BoutonRetour label="Retour au catalogue" to="/articles" />
      </div>

      {submitted && !redirecting && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#111A15]/60 p-0 backdrop-blur-[2px] sm:items-center sm:p-4">
          <div className="absolute inset-0" aria-hidden="true" />
          <div className="step-transition relative max-h-[92dvh] w-full overflow-y-auto rounded-t-2xl border border-[#233329]/10 bg-[#FAF8F5] p-5 shadow-2xl transition-colors duration-300 dark:border-[#C59B27]/20 dark:bg-[#18241D] sm:max-h-[90vh] sm:max-w-lg sm:rounded-2xl sm:p-6 md:p-8">
            <BoutonFermer onFermer={() => { setSubmitted(false); setRedirecting(false); navigate('/articles') }} label="Fermer" className="absolute right-4 top-4" />
            <div className="py-6 text-center sm:py-8">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#C59B27]/15 ring-4 ring-[#C59B27]/10">
                <Check size={30} className="text-[#C59B27]" />
              </div>
              <p className="mt-5 font-body text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C59B27]">Alixco Luxe</p>
              <h2 className="mt-2 font-title text-3xl font-bold text-[#233329] dark:text-[#F4F1EA]">Commande bien prise en compte</h2>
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
                  <button onClick={copyOrderId} className="inline-flex items-center gap-1.5 rounded-lg border border-[#233329]/10 px-3 py-2 font-body text-xs text-[#233329]/70 transition hover:border-[#C59B27]/40 hover:text-[#C59B27] dark:border-[#C59B27]/20 dark:text-[#B4BEB7]">
                    <Copy size={13} />
                    {copied ? 'Copié !' : 'Copier'}
                  </button>
                </div>
                <div className="mt-4 space-y-2 border-t border-[#233329]/8 pt-4 dark:border-[#C59B27]/15">
                  <div className="flex items-center gap-3">
                    <img src={article.image} alt={article.nom} className="h-14 w-14 rounded-lg object-cover" />
                    <div>
                      <p className="font-body text-sm text-[#233329] dark:text-[#F4F1EA]"><span className="text-[#233329]/50 dark:text-[#B4BEB7]">Article :</span> {article.nom}</p>
                      {(isGourde || isAgenda) && <p className="font-body text-sm text-[#233329] dark:text-[#F4F1EA]"><span className="text-[#233329]/50 dark:text-[#B4BEB7]">Format / matière :</span> {formatEffectif}</p>}
                      <p className="font-body text-sm text-[#233329] dark:text-[#F4F1EA]"><span className="text-[#233329]/50 dark:text-[#B4BEB7]">Couleur :</span> {couleurEffective}</p>
                    </div>
                  </div>
                  <p className="font-body text-sm text-[#233329] dark:text-[#F4F1EA]"><span className="text-[#233329]/50 dark:text-[#B4BEB7]">Gravure :</span> <span style={getPoliceStyle(police)}>{gravure.trim() || 'Aucune'}</span></p>
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

      {submitted && redirecting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#111A15]/60 p-4 backdrop-blur-[2px]" role="dialog" aria-modal="true" aria-labelledby="whatsapp-redirect-title">
          <div className="step-transition relative w-full max-w-sm rounded-2xl border border-[#C59B27]/25 bg-[#FAF8F5] p-6 text-center shadow-2xl transition-colors duration-300 dark:bg-[#18241D] sm:p-8">
            <BoutonFermer onFermer={() => { setSubmitted(false); setRedirecting(false); navigate('/articles') }} label="Fermer" className="absolute right-4 top-4" />
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366]/10">
              <ArrowRight size={26} className="animate-spin text-[#25D366] motion-reduce:animate-none" aria-hidden="true" />
            </div>
            <h2 id="whatsapp-redirect-title" className="mt-5 font-title text-2xl font-bold text-[#233329] dark:text-[#F4F1EA]">
              Redirection vers WhatsApp en cours…
            </h2>
            <p className="mt-3 font-body text-sm leading-relaxed text-[#233329]/70 dark:text-[#B4BEB7]">
              Votre récapitulatif de commande est prêt. Si WhatsApp ne s’ouvre pas automatiquement, utilisez le bouton ci-dessous.
            </p>
            <p aria-live="polite" className="mt-4 font-body text-xs text-[#233329]/55 dark:text-[#B4BEB7]">
              {ouvertureManuelle
                ? 'WhatsApp s’ouvre dans un nouvel onglet.'
                : compteARebours === 0
                  ? 'Tentative d’ouverture automatique…'
                  : <>Ouverture automatique dans <span className="font-semibold text-[#C59B27]">{compteARebours} s</span></>}
            </p>
            <a href={whatsappUrl} onClick={() => setOuvertureManuelle(true)} target="_blank" rel="noopener noreferrer" className="mt-6 block w-full rounded-xl bg-[#25D366] px-6 py-3 text-center font-body text-sm font-semibold text-white transition-colors hover:bg-[#1fb85a]">
              Ouvrir WhatsApp
            </a>
          </div>
        </div>
      )}
    </div>
  )
}
