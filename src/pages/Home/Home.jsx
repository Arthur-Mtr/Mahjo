import HeroPinned from '../../components/sections/HeroPinned/HeroPinned'
import NewsSection from '../../components/sections/NewsSection/NewsSection'
import AboutText from '../../components/sections/AboutText/AboutText'
import MusicSection from '../../components/sections/MusicSection/MusicSection'
import VideosSection from '../../components/sections/VideosSection/VideosSection'
import ClipsSection from '../../components/sections/ClipsSection/ClipsSection'
import ShopSection from '../../components/sections/ShopSection/ShopSection'
import './Home.scss'

// Route "/" : l'unique page du site. Elle enchaîne, de haut en bas :
//   1. la homepage (HeroPinned) : photo plein écran, puis, une fois la porte
//      ouverte, le contenu (menu, STREAM, newsletter). Toute sa logique et son
//      animation vivent dans HeroPinned ;
//   2. la section "News" (NewsSection), la première qu'on découvre en défilant,
//      depuis le lien NEWS ;
//   3. la section "À propos" (AboutText), à la suite, depuis le lien ABOUT ;
//   4. la section "Musique" (MusicSection), depuis le lien MUSIQUE ;
//   5. la section "Vidéos" (VideosSection), depuis le lien VIDEOS ;
//   6. la section "Clips" (ClipsSection), juste dessous : les clips entiers ;
//   7. la section "Shop" (ShopSection), la dernière, depuis le lien SHOP.
// Tant que la porte est fermée, la page ne défile pas (voir HeroPinned.scss) :
// les sections 2 à 7 ne se découvrent qu'après l'ouverture.
function Home() {
  return (
    <main id="main-content">
      <HeroPinned />
      {/* Les sections reposent sur un dégradé commun, du bordeaux au noir (voir Home.scss). */}
      <div className="page-flow">
        <NewsSection />
        <AboutText />
        <MusicSection />
        <VideosSection />
        <ClipsSection />
        <ShopSection />
      </div>
    </main>
  )
}

export default Home
