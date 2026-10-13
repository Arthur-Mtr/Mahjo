import { useEffect, useState } from 'react'

// Préférence système "réduire les animations" (Windows : Accessibilité >
// Effets visuels ; macOS : Accessibilité > Écran > Réduire les animations).
const QUERY = '(prefers-reduced-motion: reduce)'

/**
 * Retourne `true` si l'utilisateur a activé cette préférence, et se met à
 * jour automatiquement s'il la change pendant que le site est ouvert.
 * Consommé par HeroPinned pour afficher une version entièrement statique
 * (aucune animation) plutôt que la séquence caméra/porte.
 */
export function usePrefersReducedMotion() {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(QUERY).matches,
  )

  useEffect(() => {
    const mediaQuery = window.matchMedia(QUERY)
    const handleChange = (event) => setPrefersReducedMotion(event.matches)

    mediaQuery.addEventListener('change', handleChange)
    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [])

  return prefersReducedMotion
}
