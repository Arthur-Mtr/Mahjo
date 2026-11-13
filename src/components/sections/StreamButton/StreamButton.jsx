import { useTranslation } from 'react-i18next'

import ConfigLink from '../../ui/ConfigLink/ConfigLink'
import { stream } from '../../../data/home'
import './StreamButton.scss'

/**
 * Bloc STREAM de la homepage : une petite ligne de contexte (ce qu'on va
 * écouter) au-dessus du bouton principal. Textes et destination viennent de
 * data/home.js (`stream`) : tant que `href` y est vide, le bouton s'affiche
 * mais ne mène nulle part (voir ConfigLink).
 *
 * Design : bordure fine et grand letter-spacing, avec une petite icône de
 * lecture. Au survol, un fond clair se déploie de gauche à droite et l'icône
 * avance légèrement — un seul mouvement, discret.
 */
function StreamButton() {
  const { t } = useTranslation()
  // « Nouveau titre » est toujours affiché ; la ligne entière disparaît si `stream.title` est vide.
  const hasContext = Boolean(stream.title)

  return (
    <div className="stream">
      {/* Petite ligne de contexte : ce qu'on va écouter. Elle décrit le bouton
          (aria-describedby) pour que les lecteurs d'écran la lisent avec lui. */}
      {hasContext && (
        <p id="stream-context" className="stream__context">
          <span className="stream__eyebrow">{t('stream.eyebrow')}</span>
          <span className="stream__title">{stream.title}</span>
        </p>
      )}

      <ConfigLink
        href={stream.href}
        className="stream-button"
        aria-describedby={hasContext ? 'stream-context' : undefined}
      >
        {/* Triangle de lecture, décoratif (le libellé suffit aux lecteurs d'écran). */}
        <svg className="stream-button__icon" viewBox="0 0 10 12" aria-hidden="true" focusable="false">
          <path d="M0 0 L10 6 L0 12 Z" fill="currentColor" />
        </svg>
        <span className="stream-button__label">{t('stream.label')}</span>
      </ConfigLink>
    </div>
  )
}

export default StreamButton
