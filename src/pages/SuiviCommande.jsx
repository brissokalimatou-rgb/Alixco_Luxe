import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, Package, Clock, Truck, CheckCircle, XCircle, Phone } from 'lucide-react'
import { formatDate, formatPrice } from '../lib/format'
import { suiviCommande } from '../lib/api'
import BoutonRetour from '../components/BoutonRetour'

const ETAPES = [
  { key: 'recue', label: 'Commande reçue', icon: Package },
  { key: 'en_cours', label: 'En préparation', icon: Clock },
  { key: 'pret', label: 'Prête / En livraison', icon: Truck },
  { key: 'cloturee', label: 'Clôturée', icon: CheckCircle },
]

function normaliserStatut(statut) {
  return String(statut ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

const estCloturee = (statut) => ['cloture', 'cloturee'].includes(normaliserStatut(statut))
const estAnnulee = (statut) => ['annule', 'annulee'].includes(normaliserStatut(statut))

function etapeIndex(statut) {
  if (estCloturee(statut)) return 3
  if (estAnnulee(statut)) return -1
  return 1
}

export default function SuiviCommande() {
  const [searchParams] = useSearchParams()
  const [id, setId] = useState('')
  const [commande, setCommande] = useState(null)
  const [erreur, setErreur] = useState('')
  const [chargement, setChargement] = useState(false)

  async function lancerRecherche(valeur) {
    const trimmed = String(valeur || '').trim()
    if (!trimmed) return
    setChargement(true)
    setErreur('')
    setCommande(null)
    try {
      const data = await suiviCommande(trimmed)
      setCommande(data)
    } catch (err) {
      setErreur(err.message || 'Commande introuvable. Vérifiez la référence puis réessayez.')
    } finally {
      setChargement(false)
    }
  }

  async function rechercher(e) {
    e.preventDefault()
    await lancerRecherche(id)
  }

  useEffect(() => {
    const ref = searchParams.get('reference') || searchParams.get('id') || ''
    if (ref) {
      setId(ref.toUpperCase())
      void lancerRecherche(ref)
    }
  }, [searchParams])

  const actif = commande ? etapeIndex(commande.statut) : -1
  const annule = estAnnulee(commande?.statut)
  const cloturee = estCloturee(commande?.statut)

  return (
    <main className="min-h-screen bg-[#FAF8F5] px-4 py-16 transition-colors duration-300 dark:bg-[#111A15] sm:px-6 sm:py-20">
      <div className="mx-auto max-w-2xl">
        <p className="text-center font-body text-[11px] font-semibold uppercase tracking-[0.24em] text-[#C59B27]">
          Suivi de commande
        </p>
        <h1 className="mt-3 text-center font-title text-4xl font-bold text-[#233329] dark:text-[#F4F1EA] sm:text-5xl">
          Où en est votre commande ?
        </h1>
        <p className="mx-auto mt-4 max-w-lg text-center font-body text-base leading-relaxed text-[#233329]/70 dark:text-[#B4BEB7]">
          Entrez votre numéro de commande pour suivre son avancement en temps réel.
        </p>

        <form onSubmit={rechercher} className="mx-auto mt-10 flex max-w-md gap-3">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#233329]/35 dark:text-[#B4BEB7]/80" />
            <input
              type="text"
              value={id}
              onChange={(e) => setId(e.target.value.toUpperCase())}
              placeholder="Ex. ALX-260408-4521"
              className="w-full rounded-xl border border-[#233329]/15 bg-white py-3.5 pl-11 pr-4 font-body text-sm tracking-wide text-[#233329] outline-none transition placeholder:text-[#233329]/35 focus:border-[#C59B27] focus:ring-2 focus:ring-[#C59B27]/15 dark:border-[#C59B27]/20 dark:bg-[#18241D] dark:text-[#F4F1EA] dark:placeholder:text-[#FAF8F5]/35"
            />
          </div>
          <button
            type="submit"
            disabled={chargement || !id.trim()}
            className="rounded-xl bg-[#233329] px-6 py-3.5 font-body text-sm font-semibold text-[#FAF8F5] transition hover:bg-[#2f4639] disabled:opacity-50 dark:bg-[#C59B27] dark:text-[#1A1F1C] dark:hover:bg-[#d4aa3a]"
          >
            {chargement ? '...' : 'Suivre'}
          </button>
        </form>

        {erreur && (
          <p className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-center font-body text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
            {erreur}
          </p>
        )}

        {commande && (
          <div className="mt-10 rounded-3xl border border-[#233329]/10 bg-white p-6 shadow-sm transition-colors duration-300 dark:border-[#C59B27]/20 dark:bg-[#18241D] sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#233329]/10 pb-5 dark:border-[#C59B27]/20">
              <div>
                <p className="font-body text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C59B27]">Commande</p>
                <p className="mt-1 font-body text-2xl font-bold tracking-wide text-[#233329] dark:text-[#F4F1EA]">{commande.id || commande.reference}</p>
                <p className="mt-1 font-body text-sm text-[#233329]/60 dark:text-[#B4BEB7]">Passée le {formatDate(commande.date_commande)}</p>
              </div>
              <div className="text-right">
                <p className="font-body text-sm text-[#233329]/60 dark:text-[#B4BEB7]">{commande.nom_produit || commande.article}</p>
                <p className="font-body text-lg font-bold text-[#233329] dark:text-[#F4F1EA]">{formatPrice(commande.prix)}</p>
                <span className={`mt-2 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-body text-[11px] font-semibold ${cloturee ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300' : annule ? 'border-red-200 bg-red-50 text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300' : 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300'}`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${cloturee ? 'bg-emerald-500' : annule ? 'bg-red-500' : 'bg-amber-500'}`} aria-hidden="true" />
                  {cloturee ? 'Clôturée' : annule ? 'Annulée' : 'En cours'}
                </span>
              </div>
            </div>

            {annule ? (
              <div className="mt-8 flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 dark:border-red-500/30 dark:bg-red-500/10">
                <XCircle className="h-6 w-6 shrink-0 text-red-500 dark:text-red-400" />
                <div>
                  <p className="font-body text-sm font-semibold text-red-700 dark:text-red-300">Commande annulée</p>
                  <p className="font-body text-xs text-red-600/80 dark:text-red-300/75">Contactez-nous pour plus d'informations.</p>
                </div>
              </div>
            ) : (
              <div className="mt-8">
                <div className="relative flex items-start justify-between">
                  <div className="absolute left-0 top-5 h-0.5 w-full bg-[#233329]/10 dark:bg-[#FAF8F5]/10" aria-hidden="true" />
                  <div
                    className="absolute left-0 top-5 h-0.5 bg-[#C59B27] transition-all duration-700"
                    style={{ width: `${(actif / (ETAPES.length - 1)) * 100}%` }}
                    aria-hidden="true"
                  />
                  {ETAPES.map((etape, i) => {
                    const Icon = etape.icon
                    const done = i <= actif
                    const current = i === actif
                    return (
                      <div key={etape.key} className="relative z-10 flex w-1/4 flex-col items-center text-center">
                        <span
                          className={`flex h-10 w-10 items-center justify-center rounded-full border-2 transition-all duration-300 ${done ? 'border-[#C59B27] bg-[#C59B27] text-white' : 'border-[#233329]/15 bg-white text-[#233329]/35 dark:border-[#FAF8F5]/15 dark:bg-[#18241D] dark:text-[#B4BEB7]/70'} ${current ? 'ring-4 ring-[#C59B27]/15' : ''}`}
                        >
                          <Icon size={18} />
                        </span>
                        <p className={`mt-3 font-body text-[11px] font-medium leading-snug sm:text-xs ${done ? 'text-[#233329] dark:text-[#F4F1EA]' : 'text-[#233329]/40 dark:text-[#B4BEB7]/80'}`}>
                          {etape.label}
                        </p>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            <p className="mt-8 flex items-center justify-center gap-2 font-body text-xs text-[#233329]/55 dark:text-[#B4BEB7]">
              <Phone size={13} />
              Une question ? Contactez-nous sur WhatsApp au +229 01 46 61 66 05
            </p>
          </div>
        )}

        <div className="mt-10 flex justify-center">
          <BoutonRetour label="Retour à l'accueil" />
        </div>
      </div>
    </main>
  )
}
