import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'

import { Analytics } from '@vercel/analytics/react'

import ConsentBanner from './components/ui/ConsentBanner/ConsentBanner'
import { useLenis } from './hooks/useLenis'
import Home from './pages/Home/Home'
import LegalNotice from './pages/LegalNotice/LegalNotice'
import NewsletterConfirmation from './pages/NewsletterConfirmation/NewsletterConfirmation'
import PrivacyPolicy from './pages/PrivacyPolicy/PrivacyPolicy'

/**
 * Racine de l'application : met en place ce qui doit être disponible sur
 * toutes les pages, puis délègue le contenu à React Router.
 *
 * - `useLenis()` : scroll fluide appliqué à tout le site (voir
 *   hooks/useLenis.js). Il n'est actif qu'une fois la porte de la homepage
 *   ouverte : c'est alors qu'on peut défiler vers la section "À propos".
 * - `Routes` : le site tient sur une seule page ("/"), qui contient la
 *   homepage puis les sections "À propos", "Musique" et "News". S'y ajoute
 *   la page "Mentions légales" ("/mentions-legales"), liée depuis le footer, la "Politique de
 *   confidentialité" ("/confidentialite") et la page de remerciement de la newsletter
 *   ("/newsletter/confirmation").
 */
function App() {
  const { t } = useTranslation()
  const lenisRef = useLenis()
  const { pathname } = useLocation()

  // À chaque changement de route, on repart en haut de la nouvelle page
  // instantanément (pas de scroll animé lors d'une navigation).
  useEffect(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true, force: true }) // force : même arrêté (porte fermée)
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
        {t('common.skipToContent')}
      </a>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/mentions-legales" element={<LegalNotice />} />
        <Route path="/confidentialite" element={<PrivacyPolicy />} />
        {/* Page où Brevo renvoie le visiteur après le clic de confirmation (voir api/subscribe.js). */}
        <Route path="/newsletter/confirmation" element={<NewsletterConfirmation />} />
        {/* Toute autre adresse (par ex. les anciennes /about ou /music, dont
            les pages ont été supprimées) ramène à l'accueil, directement sur
            le contenu (voir HeroPinned, `startOpen`). Pour ajouter une page :
            déclarer sa route ci-dessus, avant celle-ci qui capte tout le reste. */}
        <Route path="*" element={<Navigate to="/" replace state={{ startOpen: true }} />} />
      </Routes>
      {/* Bandeau de consentement aux vidéos YouTube (voir consent/consent.js). */}
      <ConsentBanner />
      {/* Mesure d'audience Vercel : sans cookie, donc sans consentement à demander. À activer aussi
          dans le tableau de bord Vercel (projet > Analytics). Si on la remplace un jour par un
          outil à cookies (Google Analytics...), il faudra le soumettre au consentement. */}
      <Analytics />
    </>
  )
}

export default App
