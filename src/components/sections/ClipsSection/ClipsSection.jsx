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

      <ul className="clips__list" aria-label={t('clips.choose')} style={{ '--count': clips.length }}>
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
                  <span>{item.placeholder}</span>
                </span>
                <span className="clips__card-title" />
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}

export default ClipsSection
