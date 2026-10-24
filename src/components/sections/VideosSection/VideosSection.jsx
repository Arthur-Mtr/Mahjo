import VideoCarousel from '../../ui/VideoCarousel/VideoCarousel'
import { videos } from '../../../data/videos'
import './VideosSection.scss'

/**
 * Section "Vidéos", qui suit la section "Musique" sur la page unique du site (le lien
 * VIDEOS du menu y mène, d'où son `id="videos"`) : un carrousel de courtes vidéos
 * verticales (voir components/ui/VideoCarousel). Seule celle du centre joue. Le
 * contenu (vidéos, images fixes) est dans data/videos.js.
 *
 * Le titre "Vidéos" n'est pas affiché dans la page (les vidéos parlent d'elles-mêmes) ;
 * il reste dans le menu, et ici sous forme invisible, pour que la section garde un
 * nom pour les lecteurs d'écran.
 */
function VideosSection() {
  return (
    <section id="videos" className="videos" aria-labelledby="videos-title">
      <h2 id="videos-title" className="sr-only">
        Vidéos
      </h2>

      <VideoCarousel label="Vidéos" items={videos} />
    </section>
  )
}

export default VideosSection
