import { useState } from 'react'

import FrameMarks from '../../ui/FrameMarks/FrameMarks'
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
 * ne charge son lecteur (version "sans cookies") qu'au clic, sur le lecteur ou sur une
 * carte. Le contenu (clips, titres) est dans data/clips.js.
 */
function ClipsSection() {
  const [selected, setSelected] = useState(0)
  // Le lecteur YouTube n'est monté qu'une fois qu'on a demandé la lecture.
  const [playing, setPlaying] = useState(false)
  const clip = clips[selected]

  const choose = (index) => {
    setSelected(index)
    setPlaying(true)
  }

  const src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(clip.youtubeId)}?autoplay=1&playsinline=1&rel=0&modestbranding=1`

  return (
    <section id="clips" className="clips" aria-labelledby="clips-title">
      <h2 id="clips-title" className="sr-only">
        Clips
      </h2>

      <div className="clips__player" style={{ '--ratio': clip.ratio ?? 16 / 9 }}>
        <div className="clips__frame">
          {playing ? (
            // `key` : changer de clip recrée le lecteur, qui charge alors le nouveau.
            <iframe
              key={clip.id}
              className="clips__media"
              src={src}
              title={`Clip : ${clip.title}`}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              referrerPolicy="strict-origin-when-cross-origin"
            />
          ) : (
            <button
              type="button"
              className="clips__facade"
              aria-label={`Lire le clip : ${clip.title}`}
              onClick={() => setPlaying(true)}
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
        </div>
        <FrameMarks className="clips__marks" />
      </div>

      <p className="clips__caption">
        <span className="clips__kind">Clip officiel</span>
        <span className="clips__title">{clip.title}</span>
      </p>

      <ul className="clips__list" aria-label="Choisir un clip" style={{ '--count': clips.length }}>
        {clips.map((item, index) => (
          <li key={item.id} className="clips__item">
            {item.youtubeId ? (
              <button
                type="button"
                className={index === selected ? 'clips__card is-selected' : 'clips__card'}
                aria-current={index === selected ? 'true' : undefined}
                onClick={() => choose(index)}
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
