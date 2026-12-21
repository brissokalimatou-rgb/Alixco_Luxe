import crypto from 'node:crypto'
import process from 'node:process'
import express from 'express'
import {
  db,
  ErreurMotDePasse,
  hacherMotDePasse,
  STATUT_CLOTURE,
  STATUT_EN_COURS,
  STATUTS,
  validerMotDePasseFort,
  verifierMotDePasse,
} from './db.js'
import {
  categorieCatalogueProduit,
  dedupliquerProduits,
  normaliserPrixCatalogue,
  prixCatalogueProduit,
} from '../shared/catalogue.js'
import { categories as categoriesStatiques } from '../src/data/products.js'

try {
  process.loadEnvFile()
} catch {
  // Le serveur fonctionne aussi avec les variables d'environnement du système.
}

const app = express()
const PORT = Number(process.env.PORT) || 3001

const DUREE_SESSION_MS = 24 * 60 * 60 * 1000
const LIMITE_CONNEXIONS = 5
const LIMITE_MOT_DE_PASSE = 5
const FENETRE_LIMITATION_MS = 15 * 60 * 1000
const PRIX_MAX = 100_000_000
const ORIGINES_AUTORISEES = new Set(
  (process.env.API_ORIGINS || '')
    .split(',')
    .map((origine) => origine.trim())
    .filter(Boolean),
)

const sessions = new Map()

const CATEGORIES_PRODUITS = new Map([
  ['gourdes', 'Gourdes'],
  ['colliers', 'Colliers'],
  ['montres', 'Montres'],
  ['gourmettes', 'Gourmettes'],
  ['bracelets', 'Bracelets'],
  ['bracelets-acier', 'Bracelets acier'],
  ['bracelets-corde', 'Bracelets corde'],
  ['agendas', 'Agendas'],
  ['stylos', 'Stylos'],
  ['bic', 'Bic'],
  ['portefeuilles', 'Portefeuilles'],
])
const ARTICLES_STATIQUES = categoriesStatiques.flatMap((categorie) =>
  categorie.articles.map((article) => ({
    ...article,
    categorieId: categorie.id,
  })),
)

const EMPLACEMENTS_PAR_CATEGORIE = {
  gourdes: ['Centré horizontal (face avant)', 'Vertical (le long du corps)', 'Sur le bouchon / couvercle', 'Face arrière — centré'],
  colliers: ['Face avant — centré', 'Face arrière / Verso — centré', 'Sur le fermoir'],
  montres: ['Dos du boîtier — centré', 'Sur le bracelet', 'Cadran — centré'],
  gourmettes: ['Face avant — centré', 'Face arrière / Verso — centré', 'Intérieur de la plaque', 'Sur le fermoir'],
  bracelets: ['Face avant — centré', 'Face arrière / Verso — centré', 'Intérieur du bracelet'],
  'bracelets-acier': ['Face avant — centré', 'Intérieur du bracelet', 'Face extérieure — centré'],
  'bracelets-corde': ['Face avant — centré', 'Sur le fermoir', 'Face extérieure — centré'],
  agendas: ['Face avant — centré', 'En bas à droite', "À l'intérieur / première page", 'Sur le stylo assorti'],
  stylos: ['Centré horizontal (sur le corps)', 'Vertical (le long du corps)', 'Sur le clip / capuchon'],
  bic: ['Centré horizontal (sur le corps)', 'Sur le clip / capuchon'],
  portefeuilles: ['Face avant — centré', "À l'intérieur", 'En bas à droite'],
}

const lireAdmin = () =>
  db
    .prepare(`
      SELECT id, username, sel, hash, mot_de_passe_temporaire
      FROM administrateurs WHERE id = 1
    `)
    .get()

const adminPublic = (administrateur) => ({
  username: administrateur.username,
  motDePasseTemporaire: Boolean(administrateur.mot_de_passe_temporaire),
})

const identifierAdmin = (username, motDePasse) => {
  const administrateur = lireAdmin()
  if (!administrateur) return null

  const valide = verifierMotDePasse(
    motDePasse,
    administrateur.sel,
    administrateur.hash,
  )

  if (!valide || username !== administrateur.username.toLowerCase()) {
    return null
  }

  return administrateur
}

app.disable('x-powered-by')

app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('X-Frame-Options', 'DENY')
  res.setHeader('Referrer-Policy', 'no-referrer')
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin')
  res.setHeader('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'")
  res.setHeader('Cache-Control', 'no-store')
  return next()
})

app.use((req, res, next) => {
  const origine = req.headers.origin

  if (origine && ORIGINES_AUTORISEES.has(origine)) {
    res.setHeader('Access-Control-Allow-Origin', origine)
    res.setHeader('Vary', 'Origin')
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, OPTIONS')
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  }

  if (req.method === 'OPTIONS') return res.status(204).end()
  return next()
})

app.use(express.json({ limit: '128kb' }))

class ErreurValidation extends Error {}

const nettoyerTexte = (valeur) => String(valeur ?? '').trim()

const validerTexte = (valeur, nom, max, obligatoire = false) => {
  if (valeur === undefined || valeur === null || valeur === '') {
    if (obligatoire) {
      throw new ErreurValidation(`Le champ ${nom} est obligatoire.`)
    }
    return ''
  }

  if (typeof valeur !== 'string') {
    throw new ErreurValidation(`Le champ ${nom} doit être une chaîne de texte.`)
  }

  const texte = valeur.trim()
  if (obligatoire && !texte) {
    throw new ErreurValidation(`Le champ ${nom} est obligatoire.`)
  }
  if (texte.length > max) {
    throw new ErreurValidation(
      `Le champ ${nom} ne peut pas dépasser ${max} caractères.`,
    )
  }

  return texte
}

const validerPrix = (valeur) => {
  if (
    typeof valeur !== 'number' ||
    !Number.isFinite(valeur) ||
    valeur < 0 ||
    valeur > PRIX_MAX
  ) {
    throw new ErreurValidation(
      `Le prix total doit être un nombre compris entre 0 et ${PRIX_MAX}.`,
    )
  }
  return Math.round(valeur)
}

const validerImage = (valeur) => {
  const image = validerTexte(valeur, 'image', 2000)
  if (!image) return ''
  if (/^https?:\/\//i.test(image) || /^data:image\/(png|jpe?g|webp|gif);base64,/i.test(image)) {
    return image
  }
  if (!/^\/images\/[\w\s()\-.'’]+$/.test(image)) {
    throw new ErreurValidation(
      'Le visuel doit être une URL http(s), une image intégrée ou un chemin /images/....',
    )
  }
  return image
}

const validerEmplacements = (valeur, categorieId) => {
  if (valeur === undefined || valeur === null || valeur === '') {
    return EMPLACEMENTS_PAR_CATEGORIE[categorieId] || []
  }
  if (!Array.isArray(valeur) || valeur.length > 8) {
    throw new ErreurValidation('La liste des emplacements est invalide.')
  }
  const emplacements = valeur.map((element) => validerTexte(element, 'emplacement', 120, true))
  if (new Set(emplacements).size !== emplacements.length) {
    throw new ErreurValidation('Chaque emplacement doit être unique.')
  }
  return emplacements
}

const slugifier = (valeur) =>
  valeur
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || 'produit'

const surErreurValidation = (handler) => (req, res, next) => {
  try {
    return handler(req, res, next)
  } catch (erreur) {
    if (erreur instanceof ErreurValidation || erreur instanceof ErreurMotDePasse) {
      return res.status(400).json({ message: erreur.message })
    }
    return next(erreur)
  }
}

const normaliserStatut = (valeur) => {
  const brut = nettoyerTexte(valeur).toLowerCase()
  const statut = brut
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
  if (statut === 'en cours') return STATUT_EN_COURS
  if (statut === 'cloture' || statut === 'cloturee' || /^cl.tur./.test(brut)) return STATUT_CLOTURE
  return null
}


const commandePublique = (ligne) => ({
  id: Number(ligne.id),
  reference: ligne.reference,
  client_nom: ligne.client_nom,
  client_telephone: ligne.client_telephone,
  client_ville: ligne.client_ville,
  article_nom: ligne.article_nom,
  materiau: ligne.materiau,
  texte_gravure: ligne.texte_gravure,
  police: ligne.police,
  couleur_gravure: ligne.couleur_gravure,
  emplacement_gravure: ligne.emplacement_gravure || '',
  remarques_gravure: ligne.remarques_gravure || '',
  prix_total: Number(ligne.prix_total),
  statut: ligne.statut,
  date_creation: ligne.date_creation,
})

const nettoyerSessions = () => {
  const maintenant = Date.now()
  for (const [token, session] of sessions) {
    if (session.expireA <= maintenant) sessions.delete(token)
  }
}

const creerLimiteur = (limite, message) => {
  const tentatives = new Map()

  const limiteur = (req, res, next) => {
    const maintenant = Date.now()
    const ip = req.ip || req.socket.remoteAddress || 'inconnue'
    let etat = tentatives.get(ip)

    if (!etat || maintenant - etat.depuis >= FENETRE_LIMITATION_MS) {
      etat = { depuis: maintenant, tentatives: 0, bloqueJusqu: 0 }
      tentatives.set(ip, etat)
    }

    if (etat.bloqueJusqu > maintenant || etat.tentatives >= limite) {
      etat.bloqueJusqu = maintenant + FENETRE_LIMITATION_MS
      return res.status(429).json({ message })
    }

    etat.tentatives += 1
    res.on('finish', () => {
      if (res.statusCode < 400) tentatives.delete(ip)
    })

    return next()
  }

  limiteur.nettoyer = () => {
    const maintenant = Date.now()
    for (const [ip, etat] of tentatives) {
      if (
        maintenant - etat.depuis >= FENETRE_LIMITATION_MS &&
        etat.bloqueJusqu <= maintenant
      ) {
        tentatives.delete(ip)
      }
    }
  }

  return limiteur
}

const limiteurConnexion = creerLimiteur(
  LIMITE_CONNEXIONS,
  'Trop de tentatives de connexion. Réessayez dans quelques minutes.',
)
const limiteurMotDePasse = creerLimiteur(
  LIMITE_MOT_DE_PASSE,
  'Trop de tentatives de changement de mot de passe. Réessayez dans quelques minutes.',
)
const limiteurSuivi = creerLimiteur(
  10,
  'Trop de recherches de commande. Réessayez dans quelques minutes.',
)
const limiteurCommande = creerLimiteur(
  10,
  'Trop de demandes de commande. Réessayez dans quelques minutes.',
)
const limiteurAvis = creerLimiteur(
  5,
  'Trop de messages envoyés. Réessayez dans quelques minutes.',
)
const limiteurProduit = creerLimiteur(
  20,
  'Trop de produits ajoutés. Réessayez dans quelques minutes.',
)

const minuteurNettoyage = setInterval(() => {
  nettoyerSessions()
  limiteurConnexion.nettoyer()
  limiteurMotDePasse.nettoyer()
  limiteurSuivi.nettoyer()
}, 60_000)
minuteurNettoyage.unref?.()

const requireAdmin = (req, res, next) => {
  const entete = req.headers.authorization ?? ''
  const token = entete.startsWith('Bearer ') ? entete.slice(7).trim() : ''
  const session = token ? sessions.get(token) : null

  if (!session || session.expireA <= Date.now()) {
    if (session) sessions.delete(token)
    return res.status(401).json({
      message: 'Session administrateur invalide ou expirée. Reconnectez-vous.',
    })
  }

  req.token = token
  req.admin = session.admin
  return next()
}

app.get('/api/health', (_req, res) => {
  res.json({ statut: 'ok', service: 'Alixco Luxe API' })
})

app.post('/api/auth/login', limiteurConnexion, (req, res) => {
  const username =
    typeof req.body?.username === 'string'
      ? req.body.username.trim().toLowerCase().slice(0, 80)
      : ''
  const motDePasse =
    typeof req.body?.motDePasse === 'string'
      ? req.body.motDePasse.slice(0, 128)
      : ''

  const administrateur = identifierAdmin(username, motDePasse)
  if (!administrateur) {
    return res.status(401).json({
      message:
        "Identifiants invalides. Vérifiez votre nom d'utilisateur et votre mot de passe.",
    })
  }

  nettoyerSessions()
  const token = crypto.randomUUID()
  const admin = {
    ...adminPublic(administrateur),
    connecteLe: new Date().toISOString(),
  }
  sessions.set(token, { admin, expireA: Date.now() + DUREE_SESSION_MS })

  return res.json({ token, admin })
})

app.post('/api/auth/logout', requireAdmin, (req, res) => {
  sessions.delete(req.token)
  res.json({ message: 'Déconnexion réussie.' })
})

app.get('/api/auth/session', requireAdmin, (req, res) => {
  const administrateur = lireAdmin()
  if (administrateur && req.admin?.username !== administrateur.username) {
    sessions.delete(req.token)
    return res.status(401).json({
      message: 'Session administrateur invalide. Reconnectez-vous.',
    })
  }

  if (administrateur) {
    req.admin.motDePasseTemporaire = Boolean(
      administrateur.mot_de_passe_temporaire,
    )
  }

  return res.json({ admin: req.admin })
})

app.post(
  '/api/auth/change-password',
  requireAdmin,
  limiteurMotDePasse,
  surErreurValidation((req, res) => {
    const corps = req.body ?? {}
    const motDePasseActuel =
      typeof corps.motDePasseActuel === 'string'
        ? corps.motDePasseActuel.slice(0, 128)
        : ''
    const nouveauMotDePasse =
      typeof corps.nouveauMotDePasse === 'string'
        ? corps.nouveauMotDePasse.slice(0, 128)
        : ''
    const confirmation =
      typeof corps.confirmation === 'string'
        ? corps.confirmation.slice(0, 128)
        : ''

    if (!motDePasseActuel || !nouveauMotDePasse || !confirmation) {
      throw new ErreurValidation(
        'Tous les champs du mot de passe sont obligatoires.',
      )
    }

    const administrateur = lireAdmin()
    if (!administrateur) {
      return res.status(503).json({
        message: 'Compte administrateur indisponible. Contactez le support.',
      })
    }

    if (
      !verifierMotDePasse(
        motDePasseActuel,
        administrateur.sel,
        administrateur.hash,
      )
    ) {
      return res.status(401).json({ message: 'Mot de passe actuel incorrect.' })
    }

    try {
      validerMotDePasseFort(nouveauMotDePasse, 'nouveau mot de passe')
    } catch (erreur) {
      if (erreur instanceof ErreurMotDePasse) {
        throw new ErreurValidation(erreur.message)
      }
      throw erreur
    }

    if (nouveauMotDePasse !== confirmation) {
      throw new ErreurValidation(
        'La confirmation ne correspond pas au nouveau mot de passe.',
      )
    }

    if (
      verifierMotDePasse(
        nouveauMotDePasse,
        administrateur.sel,
        administrateur.hash,
      )
    ) {
      throw new ErreurValidation(
        'Le nouveau mot de passe doit être différent du précédent.',
      )
    }

    const { sel, hash } = hacherMotDePasse(nouveauMotDePasse)
    db.prepare(`
      UPDATE administrateurs
      SET sel = ?, hash = ?, mot_de_passe_temporaire = 0, date_modification = ?
      WHERE id = 1
    `).run(sel, hash, new Date().toISOString())

    for (const [token] of sessions) {
      if (token !== req.token) sessions.delete(token)
    }

    req.admin.motDePasseTemporaire = false
    return res.json({
      message: 'Mot de passe modifié avec succès.',
      admin: req.admin,
    })
  }),
)

app.get('/api/commandes', requireAdmin, surErreurValidation((req, res) => {
  const clefsAutorisees = new Set(['statut', 'recherche'])
  const clefsInattendues = Object.keys(req.query).filter(
    (cle) => !clefsAutorisees.has(cle),
  )
  if (clefsInattendues.length) {
    throw new ErreurValidation('Paramètres de requête non autorisés.')
  }

  const filtres = []
  const valeurs = []

  if (req.query.statut !== undefined) {
    const statut = normaliserStatut(
      validerTexte(req.query.statut, 'statut', 50, true),
    )
    if (!statut) {
      return res.status(400).json({ message: 'Statut de filtre invalide.' })
    }
    filtres.push('statut = ?')
    valeurs.push(statut)
  }

  if (req.query.recherche !== undefined) {
    const recherche = validerTexte(req.query.recherche, 'recherche', 100)
    if (recherche) {
      const motif = `%${recherche.replace(/[\\%_]/g, '\\$&')}%`
      filtres.push("(client_nom LIKE ? ESCAPE '\\' OR reference LIKE ? ESCAPE '\\')")
      valeurs.push(motif, motif)
    }
  }

  const where = filtres.length ? `WHERE ${filtres.join(' AND ')}` : ''
  const lignes = db
    .prepare(
      `SELECT * FROM commandes ${where} ORDER BY date_creation DESC, id DESC`,
    )
    .all(...valeurs)

  return res.json(lignes.map(commandePublique))
}))

app.post('/api/commandes', limiteurCommande, surErreurValidation((req, res) => {
  const corps = req.body ?? {}

  const clientNom = validerTexte(corps.client_nom, 'client_nom', 100, true)
  const clientTelephone = validerTexte(
    corps.client_telephone,
    'client_telephone',
    30,
    true,
  )
  const articleNom = validerTexte(corps.article_nom, 'article_nom', 120, true)
  const prixTotal = validerPrix(corps.prix_total)
  const clientVille = validerTexte(corps.client_ville, 'client_ville', 100)
  const materiau = validerTexte(corps.materiau, 'materiau', 80)
  const texteGravure = validerTexte(corps.texte_gravure, 'texte_gravure', 200)
  const police = validerTexte(corps.police, 'police', 60)
  const couleurGravure = validerTexte(
    corps.couleur_gravure,
    'couleur_gravure',
    60,
  )
  const emplacementGravure = validerTexte(
    corps.emplacement_gravure,
    'emplacement_gravure',
    120,
  )
  const remarquesGravure = validerTexte(
    corps.remarques_gravure,
    'remarques_gravure',
    400,
  )

  const prochainId = Number(
    db.prepare('SELECT COALESCE(MAX(id), 0) + 1 AS id FROM commandes').get().id,
  )
  const reference = `ALX-${String(prochainId).padStart(3, '0')}`

  const insertion = db.prepare(`
    INSERT INTO commandes (
      reference, client_nom, client_telephone, client_ville,
      article_nom, materiau, texte_gravure, police, couleur_gravure,
      emplacement_gravure, remarques_gravure,
      prix_total, statut, date_creation
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)

  const resultat = insertion.run(
    reference,
    clientNom,
    clientTelephone,
    clientVille,
    articleNom,
    materiau,
    texteGravure,
    police,
    couleurGravure,
    emplacementGravure,
    remarquesGravure,
    prixTotal,
    STATUT_EN_COURS,
    new Date().toISOString(),
  )

  const commande = db
    .prepare('SELECT * FROM commandes WHERE id = ?')
    .get(Number(resultat.lastInsertRowid))

  return res.status(201).json(commandePublique(commande))
}))

app.patch(
  '/api/commandes/:id/statut',
  requireAdmin,
  surErreurValidation((req, res) => {
    if (!/^\d+$/.test(req.params.id)) {
      return res.status(400).json({ message: 'Identifiant de commande invalide.' })
    }

    const id = Number(req.params.id)
    if (!Number.isSafeInteger(id) || id <= 0) {
      return res.status(400).json({ message: 'Identifiant de commande invalide.' })
    }

    const corps = req.body ?? {}
    const statutDemande = corps.statut === undefined || corps.statut === null
      ? null
      : validerTexte(corps.statut, 'statut', 50, true)
    const statutNormalise = statutDemande ? normaliserStatut(statutDemande) : null

    if (statutDemande && !statutNormalise) {
      return res.status(400).json({
        message: `Statut invalide. Valeurs autorisées : ${STATUTS.join(', ')}.`
      })
    }

    const commande = db.prepare('SELECT * FROM commandes WHERE id = ?').get(id)
    if (!commande) {
      return res.status(404).json({ message: 'Commande introuvable.' })
    }

    const nouveauStatut =
      statutNormalise ??
      (commande.statut === STATUT_EN_COURS ? STATUT_CLOTURE : STATUT_EN_COURS)

    db.prepare('UPDATE commandes SET statut = ? WHERE id = ?').run(nouveauStatut, id)

    const miseAJour = db.prepare('SELECT * FROM commandes WHERE id = ?').get(id)
    return res.json(commandePublique(miseAJour))
  }),
)

app.get('/api/stats', requireAdmin, (_req, res) => {
  const global = db
    .prepare(`
      SELECT
        COUNT(*) AS total_commandes,
        COALESCE(SUM(prix_total), 0) AS chiffre_affaires,
        COALESCE(SUM(CASE WHEN statut = 'en cours' THEN 1 ELSE 0 END), 0) AS en_cours,
        COALESCE(SUM(CASE WHEN statut = 'clôturé' THEN 1 ELSE 0 END), 0) AS cloturees
      FROM commandes
    `)
    .get()

  const moisCourant = new Date().toISOString().slice(0, 7)

  const meilleurClient = db
    .prepare(`
      SELECT
        client_nom,
        client_telephone,
        client_ville,
        COUNT(*) AS nombre_commandes,
        COALESCE(SUM(prix_total), 0) AS total_depense,
        MAX(CASE WHEN statut = 'en cours' THEN 1 ELSE 0 END) AS a_commande_en_cours,
        (SELECT statut FROM commandes c2 WHERE c2.client_telephone = commandes.client_telephone AND substr(c2.date_creation, 1, 7) = ? ORDER BY c2.date_creation DESC, c2.id DESC LIMIT 1) AS dernier_statut
      FROM commandes
      WHERE substr(date_creation, 1, 7) = ?
      GROUP BY client_telephone
      ORDER BY nombre_commandes DESC, total_depense DESC
      LIMIT 1
    `)
    .get(moisCourant, moisCourant)

  const topClients = db
    .prepare(`
      SELECT
        client_nom,
        client_telephone,
        client_ville,
        COUNT(*) AS nombre_commandes,
        COALESCE(SUM(prix_total), 0) AS total_depense,
        MAX(CASE WHEN statut = 'en cours' THEN 1 ELSE 0 END) AS a_commande_en_cours,
        (SELECT statut FROM commandes c2 WHERE c2.client_telephone = commandes.client_telephone ORDER BY c2.date_creation DESC, c2.id DESC LIMIT 1) AS dernier_statut
      FROM commandes
      GROUP BY client_telephone
      ORDER BY nombre_commandes DESC, total_depense DESC
      LIMIT 5
    `)
    .all()

  const topArticles = db
    .prepare(`
      SELECT
        article_nom,
        COUNT(*) AS nombre_commandes,
        COALESCE(SUM(prix_total), 0) AS total_depense
      FROM commandes
      GROUP BY article_nom
      ORDER BY nombre_commandes DESC, total_depense DESC
      LIMIT 5
    `)
    .all()

  return res.json({
    chiffreAffaires: Number(global.chiffre_affaires ?? 0),
    totalCommandes: Number(global.total_commandes ?? 0),
    enCours: Number(global.en_cours ?? 0),
    cloturees: Number(global.cloturees ?? 0),
    moisCourant,
    meilleurClient: meilleurClient
      ? {
          nom: meilleurClient.client_nom,
          telephone: meilleurClient.client_telephone,
          ville: meilleurClient.client_ville,
          nombreCommandes: Number(meilleurClient.nombre_commandes),
          totalDepense: Number(meilleurClient.total_depense),
          aCommandeEnCours: Number(meilleurClient.a_commande_en_cours) === 1,
          dernierStatut: meilleurClient.dernier_statut || STATUT_EN_COURS,
        }
      : null,
    topClients: topClients.map((client) => ({
      nom: client.client_nom,
      telephone: client.client_telephone,
      ville: client.client_ville,
      nombreCommandes: Number(client.nombre_commandes),
      totalDepense: Number(client.total_depense),
      aCommandeEnCours: Number(client.a_commande_en_cours) === 1,
      dernierStatut: client.dernier_statut || STATUT_EN_COURS,
    })),
    topArticles: topArticles.map((article) => ({
      nom: article.article_nom,
      nombreCommandes: Number(article.nombre_commandes),
      totalDepense: Number(article.total_depense),
    })),
  })
})

const produitPublic = (ligne) => normaliserPrixCatalogue({
  id: ligne.id,
  nom: ligne.nom,
  categorieId: ligne.categorie_id,
  categorieNom: ligne.categorie_nom,
  prix: Number(ligne.prix),
  image: ligne.image || '',
  materiau: ligne.materiau || '',
  description: ligne.description || '',
  emplacements: (() => {
    try {
      const liste = JSON.parse(ligne.emplacements || '[]')
      return Array.isArray(liste) ? liste : []
    } catch {
      return []
    }
  })(),
  dateCreation: ligne.date_creation,
})

app.get('/api/produits', (_req, res) => {
  const lignes = db
    .prepare('SELECT * FROM produits ORDER BY date_creation DESC, rowid DESC')
    .all()
  return res.json(dedupliquerProduits(lignes.map(produitPublic), ARTICLES_STATIQUES))
})

app.post(
  '/api/produits',
  requireAdmin,
  limiteurProduit,
  surErreurValidation((req, res) => {
    const corps = req.body ?? {}

    const nom = validerTexte(corps.nom, 'nom du produit', 120, true)
    const categorieSaisie = validerTexte(corps.categorieId, 'catégorie', 60, true)
    if (!CATEGORIES_PRODUITS.has(categorieSaisie)) {
      throw new ErreurValidation('Cette catégorie de produit est inconnue.')
    }
    const categorieId = categorieCatalogueProduit({
      id: slugifier(nom),
      nom,
      categorieId: categorieSaisie,
    })

    if (typeof corps.prix !== 'number' || !Number.isFinite(corps.prix)) {
      throw new ErreurValidation('Le prix du produit est obligatoire.')
    }
    const prixSaisi = validerPrix(corps.prix)
    const prix = prixCatalogueProduit({ categorieId, nom }) ?? prixSaisi
    const image = validerImage(corps.image)
    const produitsExistants = db
      .prepare('SELECT id, nom, image FROM produits')
      .all()
    if (dedupliquerProduits([{ nom, image }], [...ARTICLES_STATIQUES, ...produitsExistants]).length === 0) {
      throw new ErreurValidation('Cet article ou cette image existe déjà dans le catalogue.')
    }
    const materiau = validerTexte(corps.materiau, 'matériau', 80)
    const description = validerTexte(corps.description, 'description', 400)
    const emplacements = validerEmplacements(corps.emplacements, categorieId)

    const base = slugifier(nom)
    let id = base
    let suffixe = 2
    while (db.prepare('SELECT 1 FROM produits WHERE id = ?').get(id)) {
      id = `${base}-${suffixe}`
      suffixe += 1
    }

    db.prepare(`
      INSERT INTO produits (
        id, nom, categorie_id, categorie_nom, prix,
        image, materiau, description, emplacements, date_creation
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      nom,
      categorieId,
      CATEGORIES_PRODUITS.get(categorieId),
      prix,
      image,
      materiau,
      description,
      JSON.stringify(emplacements),
      new Date().toISOString(),
    )

    const produit = db.prepare('SELECT * FROM produits WHERE id = ?').get(id)
    return res.status(201).json(produitPublic(produit))
  }),
)

const TELEPHONE_SUIVI_SQL =
  "REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(client_telephone, ' ', ''), '.', ''), '-', ''), '(', ''), ')', '')"

const commandeSuivable = (ligne) => ({
  reference: ligne.reference,
  clientNom: ligne.client_nom,
  article: ligne.article_nom,
  texteGravure: ligne.texte_gravure || '',
  statut: ligne.statut,
  dateCommande: ligne.date_creation,
  prix: Number(ligne.prix_total),
})

app.get('/api/suivi', limiteurSuivi, surErreurValidation((req, res) => {
  const clefsAutorisees = new Set(['telephone', 'reference'])
  const clefsInattendues = Object.keys(req.query).filter(
    (cle) => !clefsAutorisees.has(cle),
  )
  if (clefsInattendues.length) {
    throw new ErreurValidation('Paramètres de recherche non autorisés.')
  }

  const telephone = validerTexte(req.query.telephone, 'telephone', 30)
  const reference = validerTexte(req.query.reference, 'reference', 40)

  if (Boolean(telephone) === Boolean(reference)) {
    throw new ErreurValidation(
      'Indiquez un numéro de téléphone ou une référence de commande.',
    )
  }

  const telephoneNormalise = telephone.replace(/[\s.\-()]/g, '')
  const lignes = telephone
    ? db
        .prepare(`
          SELECT reference, client_nom, article_nom, texte_gravure,
                 statut, date_creation, prix_total
          FROM commandes
          WHERE ${TELEPHONE_SUIVI_SQL} = ?
          ORDER BY date_creation DESC, id DESC
          LIMIT 20
        `)
        .all(telephoneNormalise)
    : db
        .prepare(`
          SELECT reference, client_nom, article_nom, texte_gravure,
                 statut, date_creation, prix_total
          FROM commandes
          WHERE UPPER(reference) = UPPER(?)
          ORDER BY date_creation DESC, id DESC
          LIMIT 20
        `)
        .all(reference)

  return res.json(lignes.map(commandeSuivable))
}))

const avisPublic = (ligne) => ({
  id: Number(ligne.id),
  nom: ligne.nom,
  note: Number(ligne.note),
  message: ligne.message,
  date: ligne.date_creation,
})

app.get('/api/avis', (_req, res) => {
  const lignes = db
    .prepare(`
      SELECT id, nom, note, message, date_creation
      FROM avis
      WHERE approuve = 1
      ORDER BY date_creation DESC, id DESC
      LIMIT 30
    `)
    .all()
  return res.json(lignes.map(avisPublic))
})

app.post('/api/avis', limiteurAvis, surErreurValidation((req, res) => {
  const corps = req.body ?? {}
  const nom = validerTexte(corps.nom, 'nom', 60, true)
  const message = validerTexte(corps.message, 'message', 500, true)
  const note = Number(corps.note)
  if (!Number.isInteger(note) || note < 1 || note > 5) {
    throw new ErreurValidation('La note doit être un nombre entier entre 1 et 5.')
  }
  const resultat = db
    .prepare(`
      INSERT INTO avis (nom, note, message, approuve, date_creation)
      VALUES (?, ?, ?, 1, ?)
    `)
    .run(nom, note, message, new Date().toISOString())
  const avis = db
    .prepare('SELECT id, nom, note, message, date_creation FROM avis WHERE id = ?')
    .get(Number(resultat.lastInsertRowid))
  return res.status(201).json(avisPublic(avis))
}))
app.get('/api/chiffres', (_req, res) => {
  const ligne = db
    .prepare(`
      SELECT
        COUNT(*) AS total,
        COALESCE(SUM(CASE WHEN statut = ? THEN 1 ELSE 0 END), 0) AS en_cours,
        COALESCE(SUM(CASE WHEN statut = ? THEN 1 ELSE 0 END), 0) AS livrees
      FROM commandes
    `)
    .get(STATUT_EN_COURS, STATUT_CLOTURE)

  return res.json({
    totalCommandes: Number(ligne.total ?? 0),
    enCours: Number(ligne.en_cours ?? 0),
    livrees: Number(ligne.livrees ?? 0),
  })
})

app.use('/api', (_req, res) => {
  res.status(404).json({ message: 'Route API introuvable.' })
})

app.use((erreur, _req, res, _next) => {
  if (erreur instanceof SyntaxError && erreur.status === 400 && 'body' in erreur) {
    return res.status(400).json({ message: 'Corps JSON malformé.' })
  }

  console.error('[Alixco Luxe API]', erreur)
  return res.status(500).json({
    message: 'Une erreur interne est survenue. Réessayez dans un instant.',
  })
})

app.listen(PORT, () => {
  console.log(`[Alixco Luxe] API Express disponible sur le port ${PORT}`)
})




