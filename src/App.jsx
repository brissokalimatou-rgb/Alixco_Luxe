import { lazy, Suspense, useEffect } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import PublicLayout from './components/PublicLayout'
import ScrollToTop from './components/ScrollToTop'
import HeroBanner from './components/HeroBanner'
import PourquoiChoisir from './components/PourquoiChoisir'
import Temoignages from './components/Temoignages'
import CtaPersonnaliser from './components/CtaPersonnaliser'
import NosArticles from './pages/NosArticles'
import Personnaliser from './pages/Personnaliser'
import ChoisirMateriel from './pages/ChoisirMateriel'
import SuiviCommande from './pages/SuiviCommande'
import Contact from './pages/Contact'
import Connexion from './pages/Connexion'
import QuestionsFrequentes from './pages/QuestionsFrequentes'
import RequireAuth from './components/admin/RequireAuth'
import { CatalogueProvider } from './data/CatalogueContext'

const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'))

function Home() {
  return (
    <>
      <HeroBanner />
      <PourquoiChoisir />
      <Temoignages />
      <CtaPersonnaliser />
    </>
  )
}

function ChargementAdmin() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-cream">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-gold border-t-transparent" />
    </div>
  )
}

function App() {
  useEffect(() => {
    window.dismissAlixcoSplash?.()
  }, [])

  return (
    <>
      <ScrollToTop />
      <CatalogueProvider>
      <Routes>
      {/* Site public : layout avec Header, Footer et bouton WhatsApp */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/articles" element={<NosArticles />} />
        <Route path="/personnaliser" element={<ChoisirMateriel />} />
        <Route path="/personnaliser/:id" element={<Personnaliser />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/suivi" element={<SuiviCommande />} />
        <Route path="/questions" element={<QuestionsFrequentes />} />
        <Route path="/faq" element={<Navigate to="/questions" replace />} />
        {/* Anciennes URL publiques : redirection vers l'unique portail admin */}
        <Route path="/connexion" element={<Navigate to="/admin/login" replace />} />
        <Route path="/login" element={<Navigate to="/admin/login" replace />} />
      </Route>

      {/* Espace admin : layout totalement indépendant, sans Header/Footer publics */}
      <Route path="/admin">
        <Route
          index
          element={
            <RequireAuth>
              <Suspense fallback={<ChargementAdmin />}>
                <AdminDashboard />
              </Suspense>
            </RequireAuth>
          }
        />
        <Route
          path="login"
          element={<Connexion />}
        />
        <Route path="dashboard" element={<Navigate to="/admin" replace />} />
      </Route>
      </Routes>
      </CatalogueProvider>
    </>
  )
}

export default App