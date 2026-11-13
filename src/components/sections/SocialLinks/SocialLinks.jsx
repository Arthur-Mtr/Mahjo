import { useTranslation } from 'react-i18next'

import ConfigLink from '../../ui/ConfigLink/ConfigLink'
import { socials } from '../../../data/home'
import './SocialLinks.scss'

/**
 * Petites icônes des réseaux sociaux, en ligne, dans l'ordre de `socials`
 * (data/home.js : Instagram, Spotify, Apple Music, YouTube). Chaque icône est
 * un lien dont l'adresse vient du même fichier ; tant qu'elle y est vide, le
 * lien s'affiche mais ne mène nulle part (voir ConfigLink).
 *
 * Les icônes sont les images fournies (assets/images/social/), rognées autour
 * du logo. Elles servent de gabarit : seule leur forme compte, et c'est le CSS
 * qui les remplit d'une couleur unique, la même pour les quatre (voir
 * SocialLinks.scss, `$social-color`). L'<img> est invisible : elle ne sert
 * qu'à donner à l'icône sa largeur (selon le format de l'image).
 */
function SocialLinks() {
  const { t } = useTranslation()

  return (
    <nav className="social-nav" aria-label={t('header.social')}>
      <ul className="social">
        {socials.map(({ label, href, icon, size = 1 }) => (
          <li key={label}>
            {/* aria-label : l'icône seule n'a pas de texte à lire. */}
            <ConfigLink href={href} className="social__link" aria-label={label} title={label}>
              {/* alt vide : le lien porte déjà son nom (aria-label).
                  `size` : taille relative (une icône large comme YouTube est
                  réduite pour paraître de la même taille que les autres). */}
              <span className="social__icon" style={{ '--icon': `url(${icon})`, '--size': size }}>
                <img src={icon} alt="" />
              </span>
            </ConfigLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export default SocialLinks
