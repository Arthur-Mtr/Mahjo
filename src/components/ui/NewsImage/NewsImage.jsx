import './NewsImage.scss'

/**
 * Emplacement photo de la section News. Le cadre a toujours le format demandé
 * (`ratio`), avec ou sans image : tant qu'aucune image n'est fournie, un cadre
 * neutre affiche le texte `placeholder` ; quand elle arrive, elle remplit
 * exactement le même cadre (recadrée, jamais déformée) et rien ne bouge dans la
 * page.
 *
 * @param src          Adresse de l'image (voir data/news.js), ou vide pour le cadre neutre.
 * @param alt          Texte alternatif ('' si l'image est décorative).
 * @param ratio        Format du cadre, comme `aspect-ratio` en CSS : '16 / 9', '4 / 5'...
 * @param mobileRatio  Format sur téléphone (moins de 768 px), s'il doit différer : une photo très
 *                     horizontale y serait trop basse. Par défaut, le même que `ratio`.
 * @param position     Cadrage de l'image dans le cadre (`object-position` : '50% 50%', '50% 20%'...).
 * @param placeholder  Texte du cadre neutre.
 * @param className    Classe(s) CSS supplémentaires, pour que le composant parent le positionne ou l'anime.
 * @param ref          Accès à l'élément racine (animations).
 */
function NewsImage({ src, alt = '', ratio = '4 / 5', mobileRatio, position = '50% 50%', placeholder, className = '', ref }) {
  const classes = ['news-image', src ? '' : 'news-image--empty', className].filter(Boolean).join(' ')

  return (
    <div ref={ref} className={classes} style={{ '--ratio': ratio, '--ratio-mobile': mobileRatio ?? ratio, '--position': position }}>
      {src ? (
        <img className="news-image__img" src={src} alt={alt} />
      ) : (
        // Cadre vide : purement décoratif (comme les autres emplacements du site).
        <span className="news-image__placeholder" aria-hidden="true">
          {placeholder}
        </span>
      )}
    </div>
  )
}

export default NewsImage
