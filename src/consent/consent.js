// Consentement du visiteur aux services tiers qui en ont besoin.
//
// Aujourd'hui, un seul : les VIDÉOS YOUTUBE (`media`). Le lecteur est fourni par YouTube
// (Google), qui peut déposer des cookies ou collecter des données dès qu'il se charge. Sans
// accord, le site ne le charge donc JAMAIS tout seul (pas de lecture automatique) : il faut un
// clic sur le bouton lecture, qui est lui-même un acte volontaire (voir ClipsSection).
//
// Ne passe PAS par ici (aucun consentement requis) :
//   - le choix de langue (`mahjo-language`, voir i18n) : préférence demandée par le visiteur ;
//   - Vercel Analytics : mesure d'audience sans cookie (voir App.jsx).
// Le jour où un service soumis à consentement s'ajoute (Google Analytics, pixel...), il faut
// une nouvelle catégorie ici, et ne charger le service qu'une fois `true`.
//
// Le choix est gardé 6 mois dans le `localStorage` (durée maximale recommandée par la CNIL),
// puis le bandeau revient. Le visiteur peut le changer à tout moment (lien « Cookies » du
// pied de page → `reopen`). `localStorage` indisponible (navigation privée, par exemple) : le
// choix est gardé en mémoire, le temps de la visite.

import { useSyncExternalStore } from 'react'

const STORAGE_KEY = 'mahjo-consent'
const DURATION_MS = 180 * 24 * 60 * 60 * 1000 // 6 mois

/** Lit le choix gardé : `true` (accepté), `false` (refusé), ou `null` (pas de choix valide). */
function readStoredChoice() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const { media, at } = JSON.parse(raw)
    if (typeof media !== 'boolean' || typeof at !== 'number' || Date.now() - at > DURATION_MS) {
      window.localStorage.removeItem(STORAGE_KEY)
      return null
    }
    return media
  } catch {
    return null
  }
}

function writeChoice(media) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ media, at: Date.now() }))
  } catch {
    // Pas de stockage : le choix reste en mémoire (voir `state`).
  }
}

// `media` : true / false / null (pas encore choisi). `reopened` : le visiteur a demandé à
// revoir son choix (lien du pied de page), le bandeau s'affiche même s'il en a déjà fait un.
// Le tout est remplacé (jamais modifié) à chaque changement : c'est ce que demande
// useSyncExternalStore pour détecter qu'il faut redessiner.
let state = { media: typeof window === 'undefined' ? null : readStoredChoice(), reopened: false }
const listeners = new Set()

function setState(next) {
  state = next
  listeners.forEach((listener) => listener())
}

const subscribe = (listener) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
const getSnapshot = () => state

/** Le visiteur accepte (`true`) ou refuse (`false`) les vidéos YouTube automatiques. */
export function setMediaConsent(media) {
  writeChoice(media)
  setState({ media, reopened: false })
}

/** Réaffiche le bandeau, pour changer d'avis. */
export function reopenConsent() {
  setState({ ...state, reopened: true })
}

/**
 * L'état du consentement :
 *   - `media`      : `true` accepté, `false` refusé, `null` pas encore de choix ;
 *   - `bannerOpen` : le bandeau doit être affiché (aucun choix valide, ou demande de le revoir).
 */
export function useConsent() {
  const { media, reopened } = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
  return { media, bannerOpen: media === null || reopened }
}
