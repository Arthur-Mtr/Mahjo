import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'

import { reopenConsent } from '../../../consent/consent'
import { contactEmail } from '../../../data/contact'
import './SiteFooter.scss'

/**
 * Pied de page discret, tout en bas de la page d'accueil et de la page
 * "Mentions légales" : la mention de copyright, l'adresse de contact
 * (data/contact.js), les liens vers /mentions-legales et /confidentialite, et le lien « Cookies »
 * qui rouvre le bandeau de consentement.
 */
function SiteFooter() {
  const { t } = useTranslation()
  const year = new Date().getFullYear()

  return (
    <footer className="site-footer">
      <p className="site-footer__copy">© {year} MAHJO</p>
      <div className="site-footer__links">
        <a className="site-footer__link" href={`mailto:${contactEmail}`}>
          {t('footer.contact')} <span className="site-footer__email">{contactEmail}</span>
        </a>
        <Link className="site-footer__link" to="/mentions-legales">
          {t('footer.legal')}
        </Link>
        <Link className="site-footer__link" to="/confidentialite">
          {t('footer.privacy')}
        </Link>
        {/* Rouvre le bandeau de consentement : changer d'avis doit rester aussi simple que de choisir. */}
        <button type="button" className="site-footer__link site-footer__button" onClick={reopenConsent}>
          {t('footer.cookies')}
        </button>
      </div>
    </footer>
  )
}

export default SiteFooter
