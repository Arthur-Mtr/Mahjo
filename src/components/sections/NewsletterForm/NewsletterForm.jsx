import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import ConfigLink from '../../ui/ConfigLink/ConfigLink'
import { currentLanguage } from '../../../i18n'
import { newsletter } from '../../../data/home'
import { subscribeToNewsletter } from '../../../services/newsletter'
import './NewsletterForm.scss'

// Format minimal "quelquechose@domaine.extension". Volontairement simple :
// la vraie vérification d'une adresse se fait côté service d'emailing.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

// Les messages (erreurs de saisie et réponse de services/newsletter.js) sont des clés de
// traduction (`newsletter.errors.*`, `newsletter.status.*`) : on garde la clé dans l'état et on la
// traduit à l'affichage, pour qu'un message déjà affiché suive un changement de langue.
// `accepted` est une réponse volontairement neutre (« si votre demande peut être traitée, vous
// recevrez un e-mail ») : elle ne dit jamais si l'adresse était déjà connue.
const STATUS_KEYS = ['submitting', 'accepted', 'tooMany', 'unavailable', 'error']

/**
 * Petite carte d'inscription à la newsletter de la homepage : un titre, le
 * champ e-mail avec son bouton, et le consentement sur une seule ligne avec le
 * lien de confidentialité.
 *
 * Fonctionnement :
 * 1. À la soumission, on valide côté navigateur l'adresse e-mail et la case
 *    de consentement, et on affiche l'erreur sous le champ concerné.
 * 2. Si tout est valide, on appelle `subscribeToNewsletter` (services/
 *    newsletter.js), qui contacte la fonction serveur api/subscribe.js (double opt-in
 *    Brevo), et on affiche un message selon son statut. Un envoi déjà en cours bloque
 *    toute nouvelle soumission.
 *
 * Contre les robots : un champ piège invisible (`newsletter__trap`, que seul un robot remplit) et le
 * temps passé sur le formulaire sont transmis à la fonction serveur.
 */
function NewsletterForm() {
  const { t, i18n } = useTranslation()
  const openedAt = useRef(null) // quand le formulaire s'est affiché (voir « elapsed »)
  const [trap, setTrap] = useState('') // champ piège : doit rester vide
  const [email, setEmail] = useState('')
  const [consent, setConsent] = useState(false)
  const [errors, setErrors] = useState({}) // { email?: clé, consent?: clé } (voir newsletter.errors)
  const [status, setStatus] = useState('idle') // 'idle' | 'submitting' | 'success' | 'unavailable' | 'error'
  useEffect(() => {
    openedAt.current = Date.now()
  }, [])
  const emailRef = useRef(null)
  const consentRef = useRef(null)

  const validate = () => {
    const next = {}
    const trimmed = email.trim()
    if (!trimmed) next.email = 'emailRequired'
    else if (!EMAIL_PATTERN.test(trimmed)) next.email = 'emailInvalid'
    if (!consent) next.consent = 'consentRequired'
    return next
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (status === 'submitting') return // pas de double envoi
    setStatus('idle')

    const nextErrors = validate()
    setErrors(nextErrors)
    if (nextErrors.email) return emailRef.current?.focus()
    if (nextErrors.consent) return consentRef.current?.focus()

    setStatus('submitting')
    try {
      const result = await subscribeToNewsletter({
        email: email.trim(),
        language: currentLanguage(i18n),
        honeypot: trap,
        elapsed: openedAt.current === null ? 0 : Date.now() - openedAt.current,
      })
      setStatus(result.status)
      if (result.status === 'accepted') {
        // Demande prise en compte : on vide le formulaire, pour ne pas renvoyer la même demande.
        setEmail('')
        setConsent(false)
      }
    } catch {
      setStatus('error')
    }
  }

  const statusMessage = STATUS_KEYS.includes(status) ? t(`newsletter.status.${status}`) : ''

  return (
    // noValidate : on affiche nos propres messages (dans la langue du site, intégrés au
    // design) plutôt que les bulles natives du navigateur.
    <form className="newsletter" onSubmit={handleSubmit} noValidate aria-label={t('newsletter.form')}>
      <p className="newsletter__intro">{t('newsletter.title')}</p>

      {/* Champ piège : invisible et ignoré des lecteurs d'écran et du clavier (`inert`, `aria-hidden`),
          mais présent pour les robots, qui remplissent tous les champs. Un visiteur ne le voit jamais. */}
      <div className="sr-only" aria-hidden="true" inert>
        <label>
          Leave this field empty
          <input
            type="text"
            name="extra_note"
            tabIndex={-1}
            autoComplete="off"
            value={trap}
            onChange={(event) => setTrap(event.target.value)}
          />
        </label>
      </div>

      <div className="newsletter__row">
        <label className="sr-only" htmlFor="newsletter-email">
          {t('newsletter.emailLabel')}
        </label>
        <input
          ref={emailRef}
          id="newsletter-email"
          className="newsletter__input"
          type="email"
          name="email"
          autoComplete="email"
          placeholder={t('newsletter.emailPlaceholder')}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? 'newsletter-email-error' : undefined}
        />
        <button
          type="submit"
          className="newsletter__submit"
          aria-label={t('newsletter.submit')}
          disabled={status === 'submitting'}
        >
          <svg viewBox="0 0 24 12" aria-hidden="true" focusable="false">
            <path d="M0 6 H22 M17 1 L22 6 L17 11" fill="none" stroke="currentColor" strokeWidth="1.2" />
          </svg>
        </button>
      </div>
      {errors.email && (
        <p id="newsletter-email-error" className="newsletter__error">
          {t(`newsletter.errors.${errors.email}`)}
        </p>
      )}

      {/* Consentement et lien de confidentialité sur une seule ligne : la
          carte reste courte. */}
      <div className="newsletter__legal">
        <label className="newsletter__consent">
          <input
            ref={consentRef}
            type="checkbox"
            name="consent"
            checked={consent}
            onChange={(event) => setConsent(event.target.checked)}
            aria-invalid={Boolean(errors.consent)}
            aria-describedby={errors.consent ? 'newsletter-consent-error' : undefined}
          />
          <span>{t('newsletter.consent')}</span>
        </label>

        <ConfigLink href={newsletter.privacyHref} className="newsletter__privacy">
          {t('newsletter.privacy')}
        </ConfigLink>
      </div>
      {errors.consent && (
        <p id="newsletter-consent-error" className="newsletter__error">
          {t(`newsletter.errors.${errors.consent}`)}
        </p>
      )}

      {/* Région "live" toujours présente dans le DOM : les lecteurs d'écran
          annoncent le message dès qu'il apparaît. */}
      <p className="newsletter__status" role="status">
        {statusMessage}
      </p>
    </form>
  )
}

export default NewsletterForm
