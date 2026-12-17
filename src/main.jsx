import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'

try {
  if (!localStorage.getItem('alixco_donnees_demo_nettoyees')) {
    localStorage.removeItem('alixco_client_profile')
    localStorage.removeItem('alixcoClientCoordonnees')
    localStorage.removeItem('lastOrder')
    localStorage.setItem('alixco_donnees_demo_nettoyees', '1')
  }
} catch {}

try {
  const savedTheme = localStorage.getItem('alixco-theme')
  if (savedTheme === 'dark') document.documentElement.classList.add('dark')
  else if (savedTheme === 'light') document.documentElement.classList.remove('dark')
} catch {}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)