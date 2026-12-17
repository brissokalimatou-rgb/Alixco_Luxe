import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { AlertCircle, Loader2, Lock, ShieldCheck, User } from 'lucide-react'
import BoutonFermer from '../components/BoutonFermer'
import LogoAlixco from '../components/LogoAlixco'
import AdminThemeToggle from '../components/admin/AdminThemeToggle'
import { api, enregistrerSession, lireSession } from '../lib/api'

function destinationAutorisee(recherche) {
  const demandee = recherche.get('redirect')
  if (
    demandee &&
    demandee.startsWith('/admin') &&
    !demandee.startsWith('//') &&
    /^\/admin(?:\/|$)/.test(demandee)
  ) {
    return demandee
  }
  return '/admin'
}

export default function Connexion() {
  const navigate = useNavigate()
  const [recherche] = useSearchParams()

  const [username, setUsername] = useState('')
  const [motDePasse, setMotDePasse] = useState('')
  const [erreur, setErreur] = useState('')
  const [chargement, setChargement] = useState(false)

  useEffect(() => {
    if (lireSession()?.token) {
      navigate('/admin', { replace: true })
    }
  }, [navigate])

  const soumettreAdmin = async (evenement) => {
    evenement.preventDefault()
    setErreur('')
    setChargement(true)

    try {
      const session = await api.connexion(username.trim(), motDePasse)
      enregistrerSession(session)
      navigate(destinationAutorisee(recherche), { replace: true })
    } catch (erreurConnexion) {
      setErreur(
        erreurConnexion.message ||
          "Identifiants invalides. Vérifiez votre nom d'utilisateur et votre mot de passe.",
      )
    } finally {
      setChargement(false)
    }
  }

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-cream px-4 py-8 transition-colors duration-300 dark:bg-[#111A15] sm:px-6 sm:py-12">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-20 h-64 w-64 rounded-full border border-gold/20"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-gold/10"
      />

      <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
        <AdminThemeToggle />
        <BoutonFermer
          label="Fermer"
          onFermer={() => navigate('/')}
        />
      </div>

      <div className="relative mx-auto grid w-full max-w-5xl overflow-hidden rounded-2xl border border-forest/10 bg-white shadow-2xl shadow-forest/10 lg:grid-cols-[0.9fr_1.1fr]">
        <aside className="relative hidden flex-col justify-between overflow-hidden bg-forest p-10 text-cream lg:flex">
          <span
            aria-hidden="true"
            className="absolute -top-16 -right-12 h-48 w-48 rounded-full border border-gold/20"
          />
          <span
            aria-hidden="true"
            className="absolute -bottom-20 -left-14 h-56 w-56 rounded-full bg-gold/10"
          />

          <div className="relative">
            <div className="flex items-center gap-4">
              <LogoAlixco size="lg" tone="cream" />
              <div>
                <p className="font-title text-3xl leading-none font-bold">
                  Alixco <span className="text-gold italic">Luxe</span>
                </p>
                <p className="mt-2 font-body text-[10px] font-semibold tracking-[0.24em] text-cream/55 uppercase">
                  Art &amp; Personnalisation
                </p>
              </div>
            </div>

            <h2 className="mt-12 font-title text-3xl leading-tight font-bold">
              L'atelier à portée
              <br />
              de main.
            </h2>
            <p className="mt-4 max-w-sm font-body text-sm leading-relaxed text-cream/70">
              Un espace de travail pour suivre les créations et les commandes de
              la maison.
            </p>
          </div>

          <p className="relative mt-10 border-t border-white/10 pt-5 font-body text-[11px] tracking-wide text-cream/40">
            Gravure laser &bull; Personnalisation &bull; Livraison partout au Bénin
          </p>
        </aside>

        <div className="px-5 py-8 sm:px-8 sm:py-10 lg:px-10">
          <div className="flex flex-col items-center text-center lg:hidden">
            <LogoAlixco size="md" tone="cream" onLight />
            <p className="mt-3 font-title text-2xl font-bold text-forest">
              Alixco <span className="text-gold italic">Luxe</span>
            </p>
            <p className="mt-1 font-body text-[10px] font-semibold tracking-[0.22em] text-forest/45 uppercase">
              Art &amp; Personnalisation
            </p>
          </div>

          <div className="mt-6 lg:mt-0">
            <p className="font-body text-[11px] font-bold tracking-[0.18em] text-gold uppercase">
              Espace sécurisé
            </p>
            <h1 className="mt-2 font-title text-3xl font-bold text-forest sm:text-4xl">
              Connexion
            </h1>
            <p className="mt-2 font-body text-sm leading-relaxed text-forest/55">
              Connectez-vous pour continuer.
            </p>
          </div>

          {erreur && (
            <p
              role="alert"
              className="mt-5 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 font-body text-sm text-red-700"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              {erreur}
            </p>
          )}

          <form onSubmit={soumettreAdmin} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-username"
                className="mb-1.5 block font-body text-sm font-semibold text-forest"
              >
                Nom d'utilisateur
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-forest/40" />
                <input
                  id="admin-username"
                  type="text"
                  required
                  autoComplete="username"
                  autoFocus
                  value={username}
                  onChange={(evenement) => {
                    setUsername(evenement.target.value)
                    setErreur('')
                  }}
                  placeholder="admin"
                  className="w-full rounded-lg border border-forest/15 bg-white py-3 pr-4 pl-11 font-body text-forest placeholder:text-forest/35 focus:border-gold focus:ring-2 focus:ring-gold/25 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="mb-1.5 block font-body text-sm font-semibold text-forest"
              >
                Mot de passe
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-forest/40" />
                <input
                  id="admin-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={motDePasse}
                  onChange={(evenement) => {
                    setMotDePasse(evenement.target.value)
                    setErreur('')
                  }}
                  placeholder="••••••••••••"
                  className="w-full rounded-lg border border-forest/15 bg-white py-3 pr-4 pl-11 font-body text-forest placeholder:text-forest/35 focus:border-gold focus:ring-2 focus:ring-gold/25 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={chargement}
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-forest px-6 py-3.5 font-body text-base font-semibold text-cream transition hover:bg-forest/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {chargement ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <Lock className="h-5 w-5" />
              )}
              {chargement ? 'Connexion…' : 'Se connecter'}
            </button>

            <p className="flex items-start justify-center gap-2 text-center font-body text-xs leading-relaxed text-forest/45">
              <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" />
              Votre accès reste protégé.
            </p>
          </form>

          <p className="mt-6 text-center">
            <Link
              to="/"
              className="font-body text-sm text-forest/50 underline underline-offset-4 transition-colors hover:text-gold"
            >
              Retour à la maison Alixco
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

