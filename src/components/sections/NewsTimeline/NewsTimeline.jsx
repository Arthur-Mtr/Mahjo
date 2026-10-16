import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'

import '../../../lib/scrollTrigger'
import './NewsTimeline.scss'

/**
 * Frise "À venir" : une ligne fine et une période par point (2026, 2027), avec
 * ses éléments dessous. Horizontale sur tablette et grand écran, verticale sur
 * téléphone. Contenu dans data/news.js : une période dont `confirmed` est faux
 * (les projets de 2027) a un point vide, et la mention en bas précise que les
 * scènes sont à confirmer.
 *
 * Au scroll, la ligne se dessine ; chaque point apparaît quand la ligne l'atteint,
 * puis son année et ses éléments, avec un léger décalage. L'animation est liée au
 * défilement (réversible) ; rien ne bouge si l'utilisateur préfère un mouvement réduit.
 *
 * @param timeline  { title, periods, note } (voir data/news.js).
 */
function NewsTimeline({ timeline }) {
  const rootRef = useRef(null)

  useLayoutEffect(() => {
    const root = rootRef.current
    const mm = gsap.matchMedia(root)

    mm.add(
      {
        horizontal: '(min-width: 768px) and (prefers-reduced-motion: no-preference)',
        vertical: '(max-width: 767px) and (prefers-reduced-motion: no-preference)',
      },
      (context) => {
        const { horizontal } = context.conditions
        const track = root.querySelector('.news-timeline__track')
        const progress = root.querySelector('.news-timeline__progress')
        const periods = gsap.utils.toArray('.news-timeline__period', root)

        // Moment (de 0 à 1) où la ligne atteint le début de chaque période.
        const trackBox = track.getBoundingClientRect()
        const reach = periods.map((period) => {
          const box = period.getBoundingClientRect()
          return horizontal ? (box.left - trackBox.left) / trackBox.width : (box.top - trackBox.top) / trackBox.height
        })

        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          // Fin à 90 % de l'écran : la frise est en bas de page, elle doit pouvoir
          // se terminer sans qu'il faille défiler au-delà de la fin du contenu.
          scrollTrigger: { trigger: track, start: 'top 80%', end: 'bottom 90%', scrub: true },
        })

        // La ligne se dessine sur toute la durée ; chaque période apparaît quand elle l'atteint.
        tl.fromTo(progress, horizontal ? { scaleX: 0 } : { scaleY: 0 }, horizontal ? { scaleX: 1, duration: 1 } : { scaleY: 1, duration: 1 }, 0)
        periods.forEach((period, index) => {
          const at = reach[index]
          tl.from(period.querySelector('.news-timeline__dot'), { scale: 0, duration: 0.08, ease: 'power2.out' }, at)
          tl.from(period.querySelector('.news-timeline__year'), { autoAlpha: 0, y: 16, duration: 0.15, ease: 'power2.out' }, at + 0.05)
          tl.from(gsap.utils.toArray('.news-timeline__item', period), { autoAlpha: 0, y: 12, duration: 0.15, stagger: 0.05, ease: 'power2.out' }, at + 0.1)
        })
        tl.from(root.querySelector('.news-timeline__note'), { autoAlpha: 0, y: 12, duration: 0.15, ease: 'power2.out' }, 0.9)
      },
    )

    return () => mm.revert()
  }, [])

  return (
    <section ref={rootRef} className="news-timeline" aria-labelledby="news-timeline-title">
      <h3 id="news-timeline-title" className="news-timeline__title">
        {timeline.title}
      </h3>

      <div className="news-timeline__track">
        {/* La ligne : un filet de fond, et par-dessus le trait qui se dessine au scroll. */}
        <div className="news-timeline__rail" aria-hidden="true" />
        <div className="news-timeline__progress" aria-hidden="true" />

        <ol className="news-timeline__periods">
          {timeline.periods.map((period) => (
            <li key={period.year} className="news-timeline__period">
              <span
                className={period.confirmed ? 'news-timeline__dot' : 'news-timeline__dot news-timeline__dot--future'}
                aria-hidden="true"
              />
              <h4 className="news-timeline__year">{period.year}</h4>
              <ul className="news-timeline__items">
                {period.items.map((entry) => (
                  <li key={entry} className="news-timeline__item">
                    {entry}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>

        <p className="news-timeline__note">
          <strong>{timeline.note.label}</strong> — {timeline.note.text}
        </p>
      </div>
    </section>
  )
}

export default NewsTimeline
