import { useEffect, useLayoutEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useSearchParams } from 'react-router-dom'

import LanguageSwitcher from '../../components/ui/LanguageSwitcher/LanguageSwitcher'
import SiteFooter from '../../components/sections/SiteFooter/SiteFooter'
import { LANGUAGES, STORAGE_KEY } from '../../i18n'
import '../LegalNotice/LegalNotice.scss' // mêmes fond, colonne de texte et lien de retour
import './NewsletterConfirmation.scss'

/** Le visiteur a-t-il déjà choisi sa langue lui-même (sélecteur FR / EN) ? */
function hasChosenLanguage() {
  try {
    return Boolean(window.localStorage.getItem(STORAGE_KEY))
  } catch {
    return false
  }
}

/**
 * Route "/newsletter/confirmation" : la page où Brevo renvoie le visiteur après un clic sur le lien de
 * l'e-mail de confirmation (voir api/subscribe.js, `redirectionUrl`). Elle ne fait que remercier : elle
 * ne déclenche AUCUNE inscription, et ne lit rien de l'adresse de l'URL, sauf `?lang=fr|en`.
 *
 * Langue : le choix du visiteur (sélecteur) passe avant tout ; sinon on suit la langue de la page
 * d'où il s'est inscrit (`?lang=`), puis celle de son navigateur. Ce `?lang=` n'est pas mémorisé.
 * La page n'a pas à être indexée par les moteurs de recherche.
 */
function NewsletterConfirmation() {
  const { t, i18n } = useTranslation()
  const [searchParams] = useSearchParams()
  const requestedLanguage = searchParams.get('lang')

  useEffect(() => {
    if (LANGUAGES.includes(requestedLanguage) && !hasChosenLanguage()) i18n.changeLanguage(requestedLanguage)
  }, [requestedLanguage, i18n])

  // Même défilement que les mentions légales : pas de porte d'accueil sur cette page. Effet « layout »
  // pour que son retrait passe avant le signal que l'accueil pose en y revenant (voir LegalNotice).
  useLayoutEffect(() => {
    const root = document.documentElement
    root.dataset.heroOpen = 'true'
    return () => {
      delete root.dataset.heroOpen
    }
  }, [])

  useEffect(() => {
    const robots = document.createElement('meta')
    robots.name = 'robots'
    robots.content = 'noindex'
    document.head.appendChild(robots)
    return () => robots.remove()
  }, [])

  const title = t('newsletterConfirmation.title')
  useEffect(() => {
    const previousTitle = document.title
    document.title = `${title} — MAHJO`
    return () => {
      document.title = previousTitle
    }
  }, [title])

  return (
    <div className="legal-page">
      <main id="main-content" className="legal">
        <div className="legal__top">
          <Link className="legal__back" to="/" state={{ startOpen: true }}>
            <span aria-hidden="true">←</span> {t('legal.back')}
          </Link>
          <LanguageSwitcher />
        </div>

        <section className="legal__content newsletter-confirmation">
          <h1 className="legal__title">{title}</h1>
          <p className="newsletter-confirmation__text">{t('newsletterConfirmation.text')}</p>
          <Link className="newsletter-confirmation__cta" to="/" state={{ startOpen: true }}>
            {t('legal.back')}
          </Link>
        </section>
      </main>
      <SiteFooter />
    </div>
  )
}

export default NewsletterConfirmation
