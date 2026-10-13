import HomeHeader from '../HomeHeader/HomeHeader'
import StreamVisual from '../StreamVisual/StreamVisual'
import NewsletterForm from '../NewsletterForm/NewsletterForm'
import './HomeContent.scss'

/**
 * Contenu de la homepage une fois la porte ouverte, sur le fond de couleur
 * uni. Il occupe tout l'écran, organisé en trois zones verticales :
 *
 *   1. en haut   : logo MAHJO + navigation   (HomeHeader)
 *   2. au centre : photo + bouton STREAM     (StreamVisual)
 *   3. en bas    : inscription newsletter    (NewsletterForm)
 *
 * Chaque zone porte la classe `hero-open__item` : c'est ce qui permet à
 * HeroPinned de les faire apparaître (et disparaître à la fermeture) l'une
 * après l'autre — voir REVEAL_ITEM_SELECTOR dans hooks/useHeroOpenSequence.js.
 *
 * @param onLogoClick  Transmise à HomeHeader (ferme la porte au clic sur le
 *                     logo). Absente dans la version statique reduced-motion.
 */
function HomeContent({ onLogoClick }) {
  return (
    <div className="home-content">
      <div className="home-content__zone home-content__zone--top hero-open__item">
        <HomeHeader onLogoClick={onLogoClick} />
      </div>

      <div className="home-content__zone home-content__zone--center hero-open__item">
        <StreamVisual />
      </div>

      <div className="home-content__zone home-content__zone--bottom hero-open__item">
        <NewsletterForm />
      </div>
    </div>
  )
}

export default HomeContent
