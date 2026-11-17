// Tests de la fonction api/subscribe.js, SANS réseau : Brevo est simulé (fetch remplacé).
// Lancer : npm run test:newsletter
//
// Ils vérifient la logique de la fonction (validation, origine, robots, contacts existants,
// erreurs Brevo, aucune fuite de clé ou d'adresse). Ils ne remplacent PAS un essai réel avec le vrai
// modèle d'e-mail Brevo : voir docs/newsletter-brevo.md.

import assert from 'node:assert/strict'

import handler from '../api/subscribe.js'

const SECRET = 'xkeysib-TEST-SECRET-NE-DOIT-JAMAIS-SORTIR'
const EMAIL = 'Visiteur+test@Example.com'
const ORIGIN = 'https://www.mahjomusic.com'

const baseEnv = { BREVO_API_KEY: SECRET, BREVO_DOI_TEMPLATE_ID: '12' }
const goodBody = { email: EMAIL, consent: true, language: 'en', extraNote: '', elapsed: 9000 }

let calls // appels simulés vers Brevo
let outputs // tout ce que la fonction a écrit (réponses + journal), pour chercher une fuite
const realFetch = globalThis.fetch
const realConsoleError = console.error

/** Simule les réponses de Brevo : `script` = { lookup, doi }, chacun une Response ou une erreur à lever. */
function mockBrevo(script) {
  calls = []
  globalThis.fetch = async (url, init) => {
    calls.push({ url: String(url), init })
    const step = String(url).includes('doubleOptinConfirmation') ? script.doi : script.lookup
    if (step instanceof Error) throw step
    if (!step) throw new Error(`appel Brevo inattendu : ${url}`)
    return step
  }
}
const json = (status, body = {}) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })

async function call({ method = 'POST', headers = { origin: ORIGIN }, body = goodBody, env = baseEnv } = {}) {
  Object.keys(process.env).filter((k) => /^(BREVO_|SITE_URL|ALLOWED_ORIGINS|VERCEL)/.test(k)).forEach((k) => delete process.env[k])
  Object.assign(process.env, env)
  const res = {
    headers: {},
    setHeader(k, v) { this.headers[k] = v },
    status(code) { this.code = code; return this },
    json(payload) { this.payload = payload; outputs.push(JSON.stringify(payload)); return this },
  }
  await handler({ method, headers, body }, res)
  return res
}

/** Comme call(), mais avec des morceaux de requête fournis tels quels (pour un req.body qui lève une erreur). */
async function callRaw(reqParts) {
  Object.keys(process.env).filter((k) => /^(BREVO_|SITE_URL|ALLOWED_ORIGINS|VERCEL)/.test(k)).forEach((k) => delete process.env[k])
  Object.assign(process.env, baseEnv)
  const res = {
    headers: {},
    setHeader(k, v) { this.headers[k] = v },
    status(code) { this.code = code; return this },
    json(payload) { this.payload = payload; outputs.push(JSON.stringify(payload)); return this },
  }
  const req = Object.defineProperties({ method: 'POST', headers: { origin: ORIGIN } }, Object.getOwnPropertyDescriptors(reqParts))
  await handler(req, res)
  return res
}

let passed = 0
async function test(name, fn) {
  outputs = []
  console.error = (...args) => outputs.push(args.join(' '))
  try {
    await fn()
    console.error = realConsoleError
    passed += 1
    console.log(`  ✓ ${name}`)
  } catch (error) {
    console.error = realConsoleError
    console.log(`  ✗ ${name}\n    ${error.message}`)
    process.exitCode = 1
  }
}
const noBrevoCall = () => assert.equal(calls.length, 0, 'Brevo ne devait pas être appelé')

console.log('Requête et sécurité')
await test('refuse une méthode autre que POST', async () => {
  mockBrevo({})
  const res = await call({ method: 'GET' })
  assert.equal(res.code, 405)
  assert.equal(res.headers.Allow, 'POST')
  noBrevoCall()
})
await test('refuse une origine inconnue ou absente', async () => {
  mockBrevo({})
  assert.equal((await call({ headers: { origin: 'https://autre-site.example' } })).code, 403)
  assert.equal((await call({ headers: {} })).code, 403)
  noBrevoCall()
})
await test('accepte le site avec ou sans www, et le déploiement en cours', async () => {
  for (const [origin, env] of [
    ['https://www.mahjomusic.com', baseEnv],
    ['https://mahjomusic.com', baseEnv],
    ['https://mahjo-abc.vercel.app', { ...baseEnv, VERCEL_URL: 'mahjo-abc.vercel.app' }],
  ]) {
    mockBrevo({ lookup: json(200, {}) })
    assert.equal((await call({ headers: { origin }, env })).code, 200, origin)
  }
})
await test('le site officiel reste autorisé quelle que soit la valeur de SITE_URL (même mal réglée)', async () => {
  for (const SITE_URL of [undefined, '', 'https://mahjomusic.com', 'https://www.mahjomusic.com/', 'www.mahjomusic.com', 'n importe quoi', 'https://mahjo-abc.vercel.app', 'http://www.mahjomusic.com']) {
    for (const origin of ['https://www.mahjomusic.com', 'https://mahjomusic.com']) {
      mockBrevo({ lookup: json(200, {}) })
      const res = await call({ headers: { origin }, env: { ...baseEnv, SITE_URL } })
      assert.equal(res.code, 200, `${origin} avec SITE_URL=${SITE_URL}`)
    }
  }
})
await test("SITE_URL AJOUTE son adresse aux origines autorisées et sert de base à la page de retour", async () => {
  mockBrevo({ lookup: json(404), doi: json(201) })
  const env = { ...baseEnv, SITE_URL: 'https://mahjo-abc.vercel.app/' }
  assert.equal((await call({ headers: { origin: 'https://mahjo-abc.vercel.app' }, env })).code, 200)
  assert.equal(JSON.parse(calls[1].init.body).redirectionUrl, 'https://mahjo-abc.vercel.app/newsletter/confirmation?lang=en')
  assert.equal((await call({ headers: { origin: 'https://autre-site.example' }, env })).code, 403)
})
await test("repli sur Referer sans Origin (ou avec Origin « null »), mais Origin l'emporte quand il est là", async () => {
  const official = 'https://www.mahjomusic.com/?x=1'
  for (const [headers, expected] of [
    [{ referer: official }, 200],
    [{ origin: 'null', referer: official }, 200],
    [{ referer: 'https://autre-site.example/page' }, 403],
    [{ origin: 'null', referer: 'https://autre-site.example/' }, 403],
    [{ origin: 'https://autre-site.example', referer: official }, 403], // Origin étranger : le Referer légitime ne rattrape rien
    [{ referer: 'pas une adresse' }, 403],
    [{ origin: 'null' }, 403],
    [{}, 403],
  ]) {
    mockBrevo({ lookup: json(200, {}) })
    assert.equal((await call({ headers })).code, expected, JSON.stringify(headers))
  }
})
await test("une origine refusée est notée dans le journal (diagnostic), sans clé ni adresse e-mail", async () => {
  mockBrevo({})
  await call({ headers: { origin: 'https://autre-site.example' } })
  const line = outputs.find((o) => o.includes('origin_rejected'))
  assert.ok(line, 'événement origin_rejected absent')
  assert.ok(line.includes('https://autre-site.example'))
  assert.ok(!line.includes(SECRET) && !/visiteur/i.test(line))
  noBrevoCall()
})
await test("localhost refusé, sauf s'il est listé dans ALLOWED_ORIGINS (essai avec vercel dev)", async () => {
  mockBrevo({ lookup: json(200, {}) })
  for (const env of [baseEnv, { ...baseEnv, VERCEL_ENV: 'development' }, { ...baseEnv, VERCEL_ENV: 'production' }]) {
    assert.equal((await call({ headers: { origin: 'http://localhost:3000' }, env })).code, 403)
  }
  const listed = { ...baseEnv, ALLOWED_ORIGINS: 'http://localhost:3000, https://autre.example/' }
  assert.equal((await call({ headers: { origin: 'http://localhost:3000' }, env: listed })).code, 200)
  assert.equal((await call({ headers: { origin: 'https://autre.example' }, env: listed })).code, 200)
})
await test('refuse une demande trop volumineuse ou illisible', async () => {
  mockBrevo({})
  assert.equal((await call({ headers: { origin: ORIGIN, 'content-length': '999999' } })).code, 413)
  assert.equal((await call({ body: 'pas du json' })).code, 400)
  assert.equal((await call({ body: ['liste'] })).code, 400)
  // Vercel LÈVE une erreur à la lecture de req.body quand le JSON est mal formé : pas de plantage, un 400.
  const throwing = { get body() { throw new SyntaxError('Unexpected token') } }
  const res = await callRaw(throwing)
  assert.deepEqual([res.code, res.payload.status], [400, 'invalid'])
  noBrevoCall()
})

console.log('Validation')
await test('adresse invalide, vide ou trop longue → 400, aucun appel', async () => {
  mockBrevo({})
  for (const email of ['', 'pas-un-email', 'a@b', 'a b@c.fr', `${'x'.repeat(250)}@c.fr`, 42]) {
    const res = await call({ body: { ...goodBody, email } })
    assert.equal(res.code, 400, String(email))
    assert.equal(res.payload.field, 'email')
  }
  noBrevoCall()
})
await test('consentement absent ou non booléen → 400, aucun appel', async () => {
  mockBrevo({})
  for (const consent of [false, undefined, 'true', 1]) {
    const res = await call({ body: { ...goodBody, consent } })
    assert.equal(res.code, 400)
    assert.equal(res.payload.field, 'consent')
  }
  noBrevoCall()
})

console.log('Robots')
await test('champ piège rempli → réponse neutre, aucun appel', async () => {
  mockBrevo({})
  const res = await call({ body: { ...goodBody, extraNote: 'http://spam.example' } })
  assert.deepEqual([res.code, res.payload.status], [200, 'accepted'])
  noBrevoCall()
})
await test('formulaire envoyé trop vite ou sans mesure → réponse neutre, aucun appel', async () => {
  mockBrevo({})
  for (const elapsed of [0, 300, undefined, '9000']) {
    const res = await call({ body: { ...goodBody, elapsed } })
    assert.deepEqual([res.code, res.payload.status], [200, 'accepted'])
  }
  noBrevoCall()
})

console.log('Configuration')
await test('modèle de confirmation absent ou invalide → indisponible, Brevo non appelé', async () => {
  mockBrevo({})
  for (const BREVO_DOI_TEMPLATE_ID of [undefined, '', 'abc', '0', '-3', '1.5']) {
    const res = await call({ env: { BREVO_API_KEY: SECRET, BREVO_DOI_TEMPLATE_ID } })
    assert.deepEqual([res.code, res.payload.status], [503, 'unavailable'], String(BREVO_DOI_TEMPLATE_ID))
  }
  noBrevoCall()
})
await test('clé API absente → indisponible, Brevo non appelé', async () => {
  mockBrevo({})
  const res = await call({ env: { BREVO_DOI_TEMPLATE_ID: '12' } })
  assert.deepEqual([res.code, res.payload.status], [503, 'unavailable'])
  noBrevoCall()
})

console.log('Contacts et double opt-in')
await test('nouveau contact (404) → demande de confirmation avec la bonne liste, le bon modèle et la bonne page', async () => {
  mockBrevo({ lookup: json(404, { message: 'Contact not found' }), doi: json(201) })
  const res = await call()
  assert.deepEqual([res.code, res.payload.status], [200, 'accepted'])
  assert.equal(calls.length, 2)
  // lecture du contact : adresse encodée, en minuscules, clé dans l'en-tête api-key
  assert.equal(calls[0].init.method, 'GET')
  assert.ok(calls[0].url.endsWith('/contacts/visiteur%2Btest%40example.com?identifierType=email_id'), calls[0].url)
  assert.equal(calls[0].init.headers['api-key'], SECRET)
  // double opt-in
  assert.equal(calls[1].url, 'https://api.brevo.com/v3/contacts/doubleOptinConfirmation')
  assert.equal(calls[1].init.method, 'POST')
  assert.deepEqual(JSON.parse(calls[1].init.body), {
    email: 'visiteur+test@example.com',
    includeListIds: [3],
    templateId: 12,
    redirectionUrl: 'https://www.mahjomusic.com/newsletter/confirmation?lang=en',
  })
})
await test('la langue inconnue retombe sur le français pour la page de retour', async () => {
  mockBrevo({ lookup: json(404), doi: json(201) })
  await call({ body: { ...goodBody, language: 'de' } })
  assert.ok(JSON.parse(calls[1].init.body).redirectionUrl.endsWith('?lang=fr'))
})
await test('contact existant (inscrit, désinscrit, blacklisté, en attente) → réponse neutre, AUCUNE écriture', async () => {
  for (const contact of [
    { listIds: [3] },
    { listIds: [], listUnsubscribed: [3] },
    { listIds: [], emailBlacklisted: true },
    { listIds: [], listUnsubscribed: [], emailBlacklisted: false },
    {},
  ]) {
    mockBrevo({ lookup: json(200, contact) })
    const res = await call()
    assert.deepEqual([res.code, res.payload.status], [200, 'accepted'], JSON.stringify(contact))
    assert.equal(calls.length, 1, 'seule la lecture est permise')
    assert.equal(calls[0].init.method, 'GET')
  }
})
await test('la réponse est identique pour un contact connu et pour un nouveau contact', async () => {
  mockBrevo({ lookup: json(200, { listIds: [3] }) })
  const known = await call()
  mockBrevo({ lookup: json(404), doi: json(201) })
  const fresh = await call()
  assert.deepEqual([known.code, known.payload], [fresh.code, fresh.payload])
})
await test('échec de LECTURE (réseau, délai, 401, 403, 429, 5xx) ≠ contact absent : aucune écriture', async () => {
  const timeout = Object.assign(new Error('délai'), { name: 'TimeoutError' })
  for (const [lookup, expected] of [
    [new Error('réseau'), 503],
    [timeout, 503],
    [json(401), 503],
    [json(403), 503],
    [json(429), 429],
    [json(500), 503],
    [json(503), 503],
    [json(400), 502],
  ]) {
    mockBrevo({ lookup })
    const res = await call()
    assert.equal(res.code, expected, String(lookup.status ?? lookup.message))
    assert.equal(calls.length, 1, 'aucune écriture après un échec de lecture')
    assert.ok(['unavailable', 'tooMany', 'error'].includes(res.payload.status))
  }
})
await test('erreurs du double opt-in : doublon = succès, autres = erreurs génériques', async () => {
  const cases = [
    [json(400, { code: 'duplicate_request', message: 'Request already processed' }), 200, 'accepted'],
    [json(400, { code: 'invalid_parameter', message: 'templateId introuvable' }), 502, 'error'],
    [json(401), 503, 'unavailable'],
    [json(429), 429, 'tooMany'],
    [json(500), 503, 'unavailable'],
    [new Error('réseau'), 503, 'unavailable'],
  ]
  for (const [doi, code, status] of cases) {
    mockBrevo({ lookup: json(404), doi })
    const res = await call()
    assert.deepEqual([res.code, res.payload.status], [code, status], String(doi.status ?? doi.message))
  }
})

console.log('Confidentialité')
await test('ni la clé API, ni l\'adresse e-mail, ni un détail Brevo ne sortent (réponses et journal)', async () => {
  for (const script of [
    { lookup: json(404), doi: json(400, { code: 'invalid_parameter', message: `bad email visiteur+test@example.com ${SECRET}` }) },
    { lookup: json(500, { message: `secret ${SECRET}` }) },
    { lookup: new Error(`échec ${SECRET} visiteur+test@example.com`) },
    { lookup: json(200, { email: 'visiteur+test@example.com', listIds: [3] }) },
    { lookup: json(404), doi: json(201) },
  ]) {
    mockBrevo(script)
    await call()
  }
  // Les autres chemins qui journalisent : robot, configuration manquante, origine refusée.
  mockBrevo({})
  await call({ body: { ...goodBody, extraNote: 'x' } })
  await call({ env: { BREVO_API_KEY: SECRET } })
  await call({ headers: { origin: 'https://autre-site.example' } })
  const everything = outputs.join('\n')
  assert.ok(everything.length > 0, 'le journal devrait contenir des événements')
  assert.ok(!everything.includes(SECRET), 'la clé API est sortie')
  assert.ok(!/visiteur/i.test(everything), 'l\'adresse e-mail est sortie')
  assert.ok(!/invalid_parameter|templateId introuvable|bad email/.test(outputs.filter((o) => o.startsWith('{"status"')).join('')), 'un détail Brevo est arrivé au visiteur')
})

globalThis.fetch = realFetch
console.log(`\n${passed} tests réussis${process.exitCode ? ' — DES ÉCHECS ci-dessus' : ''}`)
