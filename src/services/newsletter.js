// Point unique de connexion de la newsletter : appelle la fonction serveur /api/subscribe
// (voir api/subscribe.js), qui parle à Brevo. Le navigateur ne contacte JAMAIS Brevo, et aucune
// clé ne passe par ici.
//
// `subscribeToNewsletter` retourne toujours un statut, jamais d'exception :
//   - { status: 'accepted' }     demande prise en compte : un e-mail de confirmation va être envoyé
//                                (réponse neutre, aussi pour une adresse déjà connue : on ne dit
//                                jamais si une adresse figure déjà dans la liste) ;
//   - { status: 'tooMany' }      trop de tentatives ;
//   - { status: 'unavailable' }  service indisponible ou non configuré (y compris en développement
//                                local, où `npm run dev` ne sert pas /api : voir docs/newsletter-brevo.md) ;
//   - { status: 'error' }        problème technique.
// NewsletterForm traduit ces statuts en messages (clés `newsletter.status.*`).

const ENDPOINT = '/api/subscribe'
const TIMEOUT_MS = 15000

/**
 * @param email      L'adresse saisie (déjà validée par le formulaire).
 * @param language   'fr' | 'en' : langue de la page de retour après confirmation.
 * @param honeypot   Valeur du champ piège invisible (doit rester vide pour un visiteur humain).
 * @param elapsed    Temps passé sur le formulaire avant l'envoi, en millisecondes.
 */
export async function subscribeToNewsletter({ email, language, honeypot, elapsed }) {
  // AbortController + minuteur plutôt qu'AbortSignal.timeout : ce dernier manque aux anciens navigateurs
  // (iOS 15 et avant), où le formulaire échouerait à chaque fois.
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  try {
    const response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      // `consent: true` : le formulaire n'appelle ce service que si la case est cochée.
      body: JSON.stringify({ email, consent: true, language, extraNote: honeypot, elapsed }),
      signal: controller.signal,
    })

    // Une réponse qui n'est pas du JSON (pas de fonction serveur à cette adresse) = service absent.
    const result = await response.json().catch(() => null)
    if (!result || typeof result.status !== 'string') return { status: 'unavailable' }

    if (response.ok && result.status === 'accepted') return { status: 'accepted' }
    if (response.status === 429 || result.status === 'tooMany') return { status: 'tooMany' }
    if (response.status === 503 || result.status === 'unavailable') return { status: 'unavailable' }
    return { status: 'error' }
  } catch {
    return { status: 'error' } // réseau coupé, délai dépassé...
  } finally {
    clearTimeout(timer)
  }
}
