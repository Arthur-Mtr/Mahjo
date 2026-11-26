import { useState } from 'react'
import { useTranslation } from 'react-i18next'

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
 * qui est au centre : titre, bouton ÉCOUTER et liens vers les
 * plateformes. Le titre de la section est placé comme celui de "À propos".
 *
 * Le contenu (morceaux, pochettes, liens) est dans data/music.js. La musique ne
 * se lance jamais toute seule : le bouton ÉCOUTER mène vers l'adresse du
 * morceau.
 */
function MusicSection() {
  const { t } = useTranslation()
  const [activeIndex, setActiveIndex] = useState(0)
  const track = musicTracks[activeIndex] ?? musicTracks[0]
  // Un morceau sans titre est l'emplacement du prochain titre (voir data/music.js).
  const titleOf = (item) => item.title ?? t('music.newTitle')

  return (
    <section id="music" className="music" aria-labelledby="music-title">
      <SectionHeading id="music-title">
        {t('music.heading')}
      </SectionHeading>

      <div className="music__stage">
        <CoverflowCarousel
          label={t('music.carousel')}
          items={musicTracks.map((item) => ({ id: item.id, label: titleOf(item), cover: item.cover }))}
          onActiveChange={setActiveIndex}
        />
      </div>

      {/* Informations du morceau au centre. `key` : à chaque changement de
          morceau, le bloc est recréé et rejoue son apparition (voir le SCSS). */}
      <div key={track.id} className="music__info">
        <h3 className="music__track-title">{titleOf(track)}</h3>

        <div className="music__actions">
          <ConfigLink href={track.listen} className="music__listen">
            <svg className="music__listen-icon" viewBox="0 0 10 12" aria-hidden="true" focusable="false">
              <path d="M0 0 L10 6 L0 12 Z" fill="currentColor" />
            </svg>
            <span>{t('music.listen')}</span>
          </ConfigLink>

          <ul className="music__platforms" aria-label={t('music.listenOn')}>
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
    </section>
  )
}

export default MusicSection
