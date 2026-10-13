import { Link } from 'react-router-dom'
import './PageMenu.scss'

/**
 * Petit menu en haut à gauche des pages secondaires (About...), à la place du
 * logo : pour l'instant une seule entrée, "HOME", qui ramène à l'accueil. À
 * placer dans la section de la photo qu'il surmonte, dont il suit le défilement
 * (voir PageMenu.scss).
 *
 * `state={{ startOpen: true }}` : on retrouve l'accueil directement porte
 * ouverte (voir HeroPinned), sans avoir à recliquer sur le "+".
 */
function PageMenu() {
  return (
    <nav className="page-menu" aria-label="Menu">
      <ul>
        <li>
          <Link to="/" state={{ startOpen: true }} className="page-menu__link">
            HOME
          </Link>
        </li>
      </ul>
    </nav>
  )
}

export default PageMenu
