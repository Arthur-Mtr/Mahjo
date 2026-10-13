import ConfigLink from '../../ui/ConfigLink/ConfigLink'
import { homeNav } from '../../../data/home'
import './HomeHeader.scss'

/**
 * Zone supérieure de la homepage ouverte : le logo MAHJO centré, plus présent
 * que tout le reste, et sous lui la navigation horizontale (liste dans
 * data/home.js).
 *
 * @param onLogoClick  Appelée au clic sur le logo : referme la porte pour
 *                     revenir à la photo de départ. Si absente (version
 *                     statique prefers-reduced-motion, où la porte n'existe
 *                     pas), le logo n'est qu'un titre, sans action.
 */
function HomeHeader({ onLogoClick }) {
  return (
    <header className="home-header">
      {/* Le logo est le titre principal de la page (h1). Le <button> à
          l'intérieur reste le seul élément interactif : un h1 ne doit pas
          lui-même être cliquable. */}
      <h1 className="home-header__logo">
        {onLogoClick ? (
          <button type="button" onClick={onLogoClick} aria-label="MAHJO, revenir à la photo d'accueil">
            MAHJO
          </button>
        ) : (
          'MAHJO'
        )}
      </h1>

      <nav className="home-header__nav" aria-label="Navigation principale">
        <ul>
          {homeNav.map((item) => (
            <li key={item.label}>
              <ConfigLink href={item.href} className="home-header__link">
                {item.label}
              </ConfigLink>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  )
}

export default HomeHeader
