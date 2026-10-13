import ConfigLink from '../../ui/ConfigLink/ConfigLink'
import { stream } from '../../../data/home'
import './StreamButton.scss'

/**
 * Bouton principal de la homepage, au centre de l'écran. Libellé et
 * destination viennent de data/home.js (`stream`) : tant que `href` y est
 * vide, le bouton s'affiche mais ne mène nulle part (voir ConfigLink).
 *
 * Design : bordure fine et grand letter-spacing, avec une petite icône de
 * lecture. Au survol, un fond clair se déploie de gauche à droite et l'icône
 * avance légèrement — un seul mouvement, discret.
 */
function StreamButton() {
  return (
    <ConfigLink href={stream.href} className="stream-button">
      {/* Triangle de lecture, décoratif (le libellé suffit aux lecteurs d'écran). */}
      <svg className="stream-button__icon" viewBox="0 0 10 12" aria-hidden="true" focusable="false">
        <path d="M0 0 L10 6 L0 12 Z" fill="currentColor" />
      </svg>
      <span className="stream-button__label">{stream.label}</span>
    </ConfigLink>
  )
}

export default StreamButton
