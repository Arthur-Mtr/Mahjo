import './SectionHeading.scss'

/**
 * Titre d'une section de la page (À propos, Musique, News) : un petit numéro en
 * italique au-dessus, et un filet fin qui part du titre et file jusqu'au bord
 * de la marge. Le numéro et le filet sont décoratifs : seul le titre est lu par
 * les lecteurs d'écran.
 *
 * @param id        Identifiant du titre (pour `aria-labelledby` de la section).
 * @param index     Numéro affiché au-dessus ('01', '02'...).
 * @param align     'left' (par défaut) : titre à gauche, filet à sa droite ;
 *                  'center' : titre au milieu, un filet de chaque côté.
 * @param children  Le texte du titre.
 */
function SectionHeading({ id, index, align = 'left', children }) {
  const centered = align === 'center'

  return (
    <div className={centered ? 'section-heading section-heading--center' : 'section-heading'}>
      <span className="section-heading__index" aria-hidden="true">
        {index}
      </span>

      <div className="section-heading__row">
        {centered && <span className="section-heading__rule" aria-hidden="true" />}
        <h2 id={id} className="section-heading__title">
          {children}
        </h2>
        <span className="section-heading__rule" aria-hidden="true" />
      </div>
    </div>
  )
}

export default SectionHeading
