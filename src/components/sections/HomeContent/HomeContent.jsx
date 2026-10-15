import HomeHeader from '../HomeHeader/HomeHeader'
import StreamButton from '../StreamButton/StreamButton'
import NewsletterForm from '../NewsletterForm/NewsletterForm'
import SocialLinks from '../SocialLinks/SocialLinks'
import backdropPhoto from '../../../assets/images/home/background.jpg'
import './HomeContent.scss'

/**
 * Contenu de la homepage une fois la porte ouverte, sur le fond de couleur
 * du site, lui-même recouvert d'une photo (voir le fond ci-dessous). Il occupe
 * tout l'écran, organisé en trois zones :
 *
 *   1. logo MAHJO + navigation   (HomeHeader)
 *   2. bouton STREAM             (StreamButton)
 *   3. inscription newsletter    (NewsletterForm)
 *
 * Leur disposition dépend de l'écran : voir HomeContent.scss. S'y ajoutent les
 * icônes des réseaux sociaux, en haut à droite (SocialLinks).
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

        {/* Icônes des réseaux sociaux, en haut à droite (positionnées en
            absolu, voir HomeContent.scss). */}
        <div className="home-content__zone home-content__zone--social hero-open__item">
          <SocialLinks />
        </div>

        <div className="home-content__zone home-content__zone--center hero-open__item">
          <StreamButton />
        </div>

        <div className="home-content__zone home-content__zone--bottom hero-open__item">
          <NewsletterForm />
        </div>
      </div>
    </>
  )
}

export default HomeContent
