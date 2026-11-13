import { useRef } from 'react'
import { useTranslation } from 'react-i18next'

import { useCoverflow } from '../../../hooks/useCoverflow'
import { usePrefersReducedMotion } from '../../../hooks/usePrefersReducedMotion'
import './CoverflowCarousel.scss'

/**
 * Carrousel "coverflow" 3D, réutilisable : des pochettes posées sur une roue
 * horizontale virtuelle (axe vertical), vue de face. La pochette du centre est
 * de face, la plus grande et au premier plan ; les autres s'éloignent, rapetissent,
 * s'inclinent et reculent en profondeur à mesure qu'elles s'écartent du centre.
 * La géométrie et le mouvement sont dans hooks/useCoverflow.js ; ce composant
 * en est l'habillage (pochettes, flèches, clavier, annonce pour les lecteurs
 * d'écran) et le style est dans CoverflowCarousel.scss.
 *
 * On le fait tourner :
 *   - en cliquant-glissant à la souris, ou au doigt (swipe horizontal) ;
 *   - avec les deux flèches, de chaque côté ;
 *   - avec les touches gauche / droite du clavier ;
 *   - en cliquant sur une pochette latérale, qui vient alors au centre.
 *
 * @param items           Les pochettes : [{ id, label, cover }]. `label` est le
 *                        nom du morceau (lu par les lecteurs d'écran) ; `cover`
 *                        est l'image, ou vide pour afficher un emplacement
 *                        "Pochette à venir".
 * @param onActiveChange  Appelée avec l'indice de la pochette du centre, à chaque
 *                        fois qu'il change (y compris en cours de rotation).
 * @param label           Nom du carrousel, pour les lecteurs d'écran.
 */
function CoverflowCarousel({ items, onActiveChange, label = 'Carrousel' }) {
  const { t } = useTranslation()
  const stageRef = useRef(null)
  const prefersReducedMotion = usePrefersReducedMotion()
  const { prev, next, goTo, activeIndex } = useCoverflow({
    stageRef,
    count: items.length,
    reducedMotion: prefersReducedMotion,
    onActiveChange,
  })

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      prev()
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      next()
    }
  }

  return (
    <div
      className="coverflow"
      role="region"
      aria-roledescription="carrousel"
      aria-label={label}
      onKeyDown={handleKeyDown}
    >
      <button
        type="button"
        className="coverflow__arrow coverflow__arrow--prev"
        aria-label={t('music.previous')}
        onClick={prev}
      >
        <svg viewBox="0 0 24 12" aria-hidden="true" focusable="false">
          <path d="M24 6 H2 M7 1 L2 6 L7 11" fill="none" stroke="currentColor" strokeWidth="1.2" />
        </svg>
      </button>

      {/* La fenêtre porte la perspective ; la scène (liste des pochettes) est
          déplacée pochette par pochette par le script. */}
      <div className="coverflow__viewport">
        <ul ref={stageRef} className="coverflow__stage">
          {items.map((item, index) => (
            <li key={item.id} className="coverflow__item">
              <button
                type="button"
                className="coverflow__cover"
                aria-label={index === activeIndex ? item.label : t('music.show', { title: item.label })}
                aria-current={index === activeIndex ? 'true' : undefined}
                onClick={() => goTo(index)}
              >
                {item.cover ? (
                  <img className="coverflow__image" src={item.cover} alt={t('music.coverAlt', { title: item.label })} draggable={false} />
                ) : (
                  // Emplacement vide : purement décoratif (le bouton a son nom).
                  <span className="coverflow__image coverflow__image--empty" aria-hidden="true">
                    <span>{t('music.coverSoon')}</span>
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <button
        type="button"
        className="coverflow__arrow coverflow__arrow--next"
        aria-label={t('music.next')}
        onClick={next}
      >
        <svg viewBox="0 0 24 12" aria-hidden="true" focusable="false">
          <path d="M0 6 H22 M17 1 L22 6 L17 11" fill="none" stroke="currentColor" strokeWidth="1.2" />
        </svg>
      </button>

      {/* Annonce, pour les lecteurs d'écran, la pochette qui vient d'arriver au
          centre. */}
      <p className="sr-only" role="status" aria-live="polite">
        {items[activeIndex]
          ? t('music.position', { title: items[activeIndex].label, current: activeIndex + 1, total: items.length })
          : ''}
      </p>
    </div>
  )
}

export default CoverflowCarousel
