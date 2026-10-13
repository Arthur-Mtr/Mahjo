import { aboutColumns, aboutImages } from '../../../data/about'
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
 * Section "À propos" de la page About, qui suit la scène d'introduction. De
 * haut en bas :
 *
 *   1. le titre, en haut à gauche ;
 *   2. deux photos côte à côte (emplacements vides tant qu'aucune photo
 *      n'est renseignée dans data/about.js) ;
 *   3. le texte en deux colonnes, séparées par un fin trait vertical.
 *
 * Le contenu (photos, paragraphes) vient entièrement de data/about.js.
 */
function AboutText() {
  return (
    <section className="about-text" aria-labelledby="about-title">
      <div className="about-text__container">
        <h2 id="about-title" className="about-text__title">
          À propos
        </h2>

        <div className="about-text__images">
          {aboutImages.map((image, i) =>
            image.src ? (
              <img key={i} className="about-text__image" src={image.src} alt={image.alt} />
            ) : (
              // Emplacement vide : purement décoratif, d'où aria-hidden.
              <div key={i} className="about-text__image about-text__image--empty" aria-hidden="true">
                <span>Photo à venir</span>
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
