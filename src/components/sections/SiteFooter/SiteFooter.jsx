import { Link } from 'react-router-dom'

import { contactEmail } from '../../../data/contact'
import './SiteFooter.scss'

/**
 * Pied de page discret, tout en bas de la page d'accueil et de la page
 * "Mentions légales" : la mention de copyright, l'adresse de contact
 * (data/contact.js) et le lien vers /mentions-legales.
 */
function SiteFooter() {
  const year = new Date().getFullYear()

  return (
    <footer className="site-footer">
      <p className="site-footer__copy">© {year} MAHJO</p>
      <div className="site-footer__links">
        <a className="site-footer__link" href={`mailto:${contactEmail}`}>
          Contact : <span className="site-footer__email">{contactEmail}</span>
        </a>
        <Link className="site-footer__link" to="/mentions-legales">
          Mentions légales
        </Link>
      </div>
    </footer>
  )
}

export default SiteFooter
