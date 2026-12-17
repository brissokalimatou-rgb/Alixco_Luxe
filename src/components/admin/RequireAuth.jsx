import { useEffect, useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import {
  api,
  effacerSession,
  enregistrerSession,
  lireSession,
} from '../../lib/api'

export default function RequireAuth({ children }) {
  const [etat, setEtat] = useState(() =>
    lireSession()?.token ? 'chargement' : 'invalide',
  )
  const location = useLocation()

  useEffect(() => {
    if (etat !== 'chargement') return undefined

    let actif = true

    api
      .session()
      .then((donnees) => {
        if (!actif) return
        const session = lireSession()
        if (session?.token && donnees?.admin) {
          enregistrerSession({ token: session.token, admin: donnees.admin })
        }
        setEtat('valide')
      })
      .catch(() => {
        if (!actif) return
        effacerSession()
        setEtat('invalide')
      })

    return () => {
      actif = false
    }
  }, [etat])

  if (etat === 'chargement') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream transition-colors duration-300">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-gold border-t-transparent" />
          <p className="mt-4 font-body text-sm text-forest">
            Vérification de la session…
          </p>
        </div>
      </div>
    )
  }

  if (etat === 'invalide') {
    const redirection = `/admin/login?redirect=${encodeURIComponent(
      location.pathname,
    )}`
    return <Navigate to={redirection} replace />
  }

  return children
}
