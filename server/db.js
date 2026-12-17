import crypto from 'node:crypto'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import { DatabaseSync } from 'node:sqlite'

try {
  process.loadEnvFile()
} catch {
  // Les variables peuvent aussi provenir de l'environnement du serveur.
}

const __dirname = path.dirname(fileURLToPath(import.meta.url))

export const STATUT_EN_COURS = 'en cours'
export const STATUT_CLOTURE = 'clôturé'
export const STATUTS = [STATUT_EN_COURS, STATUT_CLOTURE]

export const LONGUEUR_MINIMALE_MOT_DE_PASSE = 10
export class ErreurMotDePasse extends Error {}

const REGLES_MOT_DE_PASSE = [
  {
    test: (valeur) => valeur.length >= LONGUEUR_MINIMALE_MOT_DE_PASSE,
    message: `au moins ${LONGUEUR_MINIMALE_MOT_DE_PASSE} caractères`,
  },
  { test: (valeur) => /[A-Z]/.test(valeur), message: 'une majuscule' },
  { test: (valeur) => /[a-z]/.test(valeur), message: 'une minuscule' },
  { test: (valeur) => /\d/.test(valeur), message: 'un chiffre' },
  { test: (valeur) => /[^A-Za-z0-9\s]/.test(valeur), message: 'un caractère spécial' },
]

const formaterListe = (elements) =>
  elements.length > 1
    ? `${elements.slice(0, -1).join(', ')} et ${elements[elements.length - 1]}`
    : elements[0]

export const validerMotDePasseFort = (valeur, nom = 'mot de passe') => {
  if (typeof valeur !== 'string' || valeur.length > 128) {
    throw new ErreurMotDePasse(
      `Le ${nom} doit être une chaîne de 128 caractères maximum.`,
    )
  }

  const manquants = REGLES_MOT_DE_PASSE.filter(
    ({ test }) => !test(valeur),
  ).map(({ message }) => message)

  if (manquants.length) {
    throw new ErreurMotDePasse(
      `Le ${nom} doit contenir ${formaterListe(manquants)}.`,
    )
  }

  return valeur
}

export const hacherMotDePasse = (motDePasse) => {
  const sel = crypto.randomBytes(16)
  const hash = crypto.scryptSync(motDePasse, sel, 64)
  return { sel: sel.toString('hex'), hash: hash.toString('hex') }
}

export const verifierMotDePasse = (motDePasse, selHex, hashHex) => {
  const sel = Buffer.from(selHex, 'hex')
  const hashAttendu = Buffer.from(hashHex, 'hex')
  const hashFourni = crypto.scryptSync(motDePasse, sel, hashAttendu.length)

  return (
    hashAttendu.length === hashFourni.length &&
    crypto.timingSafeEqual(hashAttendu, hashFourni)
  )
}

const cheminBase = process.env.DB_PATH || path.join(__dirname, 'database.sqlite')

export const db = new DatabaseSync(cheminBase)

db.exec('PRAGMA journal_mode = WAL;')
db.exec('PRAGMA foreign_keys = ON;')

db.exec(`
  CREATE TABLE IF NOT EXISTS administrateurs (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    username TEXT NOT NULL UNIQUE,
    sel TEXT NOT NULL,
    hash TEXT NOT NULL,
    mot_de_passe_temporaire INTEGER NOT NULL DEFAULT 1,
    date_modification TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
  );

  CREATE TABLE IF NOT EXISTS alixco_meta (
    cle TEXT PRIMARY KEY,
    valeur TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS commandes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    reference TEXT NOT NULL UNIQUE,
    client_nom TEXT NOT NULL,
    client_telephone TEXT NOT NULL,
    client_ville TEXT NOT NULL DEFAULT '',
    article_nom TEXT NOT NULL,
    materiau TEXT NOT NULL DEFAULT '',
    texte_gravure TEXT NOT NULL DEFAULT '',
    police TEXT NOT NULL DEFAULT '',
    couleur_gravure TEXT NOT NULL DEFAULT '',
    emplacement_gravure TEXT NOT NULL DEFAULT '',
    remarques_gravure TEXT NOT NULL DEFAULT '',
    prix_total INTEGER NOT NULL DEFAULT 0 CHECK (prix_total >= 0),
    statut TEXT NOT NULL DEFAULT 'en cours'
      CHECK (statut IN ('en cours', 'clôturé')),
    date_creation TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
  );

  CREATE INDEX IF NOT EXISTS commandes_date_creation_idx
    ON commandes (date_creation DESC);

  CREATE INDEX IF NOT EXISTS commandes_statut_idx
    ON commandes (statut);

  CREATE INDEX IF NOT EXISTS commandes_client_telephone_idx
    ON commandes (client_telephone);

  CREATE TABLE IF NOT EXISTS produits (
    id TEXT PRIMARY KEY,
    nom TEXT NOT NULL,
    categorie_id TEXT NOT NULL,
    categorie_nom TEXT NOT NULL,
    prix INTEGER NOT NULL CHECK (prix >= 0),
    image TEXT NOT NULL DEFAULT '',
    materiau TEXT NOT NULL DEFAULT '',
    description TEXT NOT NULL DEFAULT '',
    emplacements TEXT NOT NULL DEFAULT '[]',
    date_creation TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
  );

  CREATE INDEX IF NOT EXISTS produits_categorie_idx
    ON produits (categorie_id);

  CREATE TABLE IF NOT EXISTS avis (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nom TEXT NOT NULL,
    note INTEGER NOT NULL CHECK (note >= 1 AND note <= 5),
    message TEXT NOT NULL,
    approuve INTEGER NOT NULL DEFAULT 1,
    date_creation TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
  );

  CREATE INDEX IF NOT EXISTS avis_date_creation_idx
    ON avis (date_creation DESC);
`)

// Migrations légères (si colonnes absentes)
try { db.exec('ALTER TABLE commandes ADD COLUMN emplacement_gravure TEXT NOT NULL DEFAULT "";') } catch {}
try { db.exec('ALTER TABLE commandes ADD COLUMN remarques_gravure TEXT NOT NULL DEFAULT "";') } catch {}

const administrateurInitial = db
  .prepare('SELECT id FROM administrateurs WHERE id = 1')
  .get()

if (!administrateurInitial) {
  const username = String(process.env.ADMIN_USERNAME || 'admin').trim().toLowerCase()
  const motDePasseInitial = validerMotDePasseFort(
    process.env.ADMIN_PASSWORD || 'Alixco@2026!',
    'mot de passe administrateur initial (ADMIN_PASSWORD)',
  )

  if (!username) {
    throw new Error('ADMIN_USERNAME ne peut pas être vide.')
  }

  const { sel, hash } = hacherMotDePasse(motDePasseInitial)
  db.prepare(`
    INSERT INTO administrateurs (id, username, sel, hash, mot_de_passe_temporaire)
    VALUES (1, ?, ?, ?, 1)
  `).run(username, sel, hash)
}

const nettoyageInitial = db
  .prepare("SELECT valeur FROM alixco_meta WHERE cle = 'nettoyage_initial_commandes'")
  .get()

if (!nettoyageInitial) {
  db.exec('BEGIN')
  try {
    db.exec('DELETE FROM commandes')

    const sequence = db
      .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'sqlite_sequence'")
      .get()

    if (sequence) {
      db.exec("DELETE FROM sqlite_sequence WHERE name = 'commandes'")
    }

    db.prepare(
      'INSERT INTO alixco_meta (cle, valeur) VALUES (?, ?)',
    ).run('nettoyage_initial_commandes', new Date().toISOString())
    db.exec('COMMIT')
  } catch (erreur) {
    db.exec('ROLLBACK')
    throw erreur
  }
}

