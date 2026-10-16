import { useState } from 'react'

import ConfigLink from '../../ui/ConfigLink/ConfigLink'
import CoverflowCarousel from '../../ui/CoverflowCarousel/CoverflowCarousel'
import SectionHeading from '../../ui/SectionHeading/SectionHeading'
import { musicTracks } from '../../../data/music'
import spotifyIcon from '../../../assets/images/social/spotify.png'
import appleMusicIcon from '../../../assets/images/social/apple-music.png'
import youtubeIcon from '../../../assets/images/social/youtube.png'
import './MusicSection.scss'

// Plateformes d'écoute affichées sous le carrousel, dans cet ordre. `key` est
// la clé du morceau dans data/music.js (`links`).
const PLATFORMS = [
  { key: 'spotify', label: 'Spotify', icon: spotifyIcon },
  { key: 'appleMusic', label: 'Apple Music', icon: appleMusicIcon },
  { key: 'youtube', label: 'YouTube', icon: youtubeIcon, size: 0.8 },
]

/**
 * Section "Musique" : un carrousel 3D "coverflow" des pochettes (voir
 * components/ui/CoverflowCarousel), avec dessous les informations du morceau
 * qui est au centre : titre, année, bouton ÉCOUTER et liens vers les
 * plateformes. Le titre de la section est placé comme celui de "À propos".
 *
 * Le contenu (morceaux, pochettes, liens) est dans data/music.js. La musique ne
 * se lance jamais toute seule : le bouton ÉCOUTER mène vers l'adresse du
 * morceau.
 */
function MusicSection() {
  const [activeIndex, setActiveIndex] = useState(0)
  const track = musicTracks[activeIndex] ?? musicTracks[0]

  return (
    <section id="music" className="music" aria-labelledby="music-title">
      <SectionHeading id="music-title" index="02">
        Musique
      </SectionHeading>

      {/* Cadre qui regroupe la roue et les informations du morceau (voir
          MusicSection.scss). */}
      <div className="music__panel">
        <div className="music__stage">
          <CoverflowCarousel
            label="Morceaux"
            items={musicTracks.map(({ id, title, cover }) => ({ id, label: title, cover }))}
            onActiveChange={setActiveIndex}
          />
        </div>

        {/* Informations du morceau au centre. `key` : à chaque changement de
            morceau, le bloc est recréé et rejoue son apparition (voir le SCSS). */}
        <div key={track.id} className="music__info">
          {track.year && <p className="music__year">{track.year}</p>}
          <h3 className="music__track-title">{track.title}</h3>

          <div className="music__actions">
            <ConfigLink href={track.listen} className="music__listen">
              <svg className="music__listen-icon" viewBox="0 0 10 12" aria-hidden="true" focusable="false">
                <path d="M0 0 L10 6 L0 12 Z" fill="currentColor" />
              </svg>
              <span>Écouter</span>
            </ConfigLink>

            <ul className="music__platforms" aria-label="Écouter sur">
              {PLATFORMS.map(({ key, label, icon, size = 1 }) => (
                <li key={key}>
                  <ConfigLink href={track.links?.[key]} className="music__platform" aria-label={label} title={label}>
                    <span className="music__platform-icon" style={{ '--icon': `url(${icon})`, '--size': size }}>
                      <img src={icon} alt="" />
                    </span>
                  </ConfigLink>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}

export default MusicSection
