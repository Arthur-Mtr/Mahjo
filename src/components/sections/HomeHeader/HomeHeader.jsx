import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

import ConfigLink from '../../ui/ConfigLink/ConfigLink'
import SocialLinks from '../SocialLinks/SocialLinks'
import { homeNav } from '../../../data/home'
import logoImage from '../../../assets/images/brand/logo-mahjo.webp'
import './HomeHeader.scss'

// Au-delà de cette largeur, le menu s'affiche en permanence (voir
// HomeHeader.scss, breakpoint $bp-md) : le menu hamburger n'a plus lieu d'être.
const DESKTOP_QUERY = '(min-width: 768px)'

/**
 * Zone supérieure de la homepage ouverte : le logo MAHJO, plus présent que
 * tout le reste, et la navigation (liste dans data/home.js). Selon l'écran :
 *
 *   - tablette et desktop : navigation toujours visible sous le logo (en
 *     ligne sur tablette, en colonne à gauche sur desktop) ;
 *   - téléphone : logo à gauche et bouton hamburger à droite. Le bouton ouvre
 *     le menu en plein écran (voir plus bas), qui contient aussi les icônes
 *     des réseaux sociaux. Le menu "classique" est alors masqué en CSS.
 *
 * Le menu plein écran est rendu dans <body> (createPortal) : les zones de la
 * page sont animées avec des transforms, ce qui empêcherait un élément
 * `position: fixed` de couvrir réellement tout l'écran.
 *
 * @param onLogoClick  Appelée au clic sur le logo : referme la porte pour
 *                     revenir à la photo de départ. Si absente (version
 *                     statique prefers-reduced-motion, où la porte n'existe
 *                     pas), le logo n'est qu'un titre, sans action.
 */
function HomeHeader({ onLogoClick }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const burgerRef = useRef(null)
  const overlayRef = useRef(null)
  const closeRef = useRef(null)

  const closeMenu = () => setMenuOpen(false)

  // Menu ouvert : focus sur le bouton de fermeture, Échap pour fermer, Tab
  // gardé à l'intérieur du menu. À la fermeture, le focus revient au bouton
  // hamburger. Le menu se referme aussi si l'écran devient assez large pour
  // afficher la navigation permanente (rotation, redimensionnement).
  useEffect(() => {
    if (!menuOpen) return undefined

    closeRef.current?.focus()
    const burger = burgerRef.current

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        return
      }
      if (event.key !== 'Tab' || !overlayRef.current) return

      const focusable = overlayRef.current.querySelectorAll('button, a[href]')
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    const media = window.matchMedia(DESKTOP_QUERY)
    const onMediaChange = (event) => {
      if (event.matches) setMenuOpen(false)
    }

    document.addEventListener('keydown', onKeyDown)
    media.addEventListener('change', onMediaChange)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      media.removeEventListener('change', onMediaChange)
      // preventScroll : sans cela, redonner le focus au bouton (en haut de la
      // page) ramènerait la page en haut juste après un clic sur ABOUT.
      burger?.focus({ preventScroll: true })
    }
  }, [menuOpen])

  return (
    <header className="home-header">
      {/* Le logo est le titre principal de la page (h1). Le <button> à
          l'intérieur reste le seul élément interactif : un h1 ne doit pas
          lui-même être cliquable. */}
      <h1 className="home-header__logo">
        {onLogoClick ? (
          <button type="button" onClick={onLogoClick} aria-label="MAHJO, revenir à la photo d'accueil">
            {/* Le bouton porte déjà le nom accessible : l'image est décorative. */}
            <img className="home-header__logo-img" src={logoImage} width="2000" height="668" alt="" />
          </button>
        ) : (
          <img className="home-header__logo-img" src={logoImage} width="2000" height="668" alt="MAHJO" />
        )}
      </h1>

      {/* Menu permanent (tablette, desktop). Masqué en CSS sur téléphone. */}
      <nav className="home-header__nav" aria-label="Navigation principale">
        <ul>
          {homeNav.map((item) => (
            <li key={item.label}>
              <ConfigLink href={item.href} className="home-header__link">
                {item.label}
              </ConfigLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Bouton hamburger : visible uniquement sur téléphone. */}
      <button
        ref={burgerRef}
        type="button"
        className="home-header__burger"
        aria-label="Ouvrir le menu"
        aria-expanded={menuOpen}
        aria-haspopup="dialog"
        onClick={() => setMenuOpen(true)}
      >
        <span aria-hidden="true" />
        <span aria-hidden="true" />
        <span aria-hidden="true" />
      </button>

      {menuOpen &&
        createPortal(
          <div
            ref={overlayRef}
            className="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
          >
            <button
              ref={closeRef}
              type="button"
              className="mobile-menu__close"
              aria-label="Fermer le menu"
              onClick={closeMenu}
            >
              <span aria-hidden="true" />
              <span aria-hidden="true" />
            </button>

            <ul className="mobile-menu__list">
              {homeNav.map((item) => (
                <li key={item.label}>
                  {/* Un clic sur un lien ferme le menu (nécessaire pour ABOUT,
                      qui reste sur la même page). Un lien encore sans
                      destination ne fait rien. */}
                  <ConfigLink
                    href={item.href}
                    className="mobile-menu__link"
                    onClick={item.href ? closeMenu : undefined}
                  >
                    {item.label}
                  </ConfigLink>
                </li>
              ))}
            </ul>

            {/* Sur téléphone, les icônes des réseaux sociaux ne sont plus en
                haut de l'accueil (voir HomeContent.scss) : elles sont ici, sous
                les liens du menu. */}
            <div className="mobile-menu__social">
              <SocialLinks />
            </div>
          </div>,
          document.body,
        )}
    </header>
  )
}

export default HomeHeader
