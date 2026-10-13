import { useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'

import { useLenis } from './hooks/useLenis'
import SiteLogo from './components/layout/SiteLogo/SiteLogo'
import Home from './pages/Home/Home'
import About from './pages/About/About'

/**
 * Racine de l'application : met en place ce qui doit être disponible sur
 * toutes les pages, puis délègue le contenu à React Router.
 *
 * - `useLenis()` : scroll fluide appliqué à tout le site (voir
 *   hooks/useLenis.js). La homepage tient dans un écran et ne scrolle pas
 *   pour l'instant : il sera utile dès que d'autres pages existeront.
 * - `SiteLogo` : le petit logo fixe (photo de départ, pages secondaires),
 *   rendu une fois ici, en dehors des routes.
 * - `Routes` : la homepage et la page About (vide pour l'instant).
 */
function App() {
  const lenisRef = useLenis()
  const { pathname } = useLocation()

  // À chaque changement de route, on repart en haut de la nouvelle page
  // instantanément (pas de scroll animé lors d'une navigation).
  useEffect(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true })
    } else {
      window.scrollTo(0, 0)
    }
  }, [pathname, lenisRef])

  return (
    <>
      {/* Lien d'évitement : premier élément focusable au clavier, permet de
          sauter directement au contenu sans devoir tabuler sur le logo à
          chaque page. Voir la classe .skip-link. */}
      <a className="skip-link" href="#main-content">
        Aller au contenu
      </a>
      <SiteLogo />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        {/* Toute autre adresse (par ex. l'ancienne /music, dont la page a
            été supprimée) ramène à l'accueil, directement sur le contenu
            (voir HeroPinned, `startOpen`). Pour ajouter une page : déclarer
            sa route ci-dessus, avant celle-ci qui capte tout le reste. */}
        <Route path="*" element={<Navigate to="/" replace state={{ startOpen: true }} />} />
      </Routes>
    </>
  )
}

export default App
