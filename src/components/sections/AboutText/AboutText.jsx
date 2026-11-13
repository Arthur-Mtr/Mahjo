import { useTranslation } from 'react-i18next'

import SectionHeading from '../../ui/SectionHeading/SectionHeading'
import { aboutImages } from '../../../data/about'
import './AboutText.scss'

// Un paragraphe est une liste de morceaux (voir data/about.js) : texte
// normal, ou passage en italique / en gras.
function renderSegment(segment, index) {
  if (typeof segment === 'string') return segment
  if (segment.italic) return <em key={index}>{segment.italic}</em>
  if (segment.bold) return <strong key={index}>{segment.bold}</strong>
  return null
}

/**
 * Section "À propos", qui suit la homepage sur la page unique du site (le lien
 * ABOUT du menu y mène, d'où son `id="about"`). De haut en bas :
 *
 *   1. le titre, calé sur le bord gauche de la page ;
 *   2. deux photos côte à côte (emplacements vides tant qu'aucune photo
 *      n'est renseignée dans data/about.js) ;
 *   3. le texte en deux colonnes, séparées par un fin trait vertical.
 *
 * Les photos viennent de data/about.js, les textes des traductions (clés `about.*`).
 */
function AboutText() {
  const { t } = useTranslation()
  // Les deux colonnes de paragraphes, dans la langue en cours (voir data/about.js).
  const aboutColumns = t('about.columns', { returnObjects: true })

  return (
    <section id="about" className="about-text" aria-labelledby="about-title">
      {/* Le titre est hors du conteneur centré : il se cale sur le bord
          gauche de la page, comme le logo de la homepage. */}
      <SectionHeading id="about-title">
        {t('about.heading')}
      </SectionHeading>

      <div className="about-text__container">
        <div className="about-text__images">
          {aboutImages.map((image, i) =>
            image.src ? (
              <img key={i} className="about-text__image" src={image.src} alt={t(image.altKey)} />
            ) : (
              // Emplacement vide : purement décoratif, d'où aria-hidden.
              <div key={i} className="about-text__image about-text__image--empty" aria-hidden="true">
                <span>{t('about.photoSoon')}</span>
              </div>
            ),
          )}
        </div>

        <div className="about-text__columns">
          {aboutColumns.map((paragraphs, columnIndex) => (
            <div key={columnIndex} className="about-text__column">
              {paragraphs.map((segments, paragraphIndex) => (
                <p key={paragraphIndex}>{segments.map(renderSegment)}</p>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default AboutText
