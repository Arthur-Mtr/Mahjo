// Fonction serveur Vercel : inscription à la newsletter via le double opt-in de Brevo.
//
//   Visiteur → formulaire React → POST /api/subscribe → API Brevo → e-mail de confirmation
//   → clic du visiteur → Brevo ajoute le contact à la liste → /newsletter/confirmation.
//
// Brevo gère SEUL le lien de confirmation, l'envoi de l'e-mail et l'ajout à la liste : ce fichier
// ne fait que demander l'envoi (POST /v3/contacts/doubleOptinConfirmation), après quelques
// vérifications. Le modèle d'e-mail (identifiant dans BREVO_DOI_TEMPLATE_ID) doit contenir le lien
// {{ params.DOIurl }}.
//
// Variables d'environnement (SERVEUR uniquement, jamais préfixées VITE_) :
//   - BREVO_API_KEY           (obligatoire) clé API Brevo ;
//   - BREVO_DOI_TEMPLATE_ID   (obligatoire) identifiant numérique du modèle de confirmation ;
//   - SITE_URL                (facultatif)  adresse du site, pour la page de retour du double opt-in.
//                                           Par défaut : https://www.mahjomusic.com. Elle s'AJOUTE aux origines
//                                           autorisées : le site officiel reste toujours autorisé ;
//   - ALLOWED_ORIGINS         (facultatif)  autres origines autorisées, séparées par des virgules
//                                           (par ex. http://localhost:3000 pour un essai avec `vercel dev`).
// Si l'une des deux premières manque, la fonction répond « indisponible » SANS contacter Brevo.
//
// Réponses JSON : { status } avec status = 'accepted' | 'invalid' | 'unavailable' | 'tooMany' |
// 'error'. Le visiteur ne reçoit jamais le détail d'une erreur Brevo, et ne peut pas savoir si une
// adresse est déjà connue : « accepted » est la réponse neutre dans tous les cas où rien n'est refusé.
// Voir docs/newsletter-brevo.md pour le détail et la procédure de test.

const BREVO_API = 'https://api.brevo.com/v3'
const LIST_ID = 3 // liste « Newsletter MAHJO »
const DEFAULT_SITE_URL = 'https://www.mahjomusic.com'
const LANGUAGES = ['fr', 'en']

const TIMEOUT_MS = 4000 // délai maximal d'un appel à Brevo (il y en a deux de suite : le total reste sous les 10 s d'une fonction Vercel)
const MAX_CONTENT_LENGTH = 2048 // octets : une demande normale en fait ~150
const MAX_EMAIL_LENGTH = 254
const MIN_FILL_MS = 1500 // en dessous, le formulaire a été rempli trop vite pour un humain

// Même format minimal que le formulaire : la vraie vérification d'une adresse se fait côté Brevo.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/** Journal sans donnée personnelle : jamais d'adresse e-mail, jamais de clé, seulement des codes. */
function log(event, details = {}) {
  console.error(JSON.stringify({ scope: 'newsletter', event, ...details }))
}

function reply(res, httpStatus, status, extra = {}) {
  return res.status(httpStatus).json({ status, ...extra })
}

/** Adresse du site, sans « / » final : sert à construire la page de retour du double opt-in. */
function siteUrl(env) {
  try {
    return new URL(env.SITE_URL || DEFAULT_SITE_URL).origin
  } catch {
    return DEFAULT_SITE_URL
  }
}

/** L'origine d'une adresse, avec et sans « www » : https://www.exemple.fr → [https://www.exemple.fr, https://exemple.fr]. */
function withAndWithoutWww(url) {
  const { protocol, hostname, origin } = new URL(url)
  return [origin, `${protocol}//${hostname.startsWith('www.') ? hostname.slice(4) : `www.${hostname}`}`]
}

/**
 * D'où vient la demande : l'en-tête Origin (envoyé par les navigateurs pour un POST) ; à défaut (ou si le
 * navigateur envoie « null »), l'origine de l'en-tête Referer. Si les deux sont absents : chaîne vide.
 * Quand Origin est présent il prime : un Referer légitime ne rattrape jamais un Origin étranger.
 */
function requestOrigin(req) {
  const origin = req.headers.origin
  if (origin && origin !== 'null') return origin
  try {
    return req.headers.referer ? new URL(req.headers.referer).origin : ''
  } catch {
    return ''
  }
}

/**
 * Origines autorisées à appeler la fonction :
 *   - le site OFFICIEL (DEFAULT_SITE_URL), avec et sans « www » : toujours autorisé, quelle que soit la
 *     configuration (une variable mal réglée ne doit jamais empêcher le vrai site de fonctionner) ;
 *   - ce que SITE_URL, ALLOWED_ORIGINS et les adresses du déploiement en cours AJOUTENT à cette liste.
 */
function isAllowedOrigin(origin, env) {
  if (!origin) return false
  const allowed = new Set([...withAndWithoutWww(DEFAULT_SITE_URL), ...withAndWithoutWww(siteUrl(env))])
  for (const host of [env.VERCEL_URL, env.VERCEL_BRANCH_URL, env.VERCEL_PROJECT_PRODUCTION_URL]) {
    if (host) allowed.add(`https://${host}`)
  }
  for (const extra of (env.ALLOWED_ORIGINS || '').split(',')) {
    if (extra.trim()) allowed.add(extra.trim().replace(/\/$/, ''))
  }
  return allowed.has(origin)
}

/** Corps de la requête, en objet. Vercel l'a déjà lu (JSON) ; on accepte aussi une chaîne. */
function readBody(req) {
  let body
  try {
    body = req.body // Vercel lève une erreur ici si le JSON est mal formé
  } catch {
    return null
  }
  if (Buffer.isBuffer(body)) body = body.toString('utf8')
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body)
    } catch {
      return null
    }
  }
  return body && typeof body === 'object' && !Array.isArray(body) ? body : null
}

/** Appel à l'API Brevo : la clé reste dans cet en-tête, jamais ailleurs. */
function brevoFetch(path, { method, body }, env) {
  return fetch(`${BREVO_API}${path}`, {
    method,
    headers: {
      accept: 'application/json',
      'api-key': env.BREVO_API_KEY,
      ...(body ? { 'content-type': 'application/json' } : {}),
    },
    body,
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })
}

/**
 * Ce que Brevo répond en cas d'erreur, SANS donnée personnelle, pour le journal du serveur (diagnostic) :
 * son code et son message, dont les adresses e-mail et la clé API sont masquées, et raccourcis.
 * Ce détail n'est JAMAIS transmis au visiteur.
 */
function brevoErrorDetails(body, env) {
  const mask = (text) => {
    let safe = String(text).replace(/[^\s@"']+@[^\s@"']+/g, '<email>')
    if (env.BREVO_API_KEY) safe = safe.split(env.BREVO_API_KEY).join('<key>')
    return safe.slice(0, 200)
  }
  return {
    brevoCode: typeof body?.code === 'string' ? mask(body.code) : undefined,
    brevoMessage: typeof body?.message === 'string' ? mask(body.message) : undefined,
  }
}

/** Réponse d'erreur du visiteur d'après le statut HTTP de Brevo (le détail n'est jamais transmis). */
async function failFromBrevo(res, response, event, env) {
  const httpStatus = response.status
  log(event, { brevoStatus: httpStatus, ...brevoErrorDetails(await response.json().catch(() => null), env) })
  if (httpStatus === 429) return reply(res, 429, 'tooMany')
  // Clé refusée ou droits insuffisants : un problème de configuration, pas du visiteur.
  if (httpStatus === 401 || httpStatus === 403 || httpStatus >= 500) return reply(res, 503, 'unavailable')
  return reply(res, 502, 'error')
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')

  // 1. Méthode.
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return reply(res, 405, 'error')
  }

  const env = process.env

  // 2. Origine de la requête : un garde-fou contre les appels depuis d'autres sites, PAS une
  // authentification (un script peut écrire n'importe quelle origine).
  const origin = requestOrigin(req)
  if (!isAllowedOrigin(origin, env)) {
    // Ce sont des adresses de sites, pas des données personnelles : on les note pour le diagnostic.
    log('origin_rejected', {
      origin: origin.slice(0, 100) || 'absent',
      originHeader: String(req.headers.origin ?? 'absent').slice(0, 100),
      siteUrlSet: Boolean(env.SITE_URL),
    })
    return reply(res, 403, 'error')
  }

  // 3. Taille et forme de la demande.
  if (Number(req.headers['content-length']) > MAX_CONTENT_LENGTH) return reply(res, 413, 'invalid')
  const body = readBody(req)
  if (!body) return reply(res, 400, 'invalid')

  // 4. Validation côté serveur (celle du navigateur n'est qu'un confort).
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  if (!email || email.length > MAX_EMAIL_LENGTH || !EMAIL_PATTERN.test(email)) {
    return reply(res, 400, 'invalid', { field: 'email' })
  }
  if (body.consent !== true) return reply(res, 400, 'invalid', { field: 'consent' })
  const language = LANGUAGES.includes(body.language) ? body.language : 'fr'

  // 5. Robots : champ piège rempli, ou formulaire envoyé trop vite (ou sans mesure du temps).
  // On répond comme pour un succès, sans rien envoyer : le robot ne sait pas qu'il est repéré.
  // (Protection simple : les deux indices viennent du navigateur et peuvent être imités.)
  const filledTooFast = typeof body.elapsed !== 'number' || body.elapsed < MIN_FILL_MS
  if ((typeof body.extraNote === 'string' && body.extraNote !== '') || filledTooFast) {
    log('bot_suspected')
    return reply(res, 200, 'accepted')
  }

  // 6. Configuration : sans clé ou sans modèle, on n'appelle PAS Brevo.
  const templateId = /^\d+$/.test((env.BREVO_DOI_TEMPLATE_ID || '').trim()) ? Number(env.BREVO_DOI_TEMPLATE_ID) : 0
  if (!env.BREVO_API_KEY || !templateId) {
    log('config_missing', { apiKey: Boolean(env.BREVO_API_KEY), templateId: Boolean(templateId) })
    return reply(res, 503, 'unavailable')
  }

  // 7. Le contact existe-t-il déjà chez Brevo ?
  // Seule une réponse « 404 : introuvable » prouve qu'il n'existe pas. TOUT autre résultat, y compris
  // une panne technique, empêche d'aller plus loin : une erreur de lecture n'est jamais une absence.
  let lookup
  try {
    lookup = await brevoFetch(`/contacts/${encodeURIComponent(email)}?identifierType=email_id`, { method: 'GET' }, env)
  } catch (error) {
    log('lookup_failed', { reason: error?.name })
    return reply(res, 503, 'unavailable')
  }

  if (lookup.ok) {
    // Contact connu (inscrit, désinscrit, blacklisté, en attente de confirmation... on ne distingue pas
    // les cas ambigus) : on ne touche à RIEN, et la réponse est identique à celle d'une inscription.
    const contact = await lookup.json().catch(() => ({}))
    log('contact_exists', {
      blacklisted: contact.emailBlacklisted === true,
      inList: Array.isArray(contact.listIds) && contact.listIds.includes(LIST_ID),
      unsubscribedFromList: Array.isArray(contact.listUnsubscribed) && contact.listUnsubscribed.includes(LIST_ID),
    })
    return reply(res, 200, 'accepted')
  }
  if (lookup.status !== 404) return failFromBrevo(res, lookup, 'lookup_error', env)

  // 8. Contact inconnu : on demande à Brevo d'envoyer l'e-mail de confirmation (double opt-in).
  // Brevo n'ajoute le contact à la liste 3 qu'après le clic sur le lien du visiteur.
  let doi
  try {
    doi = await brevoFetch(
      '/contacts/doubleOptinConfirmation',
      {
        method: 'POST',
        body: JSON.stringify({
          email,
          includeListIds: [LIST_ID],
          templateId,
          redirectionUrl: `${siteUrl(env)}/newsletter/confirmation?lang=${language}`,
        }),
      },
      env,
    )
  } catch (error) {
    log('doi_failed', { reason: error?.name })
    return reply(res, 503, 'unavailable')
  }

  if (doi.ok) return reply(res, 200, 'accepted')

  // Une demande identique vient d'être traitée (double clic, nouvel essai immédiat) : c'est un succès.
  if (doi.status === 400) {
    const error = await doi.json().catch(() => ({}))
    if (error.code === 'duplicate_request' || /already processed/i.test(String(error.message))) {
      return reply(res, 200, 'accepted')
    }
    log('doi_rejected', { brevoStatus: 400, ...brevoErrorDetails(error, env) })
    return reply(res, 502, 'error')
  }
  return failFromBrevo(res, doi, 'doi_error', env)
}
