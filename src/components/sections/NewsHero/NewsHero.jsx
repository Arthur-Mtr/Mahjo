import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'

import NewsImage from '../../ui/NewsImage/NewsImage'
import '../../../lib/scrollTrigger'
import './NewsHero.scss'

/**
 * Hero de la section News : une grande photo horizontale, et par-dessus son bas le
 * titre de l'actualité, très imposant, avec sa mention et son introduction.
 * Contenu dans data/news.js.
 *
 * Animations GSAP (aucune si l'utilisateur préfère un mouvement réduit : la section
 * est alors fixe, avec tout le contenu visible) :
 *   - à l'arrivée dans l'écran : la photo apparaît, le titre se lève mot à mot, puis
 *     la mention et l'introduction ;
 *   - au scroll (liée au défilement, donc réversible) : la photo se réduit
 *     légèrement et le bloc de texte remonte avec elle, pour rester accroché à
 *     son bas. Pas de "pin" : la lecture n'est jamais bloquée.
 *
 * @param item  L'actualité (un élément de newsItems).
 */
function NewsHero({ item }) {
  const rootRef = useRef(null)

  useLayoutEffect(() => {
    const root = rootRef.current
    const mm = gsap.matchMedia(root)

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const media = root.querySelector('.news-hero__media')
      const text = root.querySelector('.news-hero__text')

      // Arrivée de la section dans l'écran (rejouée en sens inverse quand on la quitte par le haut).
      gsap
        .timeline({
          defaults: { ease: 'power3.out' },
          scrollTrigger: { trigger: root, start: 'top 60%', toggleActions: 'play none none reverse' },
        })
        .from(media, { autoAlpha: 0, duration: 1.4, ease: 'power2.out' }, 0)
        .from(gsap.utils.toArray('.news-hero__word-inner', root), { yPercent: 110, duration: 1.1, stagger: 0.12 }, 0.35)
        .from(gsap.utils.toArray('.news-hero__eyebrow, .news-hero__intro', root), { autoAlpha: 0, y: 16, duration: 0.9, stagger: 0.25 }, 0.7)

      // Au scroll : la photo rétrécit depuis son haut (de 12 % de sa hauteur) ; le
      // texte remonte de la même distance pour rester collé à son bas.
      gsap
        .timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: root,
            start: 'top top',
            end: 'bottom 35%',
            scrub: true,
            invalidateOnRefresh: true, // recalcule la distance si l'écran change de taille
          },
        })
        .to(media, { scale: 0.88 }, 0)
        .to(text, { y: () => -media.offsetHeight * 0.12 }, 0)
    })

    return () => mm.revert()
  }, [])

  return (
    <section ref={rootRef} className="news-hero" aria-labelledby="news-hero-title">
      <NewsImage
        {...item.heroImage}
        className="news-hero__media"
      />

      <div className="news-hero__text">
        <p className="eyebrow news-hero__eyebrow">{item.eyebrow}</p>

        {/* Le titre est coupé en lignes (data/news.js) : sur téléphone chaque ligne
            est sur sa propre rangée, sur grand écran elles se suivent. Chaque mot
            est dans un masque (`word`) pour pouvoir se lever dans l'animation. */}
        <h3 id="news-hero-title" className="news-hero__title">
          {item.titleLines.map((line, lineIndex) => (
            <span key={line} className="news-hero__line">
              {lineIndex > 0 && ' '}
              {line.split(' ').map((word, wordIndex) => (
                <span key={`${word}-${wordIndex}`}>
                  {wordIndex > 0 && ' '}
                  <span className="news-hero__word">
                    <span className="news-hero__word-inner">{word}</span>
                  </span>
                </span>
              ))}
            </span>
          ))}
        </h3>

        <p className="news-hero__intro">{item.intro}</p>
      </div>
    </section>
  )
}

export default NewsHero
