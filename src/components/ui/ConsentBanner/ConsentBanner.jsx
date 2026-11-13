import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'

import { setMediaConsent, useConsent } from '../../../consent/consent'
import './ConsentBanner.scss'

/**
 * Bandeau de consentement, fixé en bas de l'écran : il demande l'accord du visiteur pour le
 * chargement automatique des clips YouTube (voir consent/consent.js). « Refuser » et « Accepter »
 * sont deux boutons identiques (même taille, même style) : refuser est aussi simple qu'accepter.
 * Ce n'est pas une fenêtre modale : le visiteur peut continuer à parcourir le site sans répondre.
 *
 * Il s'affiche tant qu'aucun choix n'est enregistré, et revient à la demande (lien « Cookies »
 * du pied de page). Dans ce cas, le focus clavier y est déplacé, pour qu'il soit atteint.
 */
function ConsentBanner() {
  const { t } = useTranslation()
  const { media, bannerOpen } = useConsent()
  const bannerRef = useRef(null)
  // Un choix existe déjà : si le bandeau est ouvert, c'est que le visiteur l'a demandé.
  const requested = bannerOpen && media !== null

  useEffect(() => {
    if (requested) bannerRef.current?.focus()
  }, [requested])

  if (!bannerOpen) return null

  return (
    <section ref={bannerRef} className="consent" aria-labelledby="consent-title" tabIndex={-1}>
      <h2 id="consent-title" className="consent__title">
        {t('consent.title')}
      </h2>
      <p className="consent__text">{t('consent.text')}</p>
      <div className="consent__actions">
        <button type="button" className="consent__button" onClick={() => setMediaConsent(false)}>
          {t('consent.refuse')}
        </button>
        <button type="button" className="consent__button" onClick={() => setMediaConsent(true)}>
          {t('consent.accept')}
        </button>
      </div>
    </section>
  )
}

export default ConsentBanner
