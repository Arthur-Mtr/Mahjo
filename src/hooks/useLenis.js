import { useEffect, useRef } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

import { usePrefersReducedMotion } from './usePrefersReducedMotion'

gsap.registerPlugin(ScrollTrigger)

/**
 * Instancie Lenis (scroll fluide/inertiel) une seule fois pour toute
 * l'application, et le fait tourner via un `ref` plutôt qu'un state React :
 * on n'a jamais besoin de re-render quand le scroll bouge, seulement d'un
 * accès à l'instance courante (utilisé par App.jsx pour remonter en haut de
 * page à chaque changement de route).
 *
 * Pourquoi piloter Lenis via `gsap.ticker` plutôt que sa propre boucle
 * requestAnimationFrame (option par défaut) ? Pour éviter d'avoir deux
 * boucles rAF indépendantes qui tournent en parallèle sur la page — une
 * seule (celle de GSAP) suffit, et Lenis s'y branche dessus via `lenis.raf()`.
 *
 * Synchronisation avec ScrollTrigger (utilisé par les animations liées au
 * scroll, par ex. le dégradé de la page About) : à chaque mouvement lissé de
 * Lenis, on prévient ScrollTrigger pour qu'il recalcule la progression de ses
 * animations sur la position exacte et non sur celle, décalée, du scroll natif.
 *
 * Respect de prefers-reduced-motion : si l'utilisateur préfère un mouvement
 * réduit, on n'instancie même pas Lenis — le scroll natif du navigateur
 * reprend la main, sans aucun lissage.
 */
export function useLenis() {
  const lenisRef = useRef(null)
  const prefersReducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    if (prefersReducedMotion) {
      lenisRef.current = null
      return undefined
    }

    const lenis = new Lenis({
      autoRaf: false, // on pilote la boucle nous-mêmes via gsap.ticker (voir plus bas)
      duration: 1.1,
      smoothWheel: true,
    })
    lenisRef.current = lenis

    lenis.on('scroll', ScrollTrigger.update)

    // `time` est en secondes côté GSAP, Lenis attend des millisecondes.
    const tickerCallback = (time) => lenis.raf(time * 1000)
    gsap.ticker.add(tickerCallback)
    gsap.ticker.lagSmoothing(0)

    return () => {
      gsap.ticker.remove(tickerCallback)
      lenis.off('scroll', ScrollTrigger.update)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [prefersReducedMotion])

  return lenisRef
}
