import { useEffect, useRef } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'

import { ScrollTrigger } from '../lib/scrollTrigger'
import { usePrefersReducedMotion } from './usePrefersReducedMotion'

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

    // ScrollTrigger (animations liées au scroll, voir la section News) lit la
    // position à chaque image de Lenis : sans cela, il aurait un temps de retard
    // sur le défilement fluide.
    lenis.on('scroll', ScrollTrigger.update)

    // Le scroll n'est actif que porte ouverte : HeroPinned pose
    // `data-hero-open="true"` sur <html> à ce moment-là (voir HeroPinned.jsx).
    // Porte fermée, Lenis est arrêté (sinon il ferait défiler la page malgré le
    // `overflow: hidden` de HeroPinned.scss, qui ne bloque que le scroll natif).
    const root = document.documentElement
    const syncScrollLock = () => {
      if (root.dataset.heroOpen === 'true') {
        // resize() : relit la hauteur de la page. Lenis la mesure à sa création,
        // or elle a pu changer depuis (arrivée par redirection, images chargées).
        lenis.resize()
        lenis.start()
      } else {
        // Porte fermée : la page n'a rien à montrer plus bas, on la remonte (au
        // cas où elle serait déjà décalée) avant d'arrêter le scroll. `force` :
        // Lenis ignorerait sinon un déplacement demandé alors qu'il est arrêté.
        lenis.scrollTo(0, { immediate: true, force: true })
        window.scrollTo(0, 0)
        lenis.stop()
      }
    }
    syncScrollLock()
    const observer = new MutationObserver(syncScrollLock)
    observer.observe(root, { attributes: true, attributeFilter: ['data-hero-open'] })

    // Liens d'ancre ("#section", ex. ABOUT) : on défile en douceur jusqu'à la
    // section. Il faut bloquer le saut natif du navigateur (preventDefault),
    // qui sinon se produit instantanément et donne l'impression d'une
    // nouvelle page plutôt que d'un défilement. Écouté en phase de capture :
    // le lien est encore dans le DOM, même s'il fait partie d'un menu que le
    // clic referme. L'adresse de la page ne change volontairement pas (pas de
    // "#about") : la porte d'accueil doit être ouverte pour accéder à la
    // section, un lien partagé avec ancre ne mènerait donc nulle part. La
    // section reçoit le focus pour que le clavier et les lecteurs d'écran
    // suivent (cas du lien d'évitement, aussi).
    const onAnchorClick = (event) => {
      const withModifier = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey
      if (event.defaultPrevented || event.button !== 0 || withModifier) return

      const link = event.target instanceof Element ? event.target.closest('a[href^="#"]') : null
      const hash = link?.getAttribute('href')
      if (!hash || hash.length < 2) return

      let target = null
      try {
        target = document.querySelector(hash)
      } catch {
        return // sélecteur invalide : on laisse faire le navigateur
      }
      if (!target) return

      event.preventDefault()
      lenis.resize()
      lenis.scrollTo(target, { duration: 1.6 })
      if (!target.hasAttribute('tabindex')) target.tabIndex = -1
      target.focus({ preventScroll: true })
    }
    document.addEventListener('click', onAnchorClick, true)

    // `time` est en secondes côté GSAP, Lenis attend des millisecondes.
    const tickerCallback = (time) => lenis.raf(time * 1000)
    gsap.ticker.add(tickerCallback)
    gsap.ticker.lagSmoothing(0)

    return () => {
      observer.disconnect()
      document.removeEventListener('click', onAnchorClick, true)
      gsap.ticker.remove(tickerCallback)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [prefersReducedMotion])

  return lenisRef
}
