import { Link, useLocation } from 'react-router-dom'
import './SiteLogo.scss'

/**
 * Petit logo "MAHJO" fixé en haut à gauche de l'écran (rendu une seule fois
 * dans App.jsx), lien vers l'accueil. Il n'existe que sur la homepage, et
 * seulement tant que la photo de départ est affichée : une fois la porte
 * ouverte, le contenu affiche son propre grand logo centré (voir HomeHeader)
 * et celui-ci se masque — voir la règle `data-hero-open` dans SiteLogo.scss.
 * Les autres pages (About...) n'affichent pas de logo : elles ont leur menu
 * "HOME" fixé en haut à gauche, au même endroit (voir PageMenu).
 */
function SiteLogo() {
  const { pathname } = useLocation()
  if (pathname !== '/') return null

  return (
    <Link to="/" className="site-logo">
      MAHJO
    </Link>
  )
}

export default SiteLogo
