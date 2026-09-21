import { useEffect, useRef } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

import { usePrefersReducedMotion } from './usePrefersReducedMotion'

gsap.registerPlugin(ScrollTrigger)

// Instancie Lenis une seule fois pour toute l'application et le pilote via
// le ticker GSAP plutôt que sa propre boucle requestAnimationFrame, afin
// d'éviter deux rAF concurrents et de rester parfaitement synchronisé avec
// ScrollTrigger. Désactivé entièrement si l'utilisateur préfère un
// mouvement réduit : le scroll natif reprend alors la main.
export function useLenis() {
  const lenisRef = useRef(null)
  const prefersReducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    if (prefersReducedMotion) {
      lenisRef.current = null
      return undefined
    }

    const lenis = new Lenis({
      autoRaf: false,
      duration: 1.1,
      smoothWheel: true,
    })
    lenisRef.current = lenis

    const handleScroll = () => ScrollTrigger.update()
    lenis.on('scroll', handleScroll)

    const tickerCallback = (time) => lenis.raf(time * 1000)
    gsap.ticker.add(tickerCallback)
    gsap.ticker.lagSmoothing(0)

    return () => {
      gsap.ticker.remove(tickerCallback)
      lenis.off('scroll', handleScroll)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [prefersReducedMotion])

  return lenisRef
}
