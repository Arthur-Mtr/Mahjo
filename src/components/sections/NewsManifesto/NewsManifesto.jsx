import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'

import '../../../lib/scrollTrigger'
import './NewsManifesto.scss'

/**
 * Manifeste : la citation de l'actualité, suivie d'une phrase d'explication.
 * Contenu dans data/news.js. Il se place à gauche de la photo secondaire, dans
 * la présentation du morceau (voir NewsArticle).
 *
 * Au scroll, les mots de la citation se lèvent l'un après l'autre (chacun depuis
 * le bas de son masque), puis la phrase apparaît. L'animation est liée au
 * défilement : elle avance et recule avec lui. Rien ne bouge si l'utilisateur
 * préfère un mouvement réduit.
 *
 * @param manifesto  { quote, caption } (voir data/news.js).
 */
function NewsManifesto({ manifesto }) {
  const rootRef = useRef(null)

  // Les espaces insécables de la citation (autour des guillemets) restent
  // attachés à leur mot : on ne coupe que sur les espaces normaux.
  const words = manifesto.quote.split(' ')

  useLayoutEffect(() => {
    const root = rootRef.current
    const mm = gsap.matchMedia(root)

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap
        .timeline({
          scrollTrigger: {
            trigger: root,
            start: 'top 85%',
            end: 'bottom 55%',
            scrub: true,
          },
        })
        .from(gsap.utils.toArray('.news-manifesto__word-inner', root), { yPercent: 115, autoAlpha: 0, ease: 'power2.out', duration: 1, stagger: 0.12 }, 0)
        .from(root.querySelector('.news-manifesto__caption'), { autoAlpha: 0, y: 20, ease: 'power2.out', duration: 1 }, '>-0.3')
    })

    return () => mm.revert()
  }, [])

  return (
    <div ref={rootRef} className="news-manifesto">
      <blockquote className="news-manifesto__quote">
        {words.map((word, index) => (
          <span key={index}>
            {index > 0 && ' '}
            <span className="news-manifesto__word">
              <span className="news-manifesto__word-inner">{word}</span>
            </span>
          </span>
        ))}
      </blockquote>

      <p className="news-manifesto__caption">{manifesto.caption}</p>
    </div>
  )
}

export default NewsManifesto
