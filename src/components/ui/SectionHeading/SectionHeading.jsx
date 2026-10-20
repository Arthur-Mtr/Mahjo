import './SectionHeading.scss'

/**
 * Titre d'une section de la page (À propos, Musique, Vidéos, News) : le titre, et un
 * filet fin qui part de lui et file jusqu'au bord de la marge. Le filet est
 * décoratif : seul le titre est lu par les lecteurs d'écran.
 *
 * @param id        Identifiant du titre (pour `aria-labelledby` de la section).
 * @param align     'left' (par défaut) : titre à gauche, filet à sa droite ;
 *                  'center' : titre au milieu, un filet de chaque côté.
 * @param children  Le texte du titre.
 */
function SectionHeading({ id, align = 'left', children }) {
  const centered = align === 'center'

  return (
    <div className={centered ? 'section-heading section-heading--center' : 'section-heading'}>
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
