import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import FrameMarks from '../../ui/FrameMarks/FrameMarks'
import { useConsent } from '../../../consent/consent'
import { currentLanguage } from '../../../i18n'
import { usePrefersReducedMotion } from '../../../hooks/usePrefersReducedMotion'
import { clips } from '../../../data/clips'
import './ClipsSection.scss'

// Vignettes fournies par YouTube : `maxresdefault` (1280 × 720) pour le lecteur,
// `mqdefault` (320 × 180) pour les cartes. Si un clip n'a pas de version grande taille,
// l'image est remplacée par `hqdefault` (voir `handleError`).
const thumbnail = (clip, size) => clip.poster ?? `https://i.ytimg.com/vi/${clip.youtubeId}/${size}.jpg`

// Une vignette absente de YouTube : on se rabat sur une version plus petite, une seule fois.
const handleError = (event) => {
  const image = event.currentTarget
  if (image.dataset.fallback) return
  image.dataset.fallback = 'true'
  image.src = image.src.replace('maxresdefault', 'hqdefault')
}

/**
 * Section "Clips", sous le carrousel de vidéos verticales : le clip choisi dans un grand
 * lecteur, et dessous une rangée de petites cartes. Cliquer sur une carte charge son clip
 * dans le lecteur, et le lance.
 *
 * Au chargement de la page, le lecteur n'est qu'une image avec un bouton lecture : YouTube
 * ne charge son lecteur (version "sans cookies") que quand on en a besoin. Le premier clip
 * se lance tout seul, et **muet**, dès que le défilement arrive sur le lecteur : le visiteur
 * active le son lui-même, avec le réglage du lecteur YouTube. Un clic sur le bouton lecture
 * ou sur une carte le lance aussi, avec le son cette fois (c'est le visiteur qui le demande).
 * Si le visiteur a réduit les animations, rien ne se lance tout seul. Le contenu (clips,
 * titres) est dans data/clips.js.
 *
 * Le lecteur est fourni par YouTube (Google) : la lecture automatique n'a donc lieu que si le
 * visiteur a ACCEPTÉ les vidéos YouTube (bandeau de consentement, voir consent/consent.js). Sans
 * accord, rien n'est chargé tout seul ; le bouton lecture reste utilisable, et une courte note
 * précise ce que le clic charge.
 *
 * La rangée de cartes montre trois clips à la fois ; les suivants se découvrent en la faisant
 * défiler : avec les flèches (ordinateur et tablette), au doigt ou au trackpad, ou au clavier
 * (Tab amène chaque carte dans le cadre).
 */
function ClipsSection() {
  const { t, i18n } = useTranslation()
  const playerRef = useRef(null)
  const prefersReducedMotion = usePrefersReducedMotion()
  const consented = useConsent().media === true
  const [selected, setSelected] = useState(0)
  // Le lecteur YouTube n'est monté qu'une fois qu'on a demandé la lecture.
  const [playing, setPlaying] = useState(false)
  // Lancé tout seul par le défilement : muet. Lancé par un clic : avec le son.
  const [muted, setMuted] = useState(false)
  const clip = clips[selected]

  // Rangée de cartes défilante : où elle en est, pour montrer les flèches seulement quand il y a de
  // quoi défiler, et griser celle du côté où l'on ne peut plus aller.
  const listRef = useRef(null)
  const [scroll, setScroll] = useState({ scrollable: false, atStart: true, atEnd: true })
  useEffect(() => {
    const list = listRef.current
    if (!list) return undefined
    const update = () => {
      const max = list.scrollWidth - list.clientWidth
      const next = { scrollable: max > 1, atStart: list.scrollLeft <= 1, atEnd: list.scrollLeft >= max - 1 }
      // Même état : on garde l'objet précédent, pour ne pas redessiner à chaque cran de défilement.
      setScroll((prev) => (prev.scrollable === next.scrollable && prev.atStart === next.atStart && prev.atEnd === next.atEnd ? prev : next))
    }
    list.addEventListener('scroll', update, { passive: true })
    // L'observateur appelle `update` dès qu'il est posé, puis à chaque changement de taille.
    const observer = new ResizeObserver(update)
    observer.observe(list)
    return () => {
      list.removeEventListener('scroll', update)
      observer.disconnect()
    }
  }, [])

  // Une flèche fait avancer (ou reculer) la rangée d'une carte. On lit ici la position RÉELLE de la rangée
  // (et non l'état gardé plus haut, mis à jour par les événements de défilement) : un clic n'est jamais ignoré
  // à tort parce qu'un événement serait arrivé en retard. En bout de course, il ne fait rien.
  const scrollCards = (direction) => {
    const list = listRef.current
    const card = list?.firstElementChild
    if (!card) return
    const maxLeft = list.scrollWidth - list.clientWidth
    if ((direction < 0 && list.scrollLeft <= 1) || (direction > 0 && list.scrollLeft >= maxLeft - 1)) return
    const gap = parseFloat(getComputedStyle(list).columnGap) || 0
    list.scrollBy({ left: direction * (card.offsetWidth + gap), behavior: prefersReducedMotion ? 'auto' : 'smooth' })
  }

  // Lecture automatique, muette : dès que la moitié du lecteur est à l'écran, si le visiteur a
  // accepté les vidéos YouTube.
  useEffect(() => {
    const player = playerRef.current
    if (!player || playing || prefersReducedMotion || !consented) return undefined

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setMuted(true)
        setPlaying(true)
      },
      { threshold: 0.5 },
    )
    observer.observe(player)
    return () => observer.disconnect()
  }, [playing, prefersReducedMotion, consented])

  // Le lecteur est à l'écran s'il a été demandé. Exception : le visiteur retire son accord (lien
  // « Cookies » du pied de page) alors qu'un clip s'était lancé tout seul (muet) : le lecteur est
  // retiré. Un clip lancé par un clic (avec le son) reste affiché.
  const showPlayer = playing && (consented || !muted)

  // Un clic du visiteur (carte ou bouton lecture) : le clip se lance, avec le son.
  const play = (index = selected) => {
    setSelected(index)
    setMuted(false)
    setPlaying(true)
  }

  const src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(clip.youtubeId)}?autoplay=1${
    muted ? '&mute=1' : ''
  }&playsinline=1&rel=0&modestbranding=1&hl=${currentLanguage(i18n)}`

  return (
    <section id="clips" className="clips" aria-labelledby="clips-title">
      <h2 id="clips-title" className="sr-only">
        {t('clips.heading')}
      </h2>

      <div ref={playerRef} className="clips__player" style={{ '--ratio': clip.ratio ?? 16 / 9 }}>
        <div className="clips__frame">
          {showPlayer ? (
            // `key` : changer de clip recrée le lecteur, qui charge alors le nouveau.
            <iframe
              key={clip.id}
              className="clips__media"
              src={src}
              title={t('clips.player', { title: clip.title })}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              referrerPolicy="strict-origin-when-cross-origin"
            />
          ) : (
            <button
              type="button"
              className="clips__facade"
              aria-label={t('clips.play', { title: clip.title })}
              aria-describedby={consented ? undefined : 'clips-notice'}
              onClick={() => play()}
            >
              <img
                key={clip.id}
                className="clips__media"
                src={thumbnail(clip, 'maxresdefault')}
                alt=""
                onError={handleError}
              />
              <span className="clips__play" aria-hidden="true">
                <svg viewBox="0 0 10 12" focusable="false">
                  <path d="M0 0 L10 6 L0 12 Z" fill="currentColor" />
                </svg>
              </span>
            </button>
          )}
          {!showPlayer && !consented && (
            <p id="clips-notice" className="clips__notice">
              {t('clips.notice')}
            </p>
          )}
        </div>
        <FrameMarks className="clips__marks" />
      </div>

      <p className="clips__caption">
        <span className="clips__kind">{t('clips.official')}</span>
        <span className="clips__title">{clip.title}</span>
      </p>

      <div className="clips__rail">
        <ul ref={listRef} className="clips__list" aria-label={t('clips.choose')}>
          {clips.map((item, index) => (
            <li key={item.id} className="clips__item">
              {item.youtubeId ? (
                <button
                  type="button"
                  className={index === selected ? 'clips__card is-selected' : 'clips__card'}
                  aria-current={index === selected ? 'true' : undefined}
                  onClick={() => play(index)}
                >
                  <span className="clips__thumb">
                    <img src={thumbnail(item, 'mqdefault')} alt="" loading="lazy" draggable={false} />
                    <span className="clips__mini-play" aria-hidden="true">
                      <svg viewBox="0 0 10 12" focusable="false">
                        <path d="M0 0 L10 6 L0 12 Z" fill="currentColor" />
                      </svg>
                    </span>
                  </span>
                  <span className="clips__card-title">{item.title}</span>
                </button>
              ) : (
                // Cadre neutre, en attendant le clip : purement décoratif.
                <div className="clips__card clips__card--empty" aria-hidden="true">
                  <span className="clips__thumb">
                    <span>{item.placeholder ?? t('clips.soon')}</span>
                  </span>
                  <span className="clips__card-title" />
                </div>
              )}
            </li>
          ))}
        </ul>

        {/* Flèches : seulement s'il y a plus de clips que de place (et masquées sur téléphone, où l'on glisse
            au doigt). `aria-disabled` plutôt que `disabled` : le bouton garde le focus du clavier en bout de course. */}
        {scroll.scrollable && (
          <>
            <button
              type="button"
              className="clips__arrow clips__arrow--prev"
              aria-label={t('clips.previous')}
              aria-disabled={scroll.atStart}
              onClick={() => scrollCards(-1)}
            >
              <svg viewBox="0 0 24 12" aria-hidden="true" focusable="false">
                <path d="M24 6 H2 M7 1 L2 6 L7 11" fill="none" stroke="currentColor" strokeWidth="1.2" />
              </svg>
            </button>
            <button
              type="button"
              className="clips__arrow clips__arrow--next"
              aria-label={t('clips.next')}
              aria-disabled={scroll.atEnd}
              onClick={() => scrollCards(1)}
            >
              <svg viewBox="0 0 24 12" aria-hidden="true" focusable="false">
                <path d="M0 6 H22 M17 1 L22 6 L17 11" fill="none" stroke="currentColor" strokeWidth="1.2" />
              </svg>
            </button>
          </>
        )}
      </div>
    </section>
  )
}

export default ClipsSection
