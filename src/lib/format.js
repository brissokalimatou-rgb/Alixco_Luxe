export const WHATSAPP_NUMBER = '2290146616605'
export const TELEPHONE_CONTACT = '+229 01 46 61 66 05'
export const LIEN_TELEPHONE_CONTACT = 'tel:+2290146616605'

export const STATUT_EN_COURS = 'en cours'
export const STATUT_CLOTURE = 'clôturé'

export const formatPrice = (prix) =>
  `${new Intl.NumberFormat('fr-FR').format(Number(prix) || 0)} FCFA`

export const formatDate = (date) =>
  new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(date))

export const formatDateHeure = (date) =>
  new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date))

export const statutLabel = (statut) =>
  statut === STATUT_CLOTURE ? 'Clôturé' : 'En cours'

export const normalizePhone = (telephone) => {
  const chiffres = String(telephone ?? '').replace(/\D/g, '')
  if (!chiffres) return ''
  if (chiffres.startsWith('229')) return chiffres
  return `229${chiffres}`
}

export const buildWhatsappUrl = (numero, message) =>
  `https://wa.me/${normalizePhone(numero)}?text=${encodeURIComponent(message)}`

export const estDansLeMoisCourant = (date, maintenant = new Date()) => {
  if (!date) return false
  const d = new Date(date)
  if (Number.isNaN(d.getTime())) return false
  return (
    d.getFullYear() === maintenant.getFullYear() &&
    d.getMonth() === maintenant.getMonth()
  )
}

export const afficherPrix = (prix) => new Intl.NumberFormat('fr-FR').format(Number(prix) || 0)

export function genererIdCommande() {
  const d = new Date()
  const y = String(d.getFullYear()).slice(-2)
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const rand = String(Math.floor(1000 + Math.random() * 9000))
  return `ALX-${y}${m}${day}-${rand}`
}
