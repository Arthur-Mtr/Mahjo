import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { useTranslation } from 'react-i18next'

import ConfigLink from '../../ui/ConfigLink/ConfigLink'
import NewsImage from '../../ui/NewsImage/NewsImage'
import NewsManifesto from '../NewsManifesto/NewsManifesto'
import '../../../lib/scrollTrigger'
import './NewsArticle.scss'

// Un paragraphe est une liste de morceaux (voir data/news.js) : texte normal,
// ou passage en gras / en italique.
function renderSegment(segment, index) {
  if (typeof segment === 'string') return segment
  if (segment.bold) return <strong key={index}>{segment.bold}</strong>
  if (segment.italic) return <em key={index}>{segment.italic}</em>
  return null
}

/**
 * Présentation du morceau : à gauche le manifeste (la citation, voir NewsManifesto)
 * puis le texte, à droite la photo secondaire et le bouton d'écoute (sur téléphone et tablette : une seule colonne, la photo dans
 * le flux, après le texte). Contenu dans data/news.js.
 *
 * Au scroll : chaque paragraphe monte en fondu en arrivant à l'écran, la photo se
 * révèle par un masque qui monte, puis le bouton apparaît. Tout se rejoue en sens
 * inverse quand on remonte la page, et rien ne bouge si l'utilisateur préfère un
 * mouvement réduit.
 *
 * @param article    { paragraphs, image, listen } (voir data/news.js).
 * @param manifesto  { quote, caption } (voir data/news.js).
 */
function NewsArticle({ article, manifesto }) {
  const { t } = useTranslation()
  const rootRef = useRef(null)
  const { paragraphs, image, listen } = article

  useLayoutEffect(() => {
    const root = rootRef.current
    const mm = gsap.matchMedia(root)

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const reveal = { toggleActions: 'play none none reverse' }

      gsap.utils.toArray('.news-article__paragraph', root).forEach((paragraph) => {
        gsap.from(paragraph, {
          autoAlpha: 0,
          y: 32,
          duration: 1,
          ease: 'power3.out',
          scrollTrigger: { trigger: paragraph, start: 'top 88%', ...reveal },
        })
      })

      // Photo : un masque la dévoile du bas vers le haut.
      gsap.fromTo(
        root.querySelector('.news-article__image'),
        { clipPath: 'inset(100% 0% 0% 0%)' },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 1.4,
          ease: 'power3.inOut',
          scrollTrigger: { trigger: root.querySelector('.news-article__image'), start: 'top 85%', ...reveal },
        },
      )

      gsap.from(root.querySelector('.news-article__listen-block'), {
        autoAlpha: 0,
        y: 20,
        duration: 0.9,
        delay: 0.5,
        ease: 'power3.out',
        scrollTrigger: { trigger: root.querySelector('.news-article__image'), start: 'top 85%', ...reveal },
      })
    })

    return () => mm.revert()
  }, [])

  return (
    <section ref={rootRef} className="news-article" aria-labelledby="news-article-title">
      <h3 id="news-article-title" className="sr-only">
        {t('news.articleTitle')}
      </h3>

      <div className="news-article__inner">
        <div className="news-article__text">
          <NewsManifesto manifesto={manifesto} />

          <div className="news-article__paragraphs">
            {paragraphs.map((segments, index) => (
              <p key={index} className="news-article__paragraph">
                {segments.map(renderSegment)}
              </p>
            ))}
          </div>
        </div>

        <div className="news-article__aside">
          <NewsImage {...image} className="news-article__image" />

          <div className="news-article__listen-block">
            <ConfigLink href={listen.href} className="news-article__listen">
              {listen.label}
            </ConfigLink>
            {!listen.href && <p className="news-article__unavailable">{listen.unavailable}</p>}
          </div>
        </div>
      </div>
    </section>
  )
}

export default NewsArticle
