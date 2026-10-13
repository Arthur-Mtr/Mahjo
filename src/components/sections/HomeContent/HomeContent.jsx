import HomeHeader from '../HomeHeader/HomeHeader'
import StreamVisual from '../StreamVisual/StreamVisual'
import NewsletterForm from '../NewsletterForm/NewsletterForm'
import backdropPhoto from '../../../assets/images/home/background.jpg'
import './HomeContent.scss'

/**
 * Contenu de la homepage une fois la porte ouverte, sur le fond de couleur
 * du site, lui-même recouvert d'une photo (voir le fond ci-dessous). Il occupe tout l'écran, organisé en trois zones verticales :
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
    <>
      {/* Photo de fond, derrière les trois zones : elle apparaît avec elles
          une fois la porte ouverte (d'où `hero-open__item`, qui la fait
          entrer en premier). Le dégradé de la couleur du site la fond dans le
          rouge vers le bas, là où se trouve la newsletter. Purement
          décoratif. */}
      <div className="home-content__backdrop hero-open__item" aria-hidden="true">
        <img className="home-content__backdrop-img" src={backdropPhoto} alt="" />
      </div>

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
    </>
  )
}

export default HomeContent
