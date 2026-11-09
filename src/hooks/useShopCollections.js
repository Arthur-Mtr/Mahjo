import { useEffect, useState } from 'react'

import { getCollections } from '../services/shopify'
import { mergeCollections } from '../lib/shop'
import { shopCollections } from '../data/shop'

// Au-delà, on montre les produits d'exemple sans attendre la réponse de Shopify.
const MAX_WAIT_MS = 4000

/**
 * Les catégories de la section Shop. Elles partent des produits d'exemple de data/shop.js,
 * puis le site demande à Shopify ses vraies collections (voir services/shopify.js) : si la
 * réponse arrive, ses produits remplacent ceux d'exemple (voir `mergeCollections`) ; si
 * Shopify ne répond pas ou renvoie une erreur, la section garde les produits d'exemple et
 * ne reste jamais vide.
 *
 * @returns `collections` (à afficher) et `ready` : `false` tant qu'on attend Shopify (la
 *          section reste alors masquée, pour ne pas voir les produits d'exemple changer
 *          sous les yeux du visiteur), `true` dès que la réponse est arrivée, qu'elle ait
 *          réussi ou non, ou que le délai d'attente est écoulé.
 */
export function useShopCollections() {
  const [collections, setCollections] = useState(shopCollections)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let cancelled = false
    const timer = window.setTimeout(() => setReady(true), MAX_WAIT_MS)

    getCollections()
      .then((remote) => {
        if (!cancelled) setCollections(mergeCollections(shopCollections, remote))
      })
      .catch((error) => console.warn('Shopify : produits d’exemple affichés.', error.message))
      .finally(() => {
        window.clearTimeout(timer)
        if (!cancelled) setReady(true)
      })

    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [])

  return { collections, ready }
}
