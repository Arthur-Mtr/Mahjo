import { useEffect } from 'react'
import { Link } from 'react-router-dom'

import SiteFooter from '../../components/sections/SiteFooter/SiteFooter'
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
 * Le site bloque le défilement tant que la porte de la homepage est fermée
 * (`data-hero-open` sur <html>, voir HeroPinned et hooks/useLenis.js). Cette
 * page n'a pas de porte : elle déclare donc le défilement actif tant qu'elle
 * est affichée.
 */
function LegalNotice() {
  useEffect(() => {
    const root = document.documentElement
    root.dataset.heroOpen = 'true'
    const previousTitle = document.title
    document.title = `${legalTitle} — MAHJO`
    return () => {
      delete root.dataset.heroOpen
      document.title = previousTitle
    }
  }, [])

  return (
    <div className="legal-page">
      <main id="main-content" className="legal">
        {/* Retour à l'accueil, porte déjà ouverte (voir HeroPinned, `startOpen`). */}
        <Link className="legal__back" to="/" state={{ startOpen: true }}>
          <span aria-hidden="true">←</span> Retour au site
        </Link>

        <article className="legal__content">
          <header className="legal__header">
            <h1 className="legal__title">{legalTitle}</h1>
            <p className="legal__updated">{legalUpdatedAt}</p>
          </header>

          {legalSections.map((section) => (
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
