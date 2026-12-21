const TOKEN_KEY = 'alixcoAdminToken'
const PROFIL_KEY = 'alixcoAdminProfil'
const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')

const urlApi = (chemin) => `${API_BASE}${chemin}`

export class ErreurApi extends Error {
  constructor(message, { code = 'API_ERROR', status, cause } = {}) {
    super(message)
    this.name = 'ErreurApi'
    this.code = code
    if (status !== undefined) this.status = status
    if (cause !== undefined) this.cause = cause
  }
}

export const lireSession = () => {
  try {
    const token = localStorage.getItem(TOKEN_KEY)
    if (!token) return null
    const profil = localStorage.getItem(PROFIL_KEY)
    return { token, admin: profil ? JSON.parse(profil) : null }
  } catch {
    return null
  }
}

export const enregistrerSession = ({ token, admin }) => {
  localStorage.setItem(TOKEN_KEY, token)
  localStorage.setItem(PROFIL_KEY, JSON.stringify(admin ?? null))
}

export const effacerSession = () => {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(PROFIL_KEY)
}

const requete = async (chemin, { methode = 'GET', corps, avecAuth = true } = {}) => {
  const entetes = { Accept: 'application/json' }

  if (corps !== undefined) {
    entetes['Content-Type'] = 'application/json'
  }

  if (avecAuth) {
    const session = lireSession()
    if (session?.token) {
      entetes.Authorization = `Bearer ${session.token}`
    }
  }

  let reponse
  try {
    reponse = await fetch(urlApi(chemin), {
      method: methode,
      headers: entetes,
      body: corps !== undefined ? JSON.stringify(corps) : undefined,
    })
  } catch (cause) {
    throw new ErreurApi(
      "Serveur API injoignable. Vérifiez sa disponibilité, son URL et sa configuration CORS.",
      { code: 'API_UNREACHABLE', cause },
    )
  }

  let donnees = null
  const typeContenu = reponse.headers.get('content-type') || ''
  if (!typeContenu.toLowerCase().includes('application/json')) {
    throw new ErreurApi(
      "API indisponible ou mal configurée : le serveur a renvoyé une page web au lieu d'une réponse API.",
      { code: 'API_UNAVAILABLE', status: reponse.status },
    )
  }

  try {
    donnees = await reponse.json()
  } catch (cause) {
    throw new ErreurApi(
      "Réponse API illisible. Vérifiez le déploiement du serveur.",
      { code: 'API_UNAVAILABLE', status: reponse.status, cause },
    )
  }

  if (!reponse.ok) {
    throw new ErreurApi(
      donnees?.message || 'Une erreur est survenue. Réessayez dans un instant.',
      { code: 'HTTP_ERROR', status: reponse.status },
    )
  }

  return donnees
}

export const api = {
  connexion: async (username, motDePasse) => {
    const session = await requete('/api/auth/login', {
      methode: 'POST',
      corps: { username, motDePasse },
      avecAuth: false,
    })
    if (typeof session?.token !== 'string' || !session.token) {
      throw new ErreurApi(
        "Réponse de connexion invalide. Vérifiez le déploiement du serveur API.",
        { code: 'API_UNAVAILABLE' },
      )
    }
    return session
  },
  deconnexion: () => requete('/api/auth/logout', { methode: 'POST' }),
  session: () => requete('/api/auth/session'),
  commandes: () => requete('/api/commandes'),
  creerCommande: (commande) =>
    requete('/api/commandes', {
      methode: 'POST',
      corps: commande,
      avecAuth: false,
    }),
  suivreCommandes: (critere, valeur) =>
    requete(
      `/api/suivi?${new URLSearchParams({ [critere]: valeur }).toString()}`,
      { avecAuth: false },
    ),
  chiffres: () => requete('/api/chiffres', { avecAuth: false }),
  avis: () => requete('/api/avis', { avecAuth: false }),
  creerAvis: (avis) => requete('/api/avis', { methode: 'POST', corps: avis, avecAuth: false }),
  changerStatut: (id, statut) =>
    requete(`/api/commandes/${id}/statut`, {
      methode: 'PATCH',
      corps: { statut },
    }),
  produits: () => requete('/api/produits', { avecAuth: false }),
  creerProduit: (produit) =>
    requete('/api/produits', {
      methode: 'POST',
      corps: produit,
    }),

  changerMotDePasse: (motDePasseActuel, nouveauMotDePasse, confirmation) =>
    requete('/api/auth/change-password', {
      methode: 'POST',
      corps: { motDePasseActuel, nouveauMotDePasse, confirmation },
    }),
  statistiques: () => requete('/api/stats'),
}


export const creerCommande = (commande) => api.creerCommande(commande)
export const suiviCommande = async (id) => {
  const resultats = await api.suivreCommandes('reference', String(id).trim())
  if (Array.isArray(resultats)) {
    if (resultats.length === 0) {
      const err = new Error('Commande introuvable. Vérifiez la référence puis réessayez.')
      err.status = 404
      throw err
    }
    return resultats[0]
  }
  return resultats
}
