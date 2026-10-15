import { Link } from 'react-router-dom'

/**
 * Lien dont la destination vient d'un fichier de configuration (voir
 * data/home.js), pour que l'activer ne demande jamais de toucher au
 * composant qui l'affiche. Trois cas selon `href` :
 *
 * - vide (`null`) : pas de destination pour l'instant. On rend un <a> sans
 *   `href` (donc non cliquable et hors parcours clavier), marqué
 *   `aria-disabled` pour que les lecteurs d'écran l'annoncent comme inactif
 *   — jamais un faux lien qui prétendrait fonctionner ;
 * - "#section" : section de la page courante. Un simple <a href> suffit : le
 *   défilement fluide est pris en charge par hooks/useLenis.js, ou par le
 *   navigateur si le scroll fluide est coupé (reduced-motion) ;
 * - "/chemin" : page interne, navigation React Router sans rechargement ;
 * - "https://..." : lien externe, ouvert dans un nouvel onglet.
 *
 * Toutes les autres props (className, onClick...) sont transmises telles
 * quelles à l'élément rendu.
 */
function ConfigLink({ href, children, ...props }) {
  if (!href) {
    return (
      <a role="link" aria-disabled="true" {...props}>
        {children}
      </a>
    )
  }

  if (href.startsWith('#')) {
    return (
      <a href={href} {...props}>
        {children}
      </a>
    )
  }

  if (href.startsWith('/')) {
    return (
      <Link to={href} {...props}>
        {children}
      </Link>
    )
  }

  return (
    <a href={href} target="_blank" rel="noopener noreferrer" {...props}>
      {children}
    </a>
  )
}

export default ConfigLink
