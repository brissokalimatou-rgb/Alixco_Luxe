const TOKEN_KEY = 'alixcoAdminToken'
const PROFIL_KEY = 'alixcoAdminProfil'
const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')

const urlApi = (chemin) => `${API_BASE}${chemin}`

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

  const reponse = await fetch(urlApi(chemin), {
    method: methode,
    headers: entetes,
    body: corps !== undefined ? JSON.stringify(corps) : undefined,
  })

  let donnees = null
  try {
    donnees = await reponse.json()
  } catch {
    donnees = null
  }

  if (!reponse.ok) {
    const erreur = new Error(
      donnees?.message || 'Une erreur est survenue. Réessayez dans un instant.',
    )
    erreur.status = reponse.status
    throw erreur
  }

  return donnees
}

export const api = {
  connexion: (username, motDePasse) =>
    requete('/api/auth/login', {
      methode: 'POST',
      corps: { username, motDePasse },
      avecAuth: false,
    }),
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
