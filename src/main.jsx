// Point d'entrée de l'application : monte React dans #root (voir index.html)
// et charge tout ce qui doit être disponible avant le premier rendu.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'

// Polices auto-hébergées (@fontsource) plutôt qu'un lien Google Fonts : pas
// de requête vers un domaine externe, et le poids exact chargé est maîtrisé
// (seulement les graisses/styles réellement utilisés dans le design).
import '@fontsource/libre-baskerville/400.css' // titres (graisse normale)
import '@fontsource/libre-baskerville/700.css' // titres (logo, liens du menu)
import '@fontsource/libre-baskerville/400-italic.css' // numéros d'index (01, 02...)
import '@fontsource/work-sans/400.css' // texte courant
import '@fontsource/work-sans/700.css' // petits libellés d'interface (boutons, liens)
import './styles/main.scss'

import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
