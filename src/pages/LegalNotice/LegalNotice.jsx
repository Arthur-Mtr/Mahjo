import { useEffect, useLayoutEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'

import LanguageSwitcher from '../../components/ui/LanguageSwitcher/LanguageSwitcher'
import SiteFooter from '../../components/sections/SiteFooter/SiteFooter'
import { currentLanguage } from '../../i18n'
import { legalSections, legalTitle, legalUpdatedAt } from '../../data/legal'
import './LegalNotice.scss'

// Un paragraphe est une liste de morceaux (voir data/legal.js) : texte
// normal, passage en gras, ou lien.
function renderSegment(segment, index) {
  if (typeof segment === 'string') return segment
  if (segment.bold) return <strong key={index}>{segment.bold}</strong>
  if (segment.href) {
    const external = segment.href.startsWith('http')
    return (
      <a key={index} href={segment.href} {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}>
        {segment.text}
      </a>
    )
  }
  return null
}

/**
 * Route "/mentions-legales" : page de texte simple, accessible depuis le
 * footer. Tout le contenu vient de data/legal.js.
 *
 * La même mise en page sert aussi à la politique de confidentialité (pages/PrivacyPolicy) : elle
 * lui passe son propre contenu (data/privacy.js) par les props `title`, `updatedAt` et `sections`.
 * Sans props, c'est la page « Mentions légales ».
 *
 * Le texte juridique n'est écrit qu'en français : il n'est volontairement pas traduit (une
 * traduction juridique approximative serait pire que pas de traduction, et elle doit être
 * validée). Quand le site est en anglais, un court message l'indique, et le texte est marqué
 * `lang="fr"` pour les lecteurs d'écran. Le reste de la page (lien de retour, pied de page,
 * sélecteur de langue) suit la langue du visiteur.
 *
 * Le site bloque le défilement tant que la porte de la homepage est fermée
 * (`data-hero-open` sur <html>, voir HeroPinned et hooks/useLenis.js). Cette
 * page n'a pas de porte : elle déclare donc le défilement actif tant qu'elle
 * est affichée.
 */
function LegalNotice({ title = legalTitle, updatedAt = legalUpdatedAt, sections = legalSections }) {
  const { t, i18n } = useTranslation()
  const isFrench = currentLanguage(i18n) === 'fr'

  // Défilement actif tant que la page est affichée. C'est un effet « layout » (et non un useEffect) pour
  // une raison d'ordre : en revenant à l'accueil, HeroPinned pose son propre `data-hero-open` dans un effet
  // layout de la nouvelle page ; le retrait de celui-ci doit donc avoir lieu AVANT (effets layout de la
  // page qui part), et non après comme le ferait un useEffect, qui effacerait alors celui de l'accueil et
  // laisserait la page bloquée.
  useLayoutEffect(() => {
    const root = document.documentElement
    root.dataset.heroOpen = 'true'
    return () => {
      delete root.dataset.heroOpen
    }
  }, [])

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
        {/* Retour à l'accueil, porte déjà ouverte (voir HeroPinned, `startOpen`). */}
        <div className="legal__top">
          <Link className="legal__back" to="/" state={{ startOpen: true }}>
            <span aria-hidden="true">←</span> {t('legal.back')}
          </Link>
          <LanguageSwitcher />
        </div>

        {!isFrench && (
          <p className="legal__notice" role="note">
            {t('legal.frenchOnly')}
          </p>
        )}

        <article className="legal__content" lang="fr">
          <header className="legal__header">
            <h1 className="legal__title">{title}</h1>
            <p className="legal__updated">{updatedAt}</p>
          </header>

          {sections.map((section) => (
            <section key={section.title} className="legal__section">
              <h2 className="legal__section-title">{section.title}</h2>
              {section.blocks.map((block, i) =>
                block.list ? (
                  <ul key={i} className="legal__list">
                    {block.list.map((item, j) => (
                      <li key={j}>{item.map(renderSegment)}</li>
                    ))}
                  </ul>
                ) : (
                  <p key={i}>{block.p.map(renderSegment)}</p>
                ),
              )}
            </section>
          ))}
        </article>
      </main>
      <SiteFooter />
    </div>
  )
}

export default LegalNotice
