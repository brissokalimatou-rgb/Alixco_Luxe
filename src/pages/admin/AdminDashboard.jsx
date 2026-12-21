import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  Award,
  CheckCircle2,
  Clock3,
  Crown,
  ExternalLink,
  FileText,
  KeyRound,
  Image as ImageIcon,
  LayoutDashboard,
  Loader2,
  LogOut,
  MapPin,
  MessageCircle,
  Package,
  Pencil,
  Phone,
  Plus,
  Printer,
  RotateCcw,
  Search,
  Shield,
  ShoppingBag,
  Sparkles,
  Upload,
  Users,
  Wallet,
  X,
} from 'lucide-react'
import { api, effacerSession, enregistrerSession, lireSession } from '../../lib/api'
import AdminThemeToggle from '../../components/admin/AdminThemeToggle'
import {
  buildWhatsappUrl,
  formatDateHeure,
  formatPrice,
  STATUT_CLOTURE,
  STATUT_EN_COURS,
  statutLabel,
  TELEPHONE_CONTACT,
} from '../../lib/format'
import BoutonFermer from '../../components/BoutonFermer'
import LogoAlixco from '../../components/LogoAlixco'
import { useCatalogue } from '../../data/CatalogueContext'

const NAVIGATION = [
  { id: 'apercu', label: "Vue d'ensemble", icon: LayoutDashboard },
  { id: 'commandes', label: 'Commandes', icon: ShoppingBag },
  { id: 'catalogue', label: 'Articles', icon: Package },
  { id: 'securite', label: 'Sécurité', icon: Shield },
]

const FILTRES = [
  { cle: 'toutes', label: 'Toutes' },
  { cle: STATUT_EN_COURS, label: 'En cours' },
  { cle: STATUT_CLOTURE, label: 'Clôturées' },
]

const CATEGORIES_PRODUIT = [
  ['gourdes', 'Gourdes'],
  ['colliers', 'Colliers'],
  ['montres', 'Montres'],
  ['bracelets', 'Bracelets (gourmettes, acier/corde)'],
  ['bracelets-acier', 'Bracelets acier'],
  ['bracelets-corde', 'Bracelets corde'],
  ['agendas', 'Agendas'],
  ['stylos', 'Stylos'],
  ['bic', 'Bic'],
  ['portefeuilles', 'Portefeuilles'],
]

const EMPLACEMENTS_PAR_CATEGORIE = {
  gourdes: ['Centré horizontal (face avant)', 'Vertical (le long du corps)', 'Sur le bouchon / couvercle', 'Face arrière — centré'],
  colliers: ['Face avant — centré', 'Face arrière / Verso — centré', 'Sur le fermoir'],
  montres: ['Dos du boîtier — centré', 'Sur le bracelet', 'Cadran — centré'],
  gourmettes: ['Face avant — centré', 'Face arrière / Verso — centré', 'Intérieur de la plaque', 'Sur le fermoir'],
  bracelets: ['Face avant — centré', 'Face arrière / Verso — centré', 'Intérieur du bracelet'],
  'bracelets-acier': ['Face avant — centré', 'Intérieur du bracelet', 'Face extérieure — centré'],
  'bracelets-corde': ['Face avant — centré', 'Sur le fermoir', 'Face extérieure — centré'],
  agendas: ['Couverture — centré', 'Première page — centré', 'Dos de l’agenda'],
  stylos: ['Corps — centré', 'Sur le clip'],
  bic: ['Corps — centré', 'Sur le clip'],
  portefeuilles: ['Face avant — centré', 'Intérieur — centré', 'Face arrière — centré'],
}

const INTERVALLE_RAFRAICHISSEMENT = 15_000

const normaliser = (valeur) =>
  String(valeur ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()

const pluriel = (nombre, mot) => `${nombre} ${mot}${nombre > 1 ? 's' : ''}`

const dateDuJour = new Intl.DateTimeFormat('fr-FR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
}).format(new Date())

function BadgeStatut({ statut, taille = 'normale' }) {
  const cloture = statut === STATUT_CLOTURE

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-body font-semibold ${
        taille === 'petite' ? 'px-2.5 py-1 text-[10px]' : 'px-3 py-1.5 text-xs'
      } ${
        cloture
          ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
          : 'border-amber-200 bg-amber-50 text-amber-700'
      }`}
    >
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 rounded-full ${
          cloture ? 'bg-emerald-500' : 'bg-amber-500'
        }`}
      />
      {statutLabel(statut)}
    </span>
  )
}

function KpiCard({ index, icon: Icon, label, valeur, detail }) {
  return (
    <div
      style={{ animationDelay: `${index * 70}ms` }}
      className="animate-apparition rounded-xl border border-forest/10 bg-white p-5 shadow-sm shadow-forest/5 transition duration-200 hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-3">
        <p className="font-body text-[11px] font-bold tracking-[0.14em] text-forest/45 uppercase">
          {label}
        </p>
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold/10 text-gold">
          <Icon className="h-5 w-5" />
        </span>
      </div>
      <p className="mt-5 font-body text-3xl font-extrabold tracking-tight text-forest tabular-nums">
        {valeur}
      </p>
      <p className="mt-1.5 font-body text-sm text-forest/45">{detail}</p>
    </div>
  )
}

function MeilleurClientCard({ client, index }) {
  return (
    <div
      style={{ animationDelay: `${index * 70}ms` }}
      className="animate-apparition relative overflow-hidden rounded-xl bg-forest p-5 text-cream shadow-lg shadow-forest/20"
    >
      <span
        aria-hidden="true"
        className="absolute -top-10 -right-8 h-32 w-32 rounded-full border border-gold/20"
      />
      <span
        aria-hidden="true"
        className="absolute -right-4 -bottom-12 h-28 w-28 rounded-full bg-gold/10"
      />

      <div className="relative flex items-start justify-between gap-3">
        <p className="font-body text-[11px] font-bold tracking-[0.14em] text-cream/50 uppercase">
          Meilleur client du mois
        </p>
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold/15 text-gold">
          <Crown className="h-5 w-5" />
        </span>
      </div>

      {client ? (
        <div className="relative mt-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gold px-3 py-1 font-body text-[10px] font-extrabold tracking-[0.12em] text-forest uppercase">
              <Award className="h-3 w-3" />
              Client du mois
            </span>
            <BadgeStatut
              statut={client.aCommandeEnCours ? STATUT_EN_COURS : STATUT_CLOTURE}
              taille="petite"
            />
          </div>
          <p className="mt-2.5 truncate font-title text-2xl font-bold">
            {client.nom}
          </p>
          <p className="mt-1 flex items-center gap-1.5 font-body text-sm text-cream/65">
            <Phone className="h-3.5 w-3.5 text-gold" />
            {client.telephone}
          </p>
          <p className="mt-1 flex items-center gap-1.5 font-body text-sm text-cream/65">
            <MapPin className="h-3.5 w-3.5 text-gold" />
            {client.ville || 'Ville non renseignée'}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 font-body text-xs font-semibold text-cream/80">
            <span className="text-gold">
              {pluriel(client.nombreCommandes, 'commande')}
            </span>
            <span aria-hidden="true" className="text-cream/25">
              •
            </span>
            <span className="tabular-nums">{formatPrice(client.totalDepense)}</span>
          </div>
        </div>
      ) : (
        <p className="relative mt-5 font-body text-sm text-cream/60 italic">
          Aucune commande enregistrée ce mois-ci.
        </p>
      )}
    </div>
  )
}

function TopClientsCard({ clients }) {
  const maxCommandes = clients[0]?.nombreCommandes || 1

  return (
    <div className="rounded-xl border border-forest/10 bg-white shadow-sm shadow-forest/5">
      <div className="flex items-center gap-3 border-b border-forest/5 px-6 py-5">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gold/10 text-gold">
          <Users className="h-5 w-5" />
        </span>
        <div>
          <h2 className="font-title text-xl font-bold text-forest">
            Top 5 des clients fidèles
          </h2>
          <p className="font-body text-xs text-forest/45">
            Classement par nombre de commandes puis par montant dépensé
          </p>
        </div>
      </div>

      {clients.length === 0 ? (
        <p className="px-6 py-10 text-center font-body text-sm text-forest/40 italic">
          Les clients apparaîtront ici dès la première commande.
        </p>
      ) : (
        <ol className="divide-y divide-forest/5">
          {clients.map((client, position) => (
            <li
              key={client.telephone}
              className="flex items-center gap-4 px-5 py-4 transition hover:bg-cream/70"
            >
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-body text-sm font-extrabold ${
                  position === 0
                    ? 'bg-gold text-forest shadow-sm'
                    : 'bg-forest/5 text-forest/55'
                }`}
              >
                {position + 1}
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5">
                  <div className="flex min-w-0 items-center gap-2">
                    <p className="truncate font-body text-sm font-bold text-forest">
                      {client.nom}
                    </p>
                    <BadgeStatut
                      statut={client.aCommandeEnCours ? STATUT_EN_COURS : STATUT_CLOTURE}
                      taille="petite"
                    />
                  </div>
                  <p className="font-body text-xs font-semibold text-forest/60 tabular-nums">
                    {formatPrice(client.totalDepense)}
                  </p>
                </div>
                <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 font-body text-xs text-forest/45">
                  <span className="inline-flex items-center gap-1">
                    <Phone className="h-3 w-3" />
                    {client.telephone}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    {client.ville || '—'}
                  </span>
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-forest/5">
                    <div
                      className={`h-full rounded-full ${
                        position === 0 ? 'bg-gold' : 'bg-forest/30'
                      }`}
                      style={{
                        width: `${Math.max(
                          8,
                          Math.round(
                            (client.nombreCommandes / maxCommandes) * 100,
                          ),
                        )}%`,
                      }}
                    />
                  </div>
                  <span className="shrink-0 font-body text-[10px] font-bold tracking-wide text-forest/45 uppercase">
                    {pluriel(client.nombreCommandes, 'commande')}
                  </span>
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}

function TopArticlesCard({ articles }) {
  const maxCommandes = articles[0]?.nombreCommandes || 1

  return (
    <div className="rounded-xl border border-forest/10 bg-white shadow-sm shadow-forest/5">
      <div className="flex items-center gap-3 border-b border-forest/5 px-6 py-5">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gold/10 text-gold">
          <Sparkles className="h-5 w-5" />
        </span>
        <div>
          <h2 className="font-title text-xl font-bold text-forest">
            Articles les plus personnalisés
          </h2>
          <p className="font-body text-xs text-forest/45">
            Les créations les plus demandées à l'atelier
          </p>
        </div>
      </div>

      {articles.length === 0 ? (
        <p className="px-6 py-10 text-center font-body text-sm text-forest/40 italic">
          Aucun article commandé pour le moment.
        </p>
      ) : (
        <ul className="space-y-4 px-6 py-5">
          {articles.map((article, position) => (
            <li key={article.nom}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-2.5">
                  <span className="mt-0.5 font-body text-[11px] font-extrabold text-gold tabular-nums">
                    0{position + 1}
                  </span>
                  <p className="truncate font-body text-sm font-semibold text-forest">
                    {article.nom}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-cream px-2.5 py-1 font-body text-[10px] font-bold text-forest/55">
                  {pluriel(article.nombreCommandes, 'commande')}
                </span>
              </div>
              <div className="mt-2 ml-7 h-1.5 overflow-hidden rounded-full bg-forest/5">
                <div
                  className="h-full rounded-full bg-gold/70"
                  style={{
                    width: `${Math.max(
                      8,
                      Math.round(
                        (article.nombreCommandes / maxCommandes) * 100,
                      ),
                    )}%`,
                  }}
                />
              </div>
              <p className="mt-1.5 ml-7 font-body text-[11px] text-forest/40 tabular-nums">
                {formatPrice(article.totalDepense)} générés
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function VueEnsemble({ stats, onVoirCommandes }) {
  return (
    <div className="space-y-6">
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          index={0}
          icon={Wallet}
          label="Chiffre d'affaires total"
          valeur={formatPrice(stats.chiffreAffaires)}
          detail={`${pluriel(stats.totalCommandes, 'commande')} enregistrée${
            stats.totalCommandes > 1 ? 's' : ''
          }`}
        />
        <KpiCard
          index={1}
          icon={Clock3}
          label="Commandes en cours"
          valeur={stats.enCours}
          detail="À préparer à l'atelier"
        />
        <KpiCard
          index={2}
          icon={CheckCircle2}
          label="Commandes clôturées"
          valeur={stats.cloturees}
          detail="Commandes terminées et livrées"
        />
        <MeilleurClientCard client={stats.meilleurClient} index={3} />
      </section>

      <section className="grid grid-cols-1 items-start gap-6 xl:grid-cols-5">
        <div className="xl:col-span-3">
          <TopClientsCard clients={stats.topClients} />
        </div>
        <div className="xl:col-span-2">
          <TopArticlesCard articles={stats.topArticles} />
        </div>
      </section>

      <section className="rounded-xl border border-gold/25 bg-gold/5 px-6 py-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gold/15 text-gold">
              <Award className="h-5 w-5" />
            </span>
            <div>
              <p className="font-body text-[11px] font-bold tracking-[0.14em] text-gold uppercase">
                Fidélité récompensée
              </p>
              <p className="mt-0.5 font-body text-sm text-forest/70">
                {stats.meilleurClient
                  ? `${stats.meilleurClient.nom} est le client du mois avec ${pluriel(
                      stats.meilleurClient.nombreCommandes,
                      'commande',
                    )} pour ${formatPrice(stats.meilleurClient.totalDepense)}.`
                  : 'Le client du mois sera désigné dès la première commande.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onVoirCommandes}
            className="inline-flex items-center gap-2 rounded-full bg-forest px-5 py-2.5 font-body text-sm font-semibold text-cream transition hover:bg-forest/90"
          >
            Gérer les commandes
            <ExternalLink className="h-4 w-4" />
          </button>
        </div>
      </section>
    </div>
  )
}

function LigneCommande({ commande, miseAJour, onModifierStatut, onDemanderCloture, onRouvrir, onRecu, onFicheGravure }) {
  const cloture = commande.statut === STATUT_CLOTURE
  const messageWhatsapp = [
    `Bonjour ${commande.client_nom},`,
    '',
    `Nous vous contactons au sujet de votre commande ${commande.reference} chez Alixco Luxe.`,
    `Statut actuel : ${statutLabel(commande.statut)}.`,
    `Article : ${commande.article_nom}.`,
    `Texte gravé : ${commande.texte_gravure || 'Aucun'}.`,
    '',
    "L'équipe Alixco Luxe",
  ].join('\n')

  return (
    <tr className="align-top transition hover:bg-cream/60">
      <td className="px-5 py-4">
        <p className="font-body text-sm font-extrabold tracking-wide text-forest tabular-nums">{commande.reference}</p>
        <p className="mt-1 font-body text-[11px] text-forest/40 tabular-nums">{formatDateHeure(commande.date_creation)}</p>
      </td>
      <td className="px-5 py-4">
        <p className="font-body text-sm font-bold text-forest">{commande.client_nom}</p>
        <p className="mt-1 flex items-center gap-1 font-body text-xs text-forest/50"><Phone className="h-3 w-3 text-gold" />{commande.client_telephone}</p>
        <p className="mt-0.5 flex items-center gap-1 font-body text-xs text-forest/50"><MapPin className="h-3 w-3 text-gold" />{commande.client_ville || 'Ville non renseignée'}</p>
      </td>
      <td className="max-w-[280px] px-5 py-4">
        <p className="font-body text-sm font-semibold text-forest">{commande.article_nom}</p>
        <p className="mt-0.5 font-body text-[11px] text-forest/40">{commande.materiau || 'Matériau non précisé'}</p>
        <p className="mt-2 font-body text-[11px] text-forest/45">Texte gravé :</p>
        <p className="mt-0.5 font-title text-sm italic text-forest/75">{commande.texte_gravure ? `"${commande.texte_gravure}"` : 'Aucun'}</p>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-body text-[11px] text-forest/45">
          <span>Police : {commande.police || '-'}</span>
          <span>Couleur : {commande.couleur_gravure || '-'}</span>
          <span>Emplacement / disposition : {commande.emplacement_gravure || '-'}</span>
        </div>
      </td>
      <td className="px-5 py-4">
        <p className="font-body text-sm font-extrabold text-forest tabular-nums">{formatPrice(commande.prix_total)}</p>
        <BadgeStatut statut={commande.statut} taille="petite" />
      </td>
      <td className="px-5 py-4">
        <div className="flex flex-nowrap items-center gap-1.5 whitespace-nowrap">
          <button
            type="button"
            onClick={() => onModifierStatut(commande)}
            disabled={miseAJour}
            title={`Modifier le statut de la commande ${commande.reference}`}
            aria-label={`Modifier le statut de la commande ${commande.reference}`}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-gold/40 bg-gold/10 text-forest transition hover:bg-gold/20 disabled:cursor-not-allowed disabled:opacity-50 dark:text-[#F4F1EA]"
          >
            <Pencil className="h-4 w-4" strokeWidth={2.2} />
          </button>
          {cloture ? (
            <button type="button" onClick={() => onRouvrir(commande)} disabled={miseAJour} title="Remettre la commande en cours" aria-label="Remettre la commande en cours" className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-amber-200 bg-amber-50 text-amber-700 transition hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-50">
              {miseAJour ? <Loader2 className="h-4 w-4 animate-spin" /> : <RotateCcw className="h-4 w-4" />}
            </button>
          ) : (
            <button type="button" onClick={() => onDemanderCloture(commande)} disabled={miseAJour} title="Clôturer la commande" aria-label="Clôturer la commande" className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-50">
              {miseAJour ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
            </button>
          )}
          <a href={buildWhatsappUrl(commande.client_telephone, messageWhatsapp)} target="_blank" rel="noopener noreferrer" title="Contacter le client sur WhatsApp" aria-label="Contacter le client sur WhatsApp" className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-forest/15 bg-white text-forest transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-600">
            <MessageCircle className="h-4 w-4" />
          </a>
          <button type="button" onClick={() => onFicheGravure(commande)} title="Fiche gravure PDF" aria-label="Télécharger la fiche gravure PDF" className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-[#233329]/20 bg-white px-3 font-body text-xs font-bold text-[#233329] transition hover:bg-[#FAF8F5]">
            <FileText className="h-4 w-4" /><span>Fiche</span>
          </button>
          <button type="button" onClick={() => onRecu(commande)} title="Reçu PDF" aria-label="Voir le reçu PDF" className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#C59B27] px-3 font-body text-xs font-bold text-[#233329] transition hover:bg-[#b48b22]">
            <Printer className="h-4 w-4" /><span>Reçu</span>
          </button>
        </div>
      </td>
    </tr>
  )
}

function GestionCommandes({
  commandes,
  filtre,
  setFiltre,
  recherche,
  setRecherche,
  onModifierStatut,
  onDemanderCloture,
  onRouvrir,
  onRecu,
  onFicheGravure,
  miseAJourId,
}) {
  const compteurs = useMemo(
    () => ({
      toutes: commandes.length,
      [STATUT_EN_COURS]: commandes.filter((c) => c.statut === STATUT_EN_COURS)
        .length,
      [STATUT_CLOTURE]: commandes.filter((c) => c.statut === STATUT_CLOTURE)
        .length,
    }),
    [commandes],
  )

  const commandesFiltrees = useMemo(() => {
    const terme = normaliser(recherche)

    return commandes.filter((commande) => {
      const correspondFiltre = filtre === 'toutes' || commande.statut === filtre
      const correspondRecherche =
        !terme ||
        normaliser(commande.client_nom).includes(terme) ||
        normaliser(commande.reference).includes(terme)

      return correspondFiltre && correspondRecherche
    })
  }, [commandes, filtre, recherche])

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-body text-[11px] font-bold tracking-[0.16em] text-gold uppercase">
            Gestion
          </p>
          <h2 className="mt-1 font-title text-3xl font-bold text-forest">
            Toutes les commandes
          </h2>
          <p className="mt-1 font-body text-sm text-forest/45">
            Suivez, clôturez et contactez vos clients en un clic.
          </p>
        </div>

        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-forest/35" />
          <input
            type="search"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
            placeholder="Rechercher par nom ou référence"
            className="w-full rounded-xl border border-forest/15 bg-white py-3 pr-4 pl-11 font-body text-sm text-forest placeholder:text-forest/35 focus:border-gold focus:ring-2 focus:ring-gold/20 focus:outline-none"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {FILTRES.map((f) => (
          <button
            key={f.cle}
            type="button"
            onClick={() => setFiltre(f.cle)}
            aria-pressed={filtre === f.cle}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 font-body text-xs font-bold transition ${
              filtre === f.cle
                ? 'border-forest bg-forest text-cream'
                : 'border-forest/15 bg-white text-forest/60 hover:border-gold hover:text-gold'
            }`}
          >
            {f.label}
            <span
              className={`rounded-full px-1.5 py-0.5 text-[10px] tabular-nums ${
                filtre === f.cle
                  ? 'bg-gold text-forest'
                  : 'bg-forest/5 text-forest/45'
              }`}
            >
              {compteurs[f.cle]}
            </span>
          </button>
        ))}

        <span className="ml-auto font-body text-xs text-forest/40">
          {pluriel(commandesFiltrees.length, 'résultat')}
        </span>
      </div>

      <div className="overflow-hidden rounded-xl border border-forest/10 bg-white shadow-sm shadow-forest/5">
        {commandesFiltrees.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <ShoppingBag className="mx-auto h-10 w-10 text-forest/15" />
            <p className="mt-4 font-body text-sm text-forest/45">
              Aucune commande ne correspond à votre recherche.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1060px] text-left">
              <thead className="border-b border-forest/10 bg-cream/80">
                <tr className="font-body text-[10px] font-bold tracking-[0.14em] text-forest/45 uppercase">
                  <th className="px-5 py-3.5">Commande</th>
                  <th className="px-5 py-3.5">Client</th>
                  <th className="px-5 py-3.5">Article & gravure</th>
                  <th className="px-5 py-3.5">Montant / Statut</th>
                  <th className="px-5 py-3.5">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-forest/5">
                {commandesFiltrees.map((commande) => (
                  <LigneCommande
                    key={commande.id}
                    commande={commande}
                    miseAJour={miseAJourId === commande.id}
                    onModifierStatut={onModifierStatut}
                    onDemanderCloture={onDemanderCloture}
                    onRouvrir={onRouvrir}
                    onRecu={onRecu}
                    onFicheGravure={onFicheGravure}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

const normaliserEspacesPDF = (valeur) =>
  String(valeur ?? '').replace(/[\u00a0\u202f\u2009]/g, ' ')

const formatPrixPDF = (prix) => normaliserEspacesPDF(formatPrice(prix))

function dessinerEntetePDF(doc, commande, titre) {
  const largeur = doc.internal.pageSize.getWidth()

  doc.setFillColor(35, 51, 41)
  doc.rect(0, 0, largeur, 45, 'F')
  doc.setFillColor(250, 248, 245)
  doc.setDrawColor(197, 155, 39)
  doc.setLineWidth(0.7)
  doc.circle(22, 19, 8.5, 'FD')
  doc.setTextColor(35, 51, 41)
  doc.setFont('times', 'bold')
  doc.setFontSize(9)
  doc.text('AL', 19.5, 21)
  doc.setTextColor(250, 248, 245)
  doc.setFontSize(23)
  doc.text('Alixco Luxe', 35, 20)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9)
  doc.setTextColor(197, 155, 39)
  doc.text(titre.toUpperCase(), 35, 28)

  doc.setFillColor(197, 155, 39)
  doc.roundedRect(124, 9, 72, 12, 2, 2, 'F')
  doc.setTextColor(35, 51, 41)
  doc.setFontSize(8)
  doc.text(`RÉF. ${commande.reference || 'ALX-XXX'}`, 160, 16.5, { align: 'center', maxWidth: 68 })
  doc.setFillColor(250, 248, 245)
  doc.roundedRect(124, 24, 72, 11, 2, 2, 'F')
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)
  doc.text(normaliserEspacesPDF(formatDateHeure(commande.date_creation)), 160, 31, { align: 'center', maxWidth: 68 })
}

function dessinerCartePDF(doc, { x, y, largeur, hauteur, titre, lignes }) {
  doc.setFillColor(250, 248, 245)
  doc.setDrawColor(197, 155, 39)
  doc.setLineWidth(0.25)
  doc.roundedRect(x, y, largeur, hauteur, 2.5, 2.5, 'FD')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(8)
  doc.setTextColor(197, 155, 39)
  doc.text(titre.toUpperCase(), x + 6, y + 8)

  let positionY = y + 15
  for (const ligne of lignes) {
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    doc.setTextColor(35, 51, 41)
    const lignesTexte = doc.splitTextToSize(normaliserEspacesPDF(ligne), largeur - 12)
    doc.text(lignesTexte, x + 6, positionY)
    positionY += Math.max(4.5, lignesTexte.length * 4.5) + 1
  }
}

function dessinerChampPDF(doc, label, valeur, x, y, largeur, largeurLabel = 40) {
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(8)
  doc.setTextColor(197, 155, 39)
  doc.text(label, x, y)

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.setTextColor(35, 51, 41)
  const lignesTexte = doc.splitTextToSize(
    normaliserEspacesPDF(valeur || '—'),
    largeur - largeurLabel,
  )
  doc.text(lignesTexte, x + largeurLabel, y)

  return y + Math.max(5, lignesTexte.length * 4.5) + 2.5
}

function dessinerBandeauContactPDF(doc, y) {
  const largeur = doc.internal.pageSize.getWidth()
  doc.setFillColor(197, 155, 39)
  doc.roundedRect(14, y, largeur - 28, 12, 2, 2, 'F')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(8)
  doc.setTextColor(35, 51, 41)
  doc.text(
    `Cotonou, Akpakpa, Bénin - ${TELEPHONE_CONTACT} - alixcoluxe@gmail.com`,
    largeur / 2,
    y + 7.5,
    { align: 'center', maxWidth: largeur - 34 },
  )
}

async function genererPDFRecu(commande) {
  const { jsPDF } = await import('jspdf')
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  const largeur = doc.internal.pageSize.getWidth()

  dessinerEntetePDF(doc, commande, 'Reçu client')
  dessinerCartePDF(doc, {
    x: 14, y: 54, largeur: largeur - 28, hauteur: 43, titre: 'Coordonnées client',
    lignes: [
      commande.client_nom || 'Client',
      `Téléphone : ${commande.client_telephone || '—'}`,
      `Ville : ${commande.client_ville || 'Non renseignée'}`,
    ],
  })

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9)
  doc.setTextColor(35, 51, 41)
  doc.text('DÉTAILS DE LA COMMANDE', 14, 108)
  doc.setFillColor(250, 248, 245)
  doc.setDrawColor(197, 155, 39)
  doc.setLineWidth(0.25)
  doc.roundedRect(14, 113, largeur - 28, 112, 2.5, 2.5, 'FD')

  let positionY = 123
  positionY = dessinerChampPDF(doc, 'Article', commande.article_nom, 20, positionY, largeur - 40, 39)
  positionY = dessinerChampPDF(doc, 'Catégorie / matériau', commande.materiau || 'Non précisé', 20, positionY, largeur - 40, 39)
  positionY = dessinerChampPDF(doc, 'Emplacement', commande.emplacement_gravure, 20, positionY, largeur - 40, 39)
  positionY = dessinerChampPDF(doc, 'Texte gravé', commande.texte_gravure || 'Aucun', 20, positionY, largeur - 40, 39)
  positionY = dessinerChampPDF(doc, 'Police', commande.police, 20, positionY, largeur - 40, 39)
  positionY = dessinerChampPDF(doc, 'Couleur', commande.couleur_gravure, 20, positionY, largeur - 40, 39)
  dessinerChampPDF(doc, 'Consignes', commande.remarques_gravure || 'Aucune', 20, positionY, largeur - 40, 39)

  doc.setFillColor(250, 248, 245)
  doc.setDrawColor(197, 155, 39)
  doc.roundedRect(14, 231, largeur - 28, 20, 2.5, 2.5, 'FD')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9)
  doc.setTextColor(35, 51, 41)
  doc.text('MONTANT TOTAL', 20, 243)
  doc.setFontSize(13)
  doc.text(formatPrixPDF(commande.prix_total), largeur - 20, 243, { align: 'right' })

  doc.setFillColor(35, 51, 41)
  doc.setDrawColor(197, 155, 39)
  doc.roundedRect(14, 258, largeur - 28, 20, 2.5, 2.5, 'FD')
  doc.setFont('times', 'italic')
  doc.setFontSize(11)
  doc.setTextColor(250, 248, 245)
  doc.text(
    'Merci pour votre confiance. Alixco Luxe vous accompagne avec soin.',
    largeur / 2,
    270,
    { align: 'center', maxWidth: largeur - 36 },
  )
  dessinerBandeauContactPDF(doc, 282)

  doc.save(`Recu_Alixco_Luxe_${commande.reference}.pdf`)
}

async function genererPDFFicheGravure(commande) {
  const { jsPDF } = await import('jspdf')
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  const largeur = doc.internal.pageSize.getWidth()

  dessinerEntetePDF(doc, commande, 'Fiche gravure / atelier')
  dessinerCartePDF(doc, {
    x: 14, y: 55, largeur: 88, hauteur: 43, titre: 'Client',
    lignes: [
      commande.client_nom || 'Client',
      commande.client_telephone || '—',
      commande.client_ville || 'Ville non renseignée',
    ],
  })
  dessinerCartePDF(doc, {
    x: 108, y: 55, largeur: 88, hauteur: 43, titre: 'Article',
    lignes: [
      commande.article_nom || 'Article',
      `Matériau : ${commande.materiau || '—'}`,
    ],
  })

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9)
  doc.setTextColor(35, 51, 41)
  doc.text('INSTRUCTIONS POUR L’ATELIER', 14, 110)
  doc.setFillColor(250, 248, 245)
  doc.setDrawColor(197, 155, 39)
  doc.setLineWidth(0.25)
  doc.roundedRect(14, 115, largeur - 28, 105, 2.5, 2.5, 'FD')

  let positionY = 126
  positionY = dessinerChampPDF(doc, 'Emplacement', commande.emplacement_gravure, 20, positionY, largeur - 40)
  positionY = dessinerChampPDF(doc, 'Texte gravé', commande.texte_gravure || 'Aucun', 20, positionY, largeur - 40)
  positionY = dessinerChampPDF(doc, 'Police', commande.police, 20, positionY, largeur - 40)
  positionY = dessinerChampPDF(doc, 'Couleur / Teinte', commande.couleur_gravure, 20, positionY, largeur - 40)
  dessinerChampPDF(doc, 'Remarques', commande.remarques_gravure || 'Aucune', 20, positionY, largeur - 40)

  doc.setFillColor(250, 248, 245)
  doc.setDrawColor(197, 155, 39)
  doc.roundedRect(14, 228, largeur - 28, 20, 2.5, 2.5, 'FD')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9)
  doc.setTextColor(35, 51, 41)
  doc.text('MONTANT', 20, 240)
  doc.setFontSize(12)
  doc.text(formatPrixPDF(commande.prix_total), largeur - 20, 240, { align: 'right' })

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)
  doc.setTextColor(35, 51, 41)
  doc.text('Document atelier — vérifier la gravure avec le client avant production.', largeur / 2, 265, { align: 'center' })
  dessinerBandeauContactPDF(doc, 278)

  doc.save(`Fiche_Gravure_${commande.reference}.pdf`)
}

function GestionCatalogue({ categories, onAjouter }) {
  const [form, setForm] = useState({
    nom: '',
    categorieId: 'gourdes',
    prix: '',
    image: '',
    materiau: '',
    description: '',
  })
  const [emplacements, setEmplacements] = useState(EMPLACEMENTS_PAR_CATEGORIE.gourdes)
  const [message, setMessage] = useState('')
  const [erreur, setErreur] = useState('')
  const [enregistrement, setEnregistrement] = useState(false)
  const [glisser, setGlisser] = useState(false)
  const [nomFichier, setNomFichier] = useState('')

  const articles = categories.flatMap((categorie) =>
    categorie.articles.map((article) => ({
      ...article,
      categorieNom: categorie.nom,
    })),
  )
  const changerCategorie = (categorieId) => {
    setForm((precedent) => ({ ...precedent, categorieId }))
    setEmplacements(EMPLACEMENTS_PAR_CATEGORIE[categorieId] || [])
  }

  const traiterFichierImage = (fichier) => {
    if (!fichier) return
    if (!/^image\/(png|jpe?g|webp|gif)$/i.test(fichier.type)) {
      setErreur('Choisissez une image valide (PNG, JPEG, WEBP ou GIF).')
      return
    }
    if (fichier.size > 90 * 1024) {
      setErreur("Image trop lourde : 90 Ko maximum pour l'ajout en ligne.")
      return
    }
    const lecteur = new FileReader()
    lecteur.onload = () => {
      setForm((precedent) => ({ ...precedent, image: String(lecteur.result || '') }))
      setNomFichier(fichier.name)
      setErreur('')
    }
    lecteur.onerror = () => setErreur("Impossible de lire l'image sélectionnée.")
    lecteur.readAsDataURL(fichier)
  }

  const gererVisuel = (event) => {
    const fichier = event.target.files?.[0]
    traiterFichierImage(fichier)
    event.target.value = ''
  }

  const gererDepot = (event) => {
    event.preventDefault()
    event.stopPropagation()
    setGlisser(false)
    const fichier = event.dataTransfer?.files?.[0]
    traiterFichierImage(fichier)
  }

  const gererSurvolDepot = (event) => {
    event.preventDefault()
    event.stopPropagation()
    setGlisser(true)
  }

  const gererSortieDepot = (event) => {
    event.preventDefault()
    event.stopPropagation()
    setGlisser(false)
  }

  const retirerImageImportee = () => {
    setForm((precedent) => ({ ...precedent, image: '' }))
    setNomFichier('')
  }

  const soumettre = async (event) => {
    event.preventDefault()
    setErreur('')
    setMessage('')

    const prix = Number(form.prix)
    if (!form.nom.trim()) {
      setErreur('Le nom du produit est obligatoire.')
      return
    }
    if (!Number.isFinite(prix) || prix <= 0) {
      setErreur('Indiquez un prix en FCFA supérieur à zéro.')
      return
    }

    setEnregistrement(true)
    try {
      await onAjouter({
        nom: form.nom.trim(),
        categorieId: form.categorieId,
        prix,
        image: form.image.trim(),
        materiau: form.materiau.trim(),
        description: form.description.trim(),
        emplacements,
      })
      setForm({
        nom: '',
        categorieId: 'gourdes',
        prix: '',
        image: '',
        materiau: '',
        description: '',
      })
      setEmplacements(EMPLACEMENTS_PAR_CATEGORIE.gourdes)
      setNomFichier('')
      setMessage('Article ajouté aux articles et disponible côté client.')
    } catch (erreurAjout) {
      setErreur(erreurAjout.message || "L'ajout de l'article a échoué. Réessayez.")
    } finally {
      setEnregistrement(false)
    }
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={soumettre}
        className="rounded-2xl border border-forest/10 bg-white p-5 shadow-sm md:p-6"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="font-body text-[10px] font-bold tracking-[0.18em] text-gold uppercase">
              Nouveau produit
            </p>
            <h2 className="mt-1 font-title text-xl font-bold text-forest">
              Ajouter un article personnalisable
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-gold/10 px-3 py-1.5 font-body text-[11px] font-semibold text-forest">
            <ImageIcon className="h-3.5 w-3.5" /> Visuel + description
          </span>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <label htmlFor="produit-nom" className="mb-1 block font-body text-xs font-semibold text-forest/70 dark:text-[#B4BEB7]">Nom du produit</label>
            <input
              id="produit-nom"
              value={form.nom}
              onChange={(event) => setForm((precedent) => ({ ...precedent, nom: event.target.value }))}
              placeholder="Ex. : Gourde Isotherme Édition Spéciale"
              className="w-full rounded-lg border border-forest/15 bg-white px-3 py-2 font-body text-sm text-forest outline-none focus:border-gold focus:ring-2 focus:ring-gold/20 dark:border-gold/20 dark:bg-[#1E2E25] dark:text-[#F4F1EA]"
            />
          </div>

          <div>
            <label htmlFor="produit-categorie" className="mb-1 block font-body text-xs font-semibold text-forest/70 dark:text-[#B4BEB7]">Catégorie</label>
            <select
              id="produit-categorie"
              value={form.categorieId}
              onChange={(event) => changerCategorie(event.target.value)}
              className="w-full rounded-lg border border-forest/15 bg-white px-3 py-2 font-body text-sm text-forest outline-none focus:border-gold focus:ring-2 focus:ring-gold/20 dark:border-gold/20 dark:bg-[#1E2E25] dark:text-[#F4F1EA]"
            >
              {CATEGORIES_PRODUIT.map(([id, label]) => (
                <option key={id} value={id}>{label}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="produit-prix" className="mb-1 block font-body text-xs font-semibold text-forest/70 dark:text-[#B4BEB7]">Prix (FCFA)</label>
            <input
              id="produit-prix"
              type="number"
              min="1"
              value={form.prix}
              onChange={(event) => setForm((precedent) => ({ ...precedent, prix: event.target.value }))}
              placeholder="6000"
              className="w-full rounded-lg border border-forest/15 bg-white px-3 py-2 font-body text-sm text-forest outline-none focus:border-gold focus:ring-2 focus:ring-gold/20 dark:border-gold/20 dark:bg-[#1E2E25] dark:text-[#F4F1EA]"
            />
          </div>

          <div>
            <label htmlFor="produit-materiau" className="mb-1 block font-body text-xs font-semibold text-forest/70 dark:text-[#B4BEB7]">Matière / finition</label>
            <input
              id="produit-materiau"
              value={form.materiau}
              onChange={(event) => setForm((precedent) => ({ ...precedent, materiau: event.target.value }))}
              placeholder="Ex. : acier inoxydable, cuir..."
              className="w-full rounded-lg border border-forest/15 bg-white px-3 py-2 font-body text-sm text-forest outline-none focus:border-gold focus:ring-2 focus:ring-gold/20 dark:border-gold/20 dark:bg-[#1E2E25] dark:text-[#F4F1EA]"
            />
          </div>

          <div className="md:col-span-2">
            <div
              onDragEnter={gererSurvolDepot}
              onDragOver={gererSurvolDepot}
              onDragLeave={gererSortieDepot}
              onDrop={gererDepot}
              className={`mt-3 rounded-xl border-2 border-dashed p-4 transition ${
                glisser
                  ? 'border-[#C59B27] bg-[#C59B27]/10'
                  : 'border-forest/15 bg-[#FAF8F5] hover:border-gold/60 dark:border-gold/20 dark:bg-[#1E2E25]'
              }`}
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="flex h-24 w-full shrink-0 items-center justify-center overflow-hidden rounded-lg border border-forest/10 bg-white dark:border-gold/15 dark:bg-[#18241D] sm:w-28">
                  {form.image ? (
                    <img src={form.image} alt="Aperçu du produit" className="h-full w-full object-cover" />
                  ) : (
                    <ImageIcon className="h-8 w-8 text-forest/25 dark:text-[#B4BEB7]" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="font-body text-sm font-semibold text-forest dark:text-[#F4F1EA]">
                    Glissez-déposez une image ici
                  </p>
                  <p className="mt-1 font-body text-xs leading-relaxed text-forest/55 dark:text-[#B4BEB7]">
                    ou cliquez pour parcourir votre appareil. Formats acceptés : PNG, JPEG, WEBP, GIF (90 Ko max).
                  </p>
                  {nomFichier && (
                    <p className="mt-2 truncate font-body text-xs font-medium text-[#C59B27]">
                      Fichier sélectionné : {nomFichier}
                    </p>
                  )}

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-forest px-3 py-2 font-body text-xs font-semibold text-cream transition hover:bg-forest/90 dark:bg-[#C59B27] dark:text-[#1A1F1C] dark:hover:bg-[#d4aa3a]">
                      <Upload className="h-4 w-4" />
                      Parcourir une image
                      <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={gererVisuel} className="hidden" />
                    </label>
                    {form.image && (
                      <button
                        type="button"
                        onClick={retirerImageImportee}
                        className="inline-flex items-center gap-2 rounded-lg border border-forest/15 px-3 py-2 font-body text-xs font-semibold text-forest/70 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 dark:border-gold/20 dark:text-[#B4BEB7] dark:hover:border-red-500/30 dark:hover:bg-red-500/10 dark:hover:text-red-300"
                      >
                        <X className="h-4 w-4" />
                        Retirer l'image
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="produit-description" className="mb-1 block font-body text-xs font-semibold text-forest/70 dark:text-[#B4BEB7]">Description affichée aux clients</label>
            <textarea
              id="produit-description"
              rows={3}
              value={form.description}
              onChange={(event) => setForm((precedent) => ({ ...precedent, description: event.target.value }))}
              placeholder="Décrivez l’article, son usage et les possibilités de personnalisation."
              className="w-full rounded-lg border border-forest/15 bg-white px-3 py-2 font-body text-sm text-forest outline-none focus:border-gold focus:ring-2 focus:ring-gold/20 dark:border-gold/20 dark:bg-[#1E2E25] dark:text-[#F4F1EA]"
            />
          </div>

        </div>

        {erreur && <p role="alert" className="mt-4 font-body text-sm text-red-600">{erreur}</p>}
        {message && <p className="mt-4 font-body text-sm text-emerald-700">{message}</p>}

        <div className="mt-6 flex justify-end">
          <button
            type="submit"
            disabled={enregistrement}
            className="inline-flex items-center gap-2 rounded-full bg-forest px-5 py-2.5 font-body text-sm font-semibold text-cream transition hover:bg-forest/90 disabled:opacity-60"
          >
            {enregistrement ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            Ajouter l'article
          </button>
        </div>
      </form>

      <div className="rounded-2xl border border-forest/10 bg-white p-5 shadow-sm md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-title text-lg font-bold text-forest">Articles</h2>
          <span className="font-body text-xs text-forest/45">{pluriel(articles.length, 'article')}</span>
        </div>
        <div className="mt-4 max-h-72 overflow-y-auto">
          <ul className="divide-y divide-forest/10">
            {articles.map((article) => (
              <li key={article.id} className="flex items-center justify-between gap-4 py-3">
                <div className="min-w-0">
                  <p className="truncate font-body text-sm font-semibold text-forest">{article.nom}</p>
                  <p className="mt-0.5 font-body text-[11px] text-forest/45">
                    {article.categorieNom} · {formatPrice(article.prix ?? article.prixBase)}
                  </p>
                </div>
                {article.ajouteParAdmin && (
                  <span className="shrink-0 rounded-full bg-gold/10 px-2.5 py-1 font-body text-[10px] font-bold text-forest">Nouveau</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}

function ModificationStatutModal({ commande, miseAJour, onFermer, onEnregistrer }) {
  const [statut, setStatut] = useState(commande.statut || STATUT_EN_COURS)

  useEffect(() => {
    const overflowInitial = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const surTouche = (event) => {
      if (event.key === 'Escape' && !miseAJour) onFermer()
    }
    window.addEventListener('keydown', surTouche)
    return () => {
      document.body.style.overflow = overflowInitial
      window.removeEventListener('keydown', surTouche)
    }
  }, [miseAJour, onFermer])

  const options = [
    { value: STATUT_EN_COURS, label: 'En cours', description: 'La commande est en préparation à l\'atelier.' },
    { value: STATUT_CLOTURE, label: 'Clôturée', description: 'La commande est terminée et remise au client.' },
  ]

  return createPortal(
    <div className="receipt-print-root">
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-forest/60 p-4 backdrop-blur-sm"
        role="dialog"
        aria-modal="true"
        aria-label={`Modifier le statut de la commande ${commande.reference}`}
        onClick={() => { if (!miseAJour) onFermer() }}
      >
        <form
          onSubmit={(event) => { event.preventDefault(); onEnregistrer(statut) }}
          onClick={(event) => event.stopPropagation()}
          className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-[#18241D]"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-body text-[11px] font-bold tracking-[0.14em] text-gold uppercase">Statut de commande</p>
              <h2 className="mt-1 font-title text-2xl font-bold text-forest dark:text-[#F4F1EA]">Commande {commande.reference}</h2>
              <p className="mt-1 font-body text-sm text-forest/60 dark:text-[#B4BEB7]">{commande.client_nom} · {commande.article_nom}</p>
            </div>
            <BoutonFermer onFermer={onFermer} label="Fermer" className="shrink-0" />
          </div>

          <div className="mt-5 rounded-xl border border-forest/10 bg-cream/70 px-4 py-3 dark:border-gold/20 dark:bg-white/5">
            <p className="font-body text-[10px] font-bold tracking-[0.14em] text-forest/45 uppercase dark:text-[#B4BEB7]">Statut actuel</p>
            <div className="mt-2"><BadgeStatut statut={commande.statut} /></div>
          </div>

          <div className="mt-5 space-y-3">
            <p className="font-body text-xs font-semibold text-forest/70 dark:text-[#B4BEB7]">Choisir le nouveau statut</p>
            {options.map((option) => {
              const actif = statut === option.value
              return (
                <label
                  key={option.value}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border px-4 py-3 transition ${actif ? 'border-[#C59B27] bg-[#C59B27]/[0.07] ring-1 ring-[#C59B27]/30 dark:bg-[#C59B27]/10' : 'border-forest/10 bg-white hover:border-gold/40 dark:border-gold/20 dark:bg-[#1E2E25]'}`}
                >
                  <input
                    type="radio"
                    name="statut-commande"
                    value={option.value}
                    checked={actif}
                    onChange={() => setStatut(option.value)}
                    className="mt-1 h-4 w-4 accent-[#C59B27]"
                  />
                  <span className="min-w-0">
                    <span className="flex items-center gap-2 font-body text-sm font-semibold text-forest dark:text-[#F4F1EA]">
                      {option.label}
                      {actif && <span className="rounded-full bg-gold/15 px-2 py-0.5 text-[10px] font-bold text-gold">Sélectionné</span>}
                    </span>
                    <span className="mt-0.5 block font-body text-xs text-forest/55 dark:text-[#B4BEB7]">{option.description}</span>
                  </span>
                </label>
              )
            })}
          </div>

          <p className="mt-4 font-body text-[11px] leading-relaxed text-forest/50 dark:text-[#B4BEB7]">
            Les informations du client et de la commande restent inchangées. Seul le statut sera mis à jour.
          </p>

          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button type="button" onClick={onFermer} disabled={miseAJour} className="inline-flex items-center justify-center rounded-full border border-forest/15 px-5 py-2.5 font-body text-sm font-semibold text-forest transition hover:bg-cream disabled:opacity-50 dark:border-gold/20 dark:text-[#F4F1EA] dark:hover:bg-white/5">
              Annuler
            </button>
            <button type="submit" disabled={miseAJour || statut === commande.statut} className="inline-flex items-center justify-center gap-2 rounded-full bg-forest px-5 py-2.5 font-body text-sm font-semibold text-cream transition hover:bg-forest/90 disabled:opacity-60">
              {miseAJour ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
              Enregistrer le statut
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  )
}
function ConfirmationClotureModal({ commande, miseAJour, onFermer, onConfirmer }) {
  useEffect(() => {
    const overflowInitial = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const surTouche = (event) => {
      if (event.key === 'Escape' && !miseAJour) onFermer()
    }
    window.addEventListener('keydown', surTouche)
    return () => {
      document.body.style.overflow = overflowInitial
      window.removeEventListener('keydown', surTouche)
    }
  }, [miseAJour, onFermer])

  return createPortal(
    <div className="receipt-print-root">
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-forest/60 p-4 backdrop-blur-sm"
        role="dialog"
        aria-modal="true"
        aria-label={`Confirmer la clôture de la commande ${commande.reference}`}
        onClick={() => { if (!miseAJour) onFermer() }}
      >
        <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-[#18241D]" onClick={(event) => event.stopPropagation()}>
          <div className="flex items-start justify-between gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <BoutonFermer onFermer={onFermer} label="Fermer la confirmation" className="shrink-0" />
          </div>
          <h2 className="mt-4 font-title text-2xl font-bold text-forest dark:text-[#F4F1EA]">Clôturer cette commande ?</h2>
          <p className="mt-2 font-body text-sm leading-relaxed text-forest/70 dark:text-[#B4BEB7]">
            Vous êtes sur le point de marquer la commande <span className="font-semibold text-forest dark:text-[#F4F1EA]">{commande.reference}</span> de <span className="font-semibold text-forest dark:text-[#F4F1EA]">{commande.client_nom}</span> comme clôturée. Cette action mettra à jour son statut.
          </p>
          <div className="mt-5 rounded-xl border border-forest/10 bg-cream/70 px-4 py-3 dark:border-gold/20 dark:bg-white/5">
            <p className="font-body text-xs text-forest/50 dark:text-[#B4BEB7]">Commande</p>
            <p className="mt-0.5 font-body text-sm font-semibold text-forest dark:text-[#F4F1EA]">{commande.reference} — {commande.client_nom}</p>
            <p className="mt-1 font-body text-xs text-forest/55 dark:text-[#B4BEB7]">{commande.article_nom}</p>
          </div>
          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button type="button" onClick={onFermer} disabled={miseAJour} className="inline-flex items-center justify-center rounded-full border border-forest/15 px-5 py-2.5 font-body text-sm font-semibold text-forest transition hover:bg-cream disabled:opacity-50 dark:border-gold/20 dark:text-[#F4F1EA] dark:hover:bg-white/5">
              Annuler
            </button>
            <button type="button" onClick={onConfirmer} disabled={miseAJour} className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 font-body text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60">
              {miseAJour ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
              Confirmer la clôture
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}

function RecuModal({ commande, onFermer }) {
  useEffect(() => {
    const overflowInitial = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const surTouche = (event) => {
      if (event.key === 'Escape') onFermer()
    }
    window.addEventListener('keydown', surTouche)
    return () => {
      document.body.style.overflow = overflowInitial
      window.removeEventListener('keydown', surTouche)
    }
  }, [onFermer])

  return createPortal(
    <div className="receipt-print-root">
      <div
        className="receipt-overlay fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-forest/70 p-4 backdrop-blur-sm md:p-8"
        role="dialog"
        aria-modal="true"
        aria-label={`Reçu de la commande ${commande.reference}`}
        onClick={onFermer}
      >
        <div className="my-auto w-full max-w-2xl" onClick={(event) => event.stopPropagation()}>
          <div className="no-print mb-3 flex items-center justify-end">
            <BoutonFermer
              onFermer={onFermer}
              label="Fermer le reçu"
              className="border-white/20 bg-cream/95"
            />
          </div>
          <div className="receipt-print overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="relative overflow-hidden bg-forest px-5 py-6 text-cream sm:px-7">
              <span aria-hidden="true" className="absolute -top-12 right-16 h-32 w-32 rounded-full border border-gold/20" />
              <div className="relative flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <LogoAlixco size="sm" tone="cream" />
                  <div>
                    <p className="font-title text-2xl font-bold">Alixco <span className="text-gold italic">Luxe</span></p>
                    <p className="font-body text-[9px] font-semibold tracking-[0.24em] text-cream/55 uppercase">Art & Personnalisation</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="inline-block rounded-full bg-gold px-3 py-1 font-body text-[9px] font-extrabold tracking-[0.12em] text-forest uppercase">Reçu client</span>
                  <p className="mt-2 inline-flex rounded-full border border-gold/25 bg-white/10 px-3 py-1 font-body text-xs font-bold tabular-nums">{commande.reference}</p>
                  <p className="mt-1 inline-flex rounded-full bg-white/10 px-3 py-1 font-body text-[10px] tabular-nums text-cream/70">{formatDateHeure(commande.date_creation)}</p>
                </div>
              </div>
            </div>
            <div className="px-5 py-6 sm:px-7">
              <div className="grid gap-5">
                <div>
                  <p className="font-body text-[9px] font-bold tracking-[0.18em] text-gold uppercase">Client</p>
                  <p className="mt-1 font-title text-xl font-bold text-forest">{commande.client_nom}</p>
                  <p className="mt-1.5 flex items-center gap-1.5 font-body text-xs text-forest/55"><Phone className="h-3 w-3 text-gold" />{commande.client_telephone}</p>
                  <p className="mt-1 flex items-center gap-1.5 font-body text-xs text-forest/55"><MapPin className="h-3 w-3 text-gold" />{commande.client_ville || 'Ville non renseignée'}</p>
                </div>
              </div>
              <div className="mt-6 overflow-hidden rounded-xl border border-forest/10">
                <table className="w-full text-left">
                  <thead className="bg-cream"><tr className="font-body text-[9px] font-bold tracking-[0.16em] text-forest/45 uppercase"><th className="px-4 py-3">Désignation</th><th className="px-4 py-3">Détail de la gravure</th></tr></thead>
                  <tbody className="divide-y divide-forest/5"><tr>
                    <td className="px-4 py-4"><p className="font-body text-sm font-bold text-forest">{commande.article_nom}</p><p className="mt-0.5 font-body text-xs text-forest/45">{commande.materiau || 'Matériau non précisé'}</p></td>
                    <td className="px-4 py-4"><p className="font-body text-xs text-forest/45">Texte gravé :</p><p className="mt-0.5 font-title text-lg italic text-forest">{commande.texte_gravure ? `"${commande.texte_gravure}"` : 'Aucun'}</p><p className="mt-1 font-body text-xs text-forest/45">Emplacement / disposition : {commande.emplacement_gravure || '-'}</p><p className="mt-0.5 font-body text-xs text-forest/45">Police : {commande.police || '-'} | Couleur : {commande.couleur_gravure || '-'}</p><p className="mt-0.5 font-body text-xs text-forest/45">Consignes / remarques : {commande.remarques_gravure || 'Aucune'}</p></td>
                  </tr></tbody>
                </table>
              </div>
              <div className="mt-5 flex justify-end"><div className="w-full max-w-xs rounded-xl bg-cream px-5 py-4"><div className="flex items-center justify-between gap-4"><span className="font-body text-xs font-semibold tracking-wide text-forest/55 uppercase">Total</span><span className="font-body text-xl font-extrabold text-forest tabular-nums">{formatPrice(commande.prix_total)}</span></div><p className="mt-1 text-right font-body text-[9px] tracking-wide text-forest/35 uppercase">Montant en FCFA</p></div></div>
              <div className="mt-7 overflow-hidden rounded-xl border border-gold/25">
                <p className="bg-forest px-4 py-4 text-center font-title text-sm font-semibold italic text-cream">Merci pour votre confiance. Alixco Luxe vous accompagne avec soin.</p>
                <p className="bg-gold/15 px-3 py-3 text-center font-body text-[9px] font-semibold text-forest">Cotonou, Akpakpa, Bénin - {TELEPHONE_CONTACT} - alixcoluxe@gmail.com</p>
              </div>
            </div>
          </div>
          <div className="no-print mt-4 flex flex-wrap items-center justify-end gap-3">
            <button type="button" onClick={onFermer} className="inline-flex items-center gap-2 rounded-full border border-white/30 px-5 py-2.5 font-body text-sm font-semibold text-cream transition hover:bg-white/10"><X className="h-4 w-4" />Fermer</button>
            <button type="button" onClick={() => genererPDFRecu(commande)} className="inline-flex items-center gap-2 rounded-full bg-gold px-5 py-2.5 font-body text-sm font-extrabold text-forest transition hover:bg-gold/90"><Printer className="h-4 w-4" />Télécharger le reçu PDF</button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}

const REGLES_MOT_DE_PASSE = [
  'Au moins 10 caractères',
  'Une majuscule et une minuscule',
  'Un chiffre',
  'Un caractère spécial',
]

function ChangePasswordSection({ motDePasseTemporaire, onMotDePasseModifie, onSessionExpiree }) {
  const [form, setForm] = useState({ motDePasseActuel: '', nouveauMotDePasse: '', confirmation: '' })
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    setMsg('')
    setErr('')
    if (form.nouveauMotDePasse !== form.confirmation) {
      setErr('La confirmation ne correspond pas.')
      return
    }
    setLoading(true)
    try {
      const reponse = await api.changerMotDePasse(
        form.motDePasseActuel,
        form.nouveauMotDePasse,
        form.confirmation,
      )
      setMsg(reponse?.message || 'Mot de passe modifié avec succès.')
      setForm({ motDePasseActuel: '', nouveauMotDePasse: '', confirmation: '' })
      onMotDePasseModifie(reponse?.admin)
    } catch (erreurApi) {
      if (onSessionExpiree(erreurApi)) return
      setErr(erreurApi.message || 'Erreur lors du changement de mot de passe.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl rounded-2xl border border-[#233329]/10 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-body text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C59B27]">Sécurité du compte</p>
          <h2 className="mt-2 font-title text-2xl font-bold text-[#233329]">Changer le mot de passe</h2>
        </div>
        <span className={`rounded-full px-3 py-1 font-body text-[11px] font-semibold ${motDePasseTemporaire ? 'bg-[#C59B27]/15 text-[#8a6a17]' : 'bg-emerald-50 text-emerald-700'}`}>
          {motDePasseTemporaire ? 'Mot de passe temporaire' : 'Mot de passe personnalisé'}
        </span>
      </div>
      <p className="mt-2 font-body text-sm text-[#233329]/70">
        Remplacez le mot de passe provisoire et gardez l'accès à l'administration protégé.
      </p>

      {motDePasseTemporaire && (
        <div className="mt-4 rounded-lg border border-[#C59B27]/30 bg-[#C59B27]/5 px-4 py-3 font-body text-sm text-[#233329]/80">
          Pour votre première prise en main, choisissez un mot de passe qui vous est propre.
        </div>
      )}

      {msg && <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{msg}</div>}
      {err && <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{err}</div>}

      <form onSubmit={submit} className="mt-6 space-y-4">
        <div>
          <label htmlFor="mdp-actuel" className="mb-1 block font-body text-sm font-semibold text-[#233329]">Mot de passe actuel</label>
          <input id="mdp-actuel" type="password" autoComplete="current-password" value={form.motDePasseActuel} onChange={(e) => setForm((p) => ({ ...p, motDePasseActuel: e.target.value }))} className="w-full rounded-lg border border-[#233329]/15 px-4 py-3 text-sm outline-none focus:border-[#C59B27]" required />
        </div>
        <div>
          <label htmlFor="mdp-nouveau" className="mb-1 block font-body text-sm font-semibold text-[#233329]">Nouveau mot de passe</label>
          <input id="mdp-nouveau" type="password" autoComplete="new-password" value={form.nouveauMotDePasse} onChange={(e) => setForm((p) => ({ ...p, nouveauMotDePasse: e.target.value }))} className="w-full rounded-lg border border-[#233329]/15 px-4 py-3 text-sm outline-none focus:border-[#C59B27]" required minLength={10} />
        </div>
        <div>
          <label htmlFor="mdp-confirmation" className="mb-1 block font-body text-sm font-semibold text-[#233329]">Confirmer le nouveau mot de passe</label>
          <input id="mdp-confirmation" type="password" autoComplete="new-password" value={form.confirmation} onChange={(e) => setForm((p) => ({ ...p, confirmation: e.target.value }))} className="w-full rounded-lg border border-[#233329]/15 px-4 py-3 text-sm outline-none focus:border-[#C59B27]" required minLength={10} />
        </div>
        <ul className="rounded-lg bg-[#FAF8F5] px-4 py-3 font-body text-xs text-[#233329]/60">
          {REGLES_MOT_DE_PASSE.map((regle) => (
            <li key={regle} className="flex items-center gap-2">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#C59B27]" />
              {regle}
            </li>
          ))}
        </ul>
        <button type="submit" disabled={loading} className="inline-flex items-center gap-2 rounded-lg bg-[#233329] px-5 py-3 font-body text-sm font-semibold text-[#F5F1E8] transition hover:bg-[#2f4539] disabled:opacity-60">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
          Mettre à jour le mot de passe
        </button>
      </form>
    </div>
  )
}

function BarreLaterale({ section, setSection, onDeconnexion }) {
  const session = lireSession()

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 flex-col bg-forest text-cream dark:bg-[#141916] lg:flex">
      <div className="flex h-20 items-center gap-3 border-b border-white/10 px-6">
        <LogoAlixco size="sm" tone="cream" />
        <div className="min-w-0 flex-1">
          <p className="font-title text-xl font-bold leading-none">
            Alixco <span className="text-gold italic">Luxe</span>
          </p>
          <p className="mt-1.5 font-body text-[9px] font-semibold tracking-[0.22em] text-cream/45 uppercase">
            Administration
          </p>
        </div>
        <AdminThemeToggle className="border-white/10 bg-white/5 text-cream hover:bg-white/10 hover:text-gold dark:border-white/10 dark:bg-white/5" />
      </div>

      <nav className="flex-1 space-y-2 px-4 py-6">
        {NAVIGATION.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setSection(id)}
            className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 font-body text-sm font-semibold transition ${
              section === id
                ? 'bg-gold text-forest shadow-md shadow-black/10'
                : 'text-cream/55 hover:bg-white/5 hover:text-cream'
            }`}
          >
            <Icon className="h-4.5 w-4.5" />
            {label}
          </button>
        ))}
      </nav>

      <div className="space-y-4 border-t border-white/10 p-4">
        <div className="rounded-xl bg-white/5 px-4 py-3">
          <p className="font-body text-[9px] font-bold tracking-[0.18em] text-cream/40 uppercase">
            Connecté en tant que
          </p>
          <p className="mt-1 truncate font-body text-xs font-semibold text-cream/80">
            {session?.admin?.username || 'Administrateur'}
          </p>
        </div>

        <Link
          to="/"
          className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 font-body text-sm text-cream/55 transition hover:bg-white/5 hover:text-cream"
        >
          <ExternalLink className="h-4 w-4" />
          Voir le site
        </Link>

        <button
          type="button"
          onClick={onDeconnexion}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 font-body text-sm text-cream/55 transition hover:bg-white/5 hover:text-cream"
        >
          <LogOut className="h-4 w-4" />
          Déconnexion
        </button>
      </div>
    </aside>
  )
}

function NavigationMobile({ section, setSection }) {
  return (
    <div className="bg-forest px-4 pb-4 lg:hidden">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {NAVIGATION.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setSection(id)}
            aria-pressed={section === id}
            className={`flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-2 py-2.5 font-body text-[10px] font-bold transition ${
              section === id
                ? 'bg-gold text-forest'
                : 'bg-white/5 text-cream/60'
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span className="w-full truncate text-center">{label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

export default function AdminDashboard() {
  const navigate = useNavigate()
  const { categories, ajouterProduit } = useCatalogue()

  const [section, setSection] = useState('apercu')
  const [commandes, setCommandes] = useState([])
  const [stats, setStats] = useState(null)
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState('')
  const [filtre, setFiltre] = useState('toutes')
  const [recherche, setRecherche] = useState('')
  const [recu, setRecu] = useState(null)
  const [commandeACloturer, setCommandeACloturer] = useState(null)
  const [commandeStatut, setCommandeStatut] = useState(null)
  const [miseAJourId, setMiseAJourId] = useState(null)
  const [motDePasseTemporaire, setMotDePasseTemporaire] = useState(
    Boolean(lireSession()?.admin?.motDePasseTemporaire),
  )
  const rafraichissementEnCours = useRef(false)

  const redirigerSiSessionExpiree = useCallback(
    (erreurApi) => {
      if (erreurApi?.status === 401) {
        effacerSession()
        navigate('/admin/login', { replace: true })
        return true
      }
      return false
    },
    [navigate],
  )

  const mettreAJourMotDePasse = useCallback((admin) => {
    const session = lireSession()
    if (session?.token && admin) {
      enregistrerSession({ token: session.token, admin })
    }
    setMotDePasseTemporaire(Boolean(admin?.motDePasseTemporaire))
  }, [])

  const chargerDonnees = useCallback(
    async ({ silencieux = false } = {}) => {
      if (rafraichissementEnCours.current) return
      rafraichissementEnCours.current = true

      try {
        const [listeCommandes, statistiques] = await Promise.all([
          api.commandes(),
          api.statistiques(),
        ])
        setCommandes(listeCommandes)
        setStats(statistiques)
        setErreur('')
      } catch (erreurChargement) {
        if (redirigerSiSessionExpiree(erreurChargement)) return
        if (!silencieux) {
          setErreur(
            erreurChargement.message ||
              'Impossible de charger les données du tableau de bord.',
          )
        }
      } finally {
        rafraichissementEnCours.current = false
        if (!silencieux) setChargement(false)
      }
    },
    [redirigerSiSessionExpiree],
  )

  useEffect(() => {
    const lancementInitial = window.setTimeout(() => {
      void chargerDonnees()
    }, 0)

    const intervalle = setInterval(
      () => { void chargerDonnees({ silencieux: true }) },
      INTERVALLE_RAFRAICHISSEMENT,
    )
    const rafraichirAuRetour = () => {
      if (document.visibilityState === 'visible') {
        void chargerDonnees({ silencieux: true })
      }
    }

    window.addEventListener('focus', rafraichirAuRetour)
    document.addEventListener('visibilitychange', rafraichirAuRetour)

    return () => {
      window.clearTimeout(lancementInitial)
      clearInterval(intervalle)
      window.removeEventListener('focus', rafraichirAuRetour)
      document.removeEventListener('visibilitychange', rafraichirAuRetour)
    }
  }, [chargerDonnees])

  const appliquerStatut = async (commande, nouveauStatut) => {
    setMiseAJourId(commande.id)
    setErreur('')

    try {
      const miseAJour = await api.changerStatut(commande.id, nouveauStatut)
      setCommandes((precedentes) =>
        precedentes.map((c) => (c.id === miseAJour.id ? miseAJour : c)),
      )
      const statistiques = await api.statistiques()
      setStats(statistiques)
      return true
    } catch (erreurMiseAJour) {
      if (redirigerSiSessionExpiree(erreurMiseAJour)) return false
      setErreur(
        erreurMiseAJour.message ||
          'La mise à jour du statut a échoué. Réessayez.',
      )
      return false
    } finally {
      setMiseAJourId(null)
    }
  }

  const ajouterProduitDepuisAdmin = async (donnees) => {
    const produit = await api.creerProduit(donnees)
    ajouterProduit(produit)
    return produit
  }

  const demanderCloture = (commande) => {
    setErreur('')
    setCommandeACloturer(commande)
  }

  const confirmerCloture = async () => {
    if (!commandeACloturer) return
    const ok = await appliquerStatut(commandeACloturer, STATUT_CLOTURE)
    if (ok) setCommandeACloturer(null)
  }

  const rouvrirCommande = async (commande) => {
    await appliquerStatut(commande, STATUT_EN_COURS)
  }

  const demanderModificationStatut = (commande) => {
    setErreur('')
    setCommandeStatut(commande)
  }

  const enregistrerStatut = async (nouveauStatut) => {
    if (!commandeStatut) return
    const ok = await appliquerStatut(commandeStatut, nouveauStatut)
    if (ok) setCommandeStatut(null)
  }

  const deconnexion = async () => {
    try {
      await api.deconnexion()
    } catch {
      // La session locale est supprimée dans tous les cas.
    } finally {
      effacerSession()
      navigate('/admin/login', { replace: true })
    }
  }

  const titreSection =
    section === 'apercu'
      ? 'Tableau de bord'
      : section === 'commandes'
        ? 'Gestion des commandes'
        : section === 'catalogue'
          ? 'Articles'
          : 'Sécurité du compte'

  return (
    <div className="admin-shell min-h-screen overflow-x-hidden bg-cream font-body text-forest">
      <BarreLaterale
        section={section}
        setSection={setSection}
        onDeconnexion={deconnexion}
      />

      <div className="lg:pl-72">
        <header className="sticky top-0 z-30 bg-forest text-cream dark:bg-[#141916] lg:hidden">
          <div className="flex h-16 items-center justify-between gap-3 px-4">
            <div className="flex min-w-0 items-center gap-2.5">
              <LogoAlixco size="xs" tone="cream" />
              <div className="min-w-0">
                <p className="truncate font-title text-lg font-bold leading-none">
                  Alixco <span className="text-gold italic">Luxe</span>
                </p>
                <p className="mt-1 font-body text-[9px] tracking-[0.18em] text-cream/45 uppercase">
                  Administration
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <AdminThemeToggle className="h-9 w-9 rounded-lg border-white/10 bg-white/5 text-cream hover:bg-white/10 hover:text-gold dark:border-white/10 dark:bg-white/5" />
              <button
                type="button"
                onClick={deconnexion}
                aria-label="Se déconnecter"
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/5 text-cream/70 transition hover:bg-white/10 hover:text-cream"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
          <NavigationMobile section={section} setSection={setSection} />
        </header>

        <header className="sticky top-0 z-20 hidden border-b border-forest/10 bg-cream/90 backdrop-blur lg:block">
          <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-5 xl:px-10">
            <div>
              <p className="font-body text-[10px] font-bold tracking-[0.2em] text-gold uppercase">
                {section === 'apercu'
                  ? "Vue d'ensemble"
                  : section === 'securite'
                    ? 'Compte administrateur'
                    : section === 'catalogue'
                      ? 'Articles et personnalisations'
                      : 'Gestion des commandes'}
              </p>
              <h1 className="mt-1 font-title text-2xl font-bold text-forest xl:text-3xl">
                {titreSection}
              </h1>
              <p className="mt-1 font-body text-sm capitalize text-forest/45 tabular-nums">
                {dateDuJour}
              </p>
            </div>
          </div>
        </header>

        <main className="px-4 py-6 md:px-6 md:py-8 xl:px-10">
          {motDePasseTemporaire && (
            <div className="mb-6 flex flex-wrap items-center gap-3 rounded-xl border border-[#C59B27]/30 bg-[#C59B27]/5 px-4 py-3 font-body text-sm text-[#233329]">
              <Shield className="h-5 w-5 shrink-0 text-[#C59B27]" />
              <span className="flex-1">Vous utilisez encore le mot de passe temporaire fourni à la création du compte.</span>
              <button
                type="button"
                onClick={() => setSection('securite')}
                className="rounded-full bg-[#233329] px-4 py-2 text-xs font-semibold text-cream transition hover:bg-[#2f4539]"
              >
                Le remplacer
              </button>
            </div>
          )}

          {erreur && (
            <div
              role="alert"
              className="mb-6 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 font-body text-sm text-red-700"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{erreur}</span>
            </div>
          )}

          {section === 'securite' ? (
            <ChangePasswordSection
              motDePasseTemporaire={motDePasseTemporaire}
              onMotDePasseModifie={mettreAJourMotDePasse}
              onSessionExpiree={redirigerSiSessionExpiree}
            />
          ) : section === 'catalogue' ? (
            <GestionCatalogue
              categories={categories}
              onAjouter={ajouterProduitDepuisAdmin}
            />
          ) : chargement && !stats ? (
            <div className="flex min-h-[55vh] flex-col items-center justify-center gap-3">
              <Loader2 className="h-8 w-8 animate-spin text-gold" />
              <p className="font-body text-sm text-forest/45">
                Chargement du tableau de bord…
              </p>
            </div>
          ) : stats ? (
            section === 'apercu' ? (
              <VueEnsemble
                stats={stats}
                onVoirCommandes={() => setSection('commandes')}
              />
            ) : (
              <GestionCommandes
                commandes={commandes}
                filtre={filtre}
                setFiltre={setFiltre}
                recherche={recherche}
                setRecherche={setRecherche}
                onModifierStatut={demanderModificationStatut}
                onDemanderCloture={demanderCloture}
                onRouvrir={rouvrirCommande}
                onRecu={setRecu}
                onFicheGravure={genererPDFFicheGravure}
                miseAJourId={miseAJourId}
              />
            )
          ) : (
            <div className="rounded-xl border border-forest/10 bg-white px-6 py-14 text-center">
              <Wallet className="mx-auto h-10 w-10 text-forest/15" />
              <p className="mt-4 font-body text-sm text-forest/45">
                Aucune donnée disponible pour le moment.
              </p>
            </div>
          )}

          <footer className="mt-10 flex flex-wrap items-center justify-between gap-2 border-t border-forest/10 pt-5 font-body text-[11px] text-forest/35">
            <span>Alixco Luxe — Tableau de bord administrateur</span>
            <span className="tabular-nums">
              {pluriel(commandes.length, 'commande')} au total
            </span>
          </footer>
        </main>
      </div>

      {commandeStatut && (
        <ModificationStatutModal
          commande={commandeStatut}
          miseAJour={miseAJourId === commandeStatut.id}
          onFermer={() => {
            if (miseAJourId !== commandeStatut.id) setCommandeStatut(null)
          }}
          onEnregistrer={enregistrerStatut}
        />
      )}
      {commandeACloturer && (
        <ConfirmationClotureModal
          commande={commandeACloturer}
          miseAJour={miseAJourId === commandeACloturer.id}
          onFermer={() => { if (miseAJourId !== commandeACloturer.id) setCommandeACloturer(null) }}
          onConfirmer={confirmerCloture}
        />
      )}
      {recu && <RecuModal commande={recu} onFermer={() => setRecu(null)} />}
    </div>
  )
}
