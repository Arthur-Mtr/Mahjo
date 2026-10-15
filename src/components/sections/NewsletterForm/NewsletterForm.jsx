import { useRef, useState } from 'react'

import ConfigLink from '../../ui/ConfigLink/ConfigLink'
import { newsletter } from '../../../data/home'
import { subscribeToNewsletter } from '../../../services/newsletter'
import './NewsletterForm.scss'

// Format minimal "quelquechose@domaine.extension". Volontairement simple :
// la vraie vérification d'une adresse se fait côté service d'emailing.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

// Messages affichés selon la réponse de services/newsletter.js. Le message
// "unavailable" est celui qu'on voit tant qu'aucun service n'est connecté :
// il est volontairement neutre, jamais présenté comme une réussite.
const STATUS_MESSAGES = {
  success: 'Merci, votre inscription est bien enregistrée.',
  unavailable: "L'inscription à la newsletter n'est pas encore disponible. Revenez bientôt.",
  error: "Une erreur est survenue, votre inscription n'a pas pu être enregistrée. Veuillez réessayer.",
}

/**
 * Petite carte d'inscription à la newsletter de la homepage : un titre, le
 * champ e-mail avec son bouton, et le consentement sur une seule ligne avec le
 * lien de confidentialité.
 *
 * Fonctionnement :
 * 1. À la soumission, on valide côté navigateur l'adresse e-mail et la case
 *    de consentement, et on affiche l'erreur sous le champ concerné.
 * 2. Si tout est valide, on appelle `subscribeToNewsletter` (services/
 *    newsletter.js — le seul fichier à modifier pour brancher un vrai
 *    service d'emailing) et on affiche un message selon son statut.
 *
 * Aucun service n'est connecté pour l'instant : le statut est donc toujours
 * "unavailable", et le formulaire le dit honnêtement au lieu de simuler un
 * succès.
 */
function NewsletterForm() {
  const [email, setEmail] = useState('')
  const [consent, setConsent] = useState(false)
  const [errors, setErrors] = useState({}) // { email?: string, consent?: string }
  const [status, setStatus] = useState('idle') // 'idle' | 'submitting' | 'success' | 'unavailable' | 'error'
  const emailRef = useRef(null)
  const consentRef = useRef(null)

  const validate = () => {
    const next = {}
    const trimmed = email.trim()
    if (!trimmed) next.email = 'Veuillez saisir votre adresse e-mail.'
    else if (!EMAIL_PATTERN.test(trimmed)) next.email = "Cette adresse e-mail ne semble pas valide."
    if (!consent) next.consent = 'Veuillez accepter de recevoir la newsletter pour vous inscrire.'
    return next
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setStatus('idle')

    const nextErrors = validate()
    setErrors(nextErrors)
    if (nextErrors.email) return emailRef.current?.focus()
    if (nextErrors.consent) return consentRef.current?.focus()

    setStatus('submitting')
    try {
      const result = await subscribeToNewsletter(email.trim())
      setStatus(result.status)
    } catch {
      setStatus('error')
    }
  }

  const statusMessage = STATUS_MESSAGES[status]

  return (
    // noValidate : on affiche nos propres messages (en français, intégrés au
    // design) plutôt que les bulles natives du navigateur.
    <form className="newsletter" onSubmit={handleSubmit} noValidate aria-label="Inscription à la newsletter">
      <p className="newsletter__intro">Newsletter</p>

      <div className="newsletter__row">
        <label className="sr-only" htmlFor="newsletter-email">
          Adresse e-mail
        </label>
        <input
          ref={emailRef}
          id="newsletter-email"
          className="newsletter__input"
          type="email"
          name="email"
          autoComplete="email"
          placeholder="Votre adresse e-mail"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? 'newsletter-email-error' : undefined}
        />
        <button
          type="submit"
          className="newsletter__submit"
          aria-label="S'inscrire à la newsletter"
          disabled={status === 'submitting'}
        >
          <svg viewBox="0 0 24 12" aria-hidden="true" focusable="false">
            <path d="M0 6 H22 M17 1 L22 6 L17 11" fill="none" stroke="currentColor" strokeWidth="1.2" />
          </svg>
        </button>
      </div>
      {errors.email && (
        <p id="newsletter-email-error" className="newsletter__error">
          {errors.email}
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
          <span>J'accepte de recevoir la newsletter</span>
        </label>

        <ConfigLink href={newsletter.privacyHref} className="newsletter__privacy">
          Confidentialité
        </ConfigLink>
      </div>
      {errors.consent && (
        <p id="newsletter-consent-error" className="newsletter__error">
          {errors.consent}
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
