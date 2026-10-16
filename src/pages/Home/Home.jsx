import HeroPinned from '../../components/sections/HeroPinned/HeroPinned'
import AboutText from '../../components/sections/AboutText/AboutText'
import MusicSection from '../../components/sections/MusicSection/MusicSection'
import NewsSection from '../../components/sections/NewsSection/NewsSection'
import VideoInterlude from '../../components/sections/VideoInterlude/VideoInterlude'
import { interludes } from '../../data/interludes'

// Route "/" : l'unique page du site. Elle enchaîne, de haut en bas :
//   1. la homepage (HeroPinned) : photo plein écran, puis, une fois la porte
//      ouverte, le contenu (menu, STREAM, newsletter). Toute sa logique et son
//      animation vivent dans HeroPinned ;
//   2. la section "À propos" (AboutText), sur laquelle on défile depuis le
//      lien ABOUT du menu ;
//   3. la section "Musique" (MusicSection), à la suite, depuis le lien MUSIQUE ;
//   4. la section "News" (NewsSection), à la suite, depuis le lien NEWS.
// Entre les sections 2 et 3, puis 3 et 4, un interlude vidéo (VideoInterlude,
// contenu dans data/interludes.js).
// Tant que la porte est fermée, la page ne défile pas (voir HeroPinned.scss) :
// les sections 2 à 4 ne se découvrent qu'après l'ouverture.
function Home() {
  return (
    <main id="main-content">
      <HeroPinned />
      <AboutText />
      <VideoInterlude interlude={interludes.aboutToMusic} />
      <MusicSection />
      <VideoInterlude interlude={interludes.musicToNews} />
      <NewsSection />
    </main>
  )
}

export default Home
