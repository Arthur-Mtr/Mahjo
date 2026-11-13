import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'

import HeroPinned from '../../components/sections/HeroPinned/HeroPinned'
import NewsSection from '../../components/sections/NewsSection/NewsSection'
import AboutText from '../../components/sections/AboutText/AboutText'
import MusicSection from '../../components/sections/MusicSection/MusicSection'
import ClipsSection from '../../components/sections/ClipsSection/ClipsSection'
import ShopSection from '../../components/sections/ShopSection/ShopSection'
import SiteFooter from '../../components/sections/SiteFooter/SiteFooter'
import { shopEnabled } from '../../data/shop'
import './Home.scss'

// Route "/" : l'unique page du site. Elle enchaîne, de haut en bas :
//   1. la homepage (HeroPinned) : photo plein écran, puis, une fois la porte
//      ouverte, le contenu (menu, STREAM, newsletter). Toute sa logique et son
//      animation vivent dans HeroPinned ;
//   2. la section "News" (NewsSection), la première qu'on découvre en défilant,
//      depuis le lien NEWS ;
//   3. la section "À propos" (AboutText), à la suite, depuis le lien ABOUT ;
//   4. la section "Musique" (MusicSection), depuis le lien MUSIQUE ;
//   5. la section "Shop" (ShopSection), depuis le lien SHOP. Elle n'est affichée
//      que si `shopEnabled` vaut `true` (voir data/shop.js) ;
//   6. la section "Clips" (ClipsSection), la dernière : les clips entiers ;
//   7. le pied de page (SiteFooter) : l'adresse de contact et le lien vers
//      les mentions légales.
// Tant que la porte est fermée, la page ne défile pas (voir HeroPinned.scss) :
// les sections 2 à 6 ne se découvrent qu'après l'ouverture.
function Home() {
  const { t, i18n } = useTranslation()

  // Titre de l'onglet et description de la page dans la langue en cours. Attention : ce sont
  // des mises à jour faites par le navigateur, après le chargement. Les moteurs de recherche et
  // les réseaux sociaux lisent le HTML de départ (index.html), qui reste en français : le site n'a
  // qu'une seule adresse pour les deux langues.
  useEffect(() => {
    document.title = t('meta.title')
    document.querySelector('meta[name="description"]')?.setAttribute('content', t('meta.description'))
  }, [t, i18n.language])

  return (
    <main id="main-content">
      {/* Le titre principal de la page : masqué à l'écran, mais présent dès le chargement
          (avant l'ouverture de la porte, le logo n'est pas encore affiché). Lu par les
          moteurs de recherche et les lecteurs d'écran. */}
      <h1 className="sr-only">MAHJO</h1>
      <HeroPinned />
      {/* Les sections reposent sur un dégradé commun, du bordeaux au noir (voir Home.scss).
          Sans le Shop, la page est plus courte : le dégradé a ses propres étapes. */}
      <div className={shopEnabled ? 'page-flow' : 'page-flow page-flow--no-shop'}>
        <NewsSection />
        <AboutText />
        <MusicSection />
        {shopEnabled && <ShopSection />}
        <ClipsSection />
        <SiteFooter />
      </div>
    </main>
  )
}

export default Home
