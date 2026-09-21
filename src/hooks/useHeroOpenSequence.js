import { useCallback, useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'

// Séquence déclenchée au clic (jamais au scroll) : zoom avant sur la photo
// façon travelling caméra, puis la photo se scinde en deux et glisse comme
// une porte pour révéler le fond uni derrière elle. `onOpened` est appelé
// une fois la porte entièrement ouverte, pour que l'appelant monte le menu
// (dont l'apparition en cascade est gérée séparément, une fois les liens
// réellement présents dans le DOM).
export function useHeroOpenSequence({ leftHalfRef, rightHalfRef, leftImgRef, rightImgRef, fadeOutRefs, onOpened, enabled }) {
  const hasTriggeredRef = useRef(false)

  useLayoutEffect(() => {
    return () => {
      hasTriggeredRef.current = false
    }
  }, [])

  const trigger = useCallback(() => {
    if (hasTriggeredRef.current) return
    hasTriggeredRef.current = true

    const leftHalf = leftHalfRef.current
    const rightHalf = rightHalfRef.current
    const images = [leftImgRef.current, rightImgRef.current].filter(Boolean)
    const fadeTargets = (fadeOutRefs ?? []).map((r) => r.current).filter(Boolean)
    const travel = window.innerWidth * 0.65

    if (!enabled) {
      // prefers-reduced-motion : pas de travelling ni de porte, on ouvre net.
      gsap.set([leftHalf, rightHalf, ...fadeTargets].filter(Boolean), { autoAlpha: 0 })
      onOpened?.()
      return
    }

    const tl = gsap.timeline({ onComplete: () => onOpened?.() })

    if (fadeTargets.length) {
      tl.to(fadeTargets, { autoAlpha: 0, duration: 0.35, ease: 'power1.out' }, 0)
    }
    // Le travelling caméra et l'ouverture de la porte démarrent au même
    // instant (position 0) ET durent exactement aussi longtemps l'un que
    // l'autre : le zoom continue de progresser pendant toute l'ouverture
    // au lieu de se figer pendant que la porte termine son mouvement.
    // "sine.out" garde une progression continue jusqu'au bout (contrairement
    // à "power2.out", qui plafonne bien avant la fin) ; "power2.in" laisse
    // la porte démarrer doucement pour que le zoom se remarque en premier.
    const doorDuration = 1.9

    if (images.length) {
      tl.to(images, { scale: 1.3, duration: doorDuration, ease: 'sine.out' }, 0)
    }
    if (leftHalf && rightHalf) {
      tl.to(leftHalf, { x: -travel, duration: doorDuration, ease: 'power2.in' }, 0)
      tl.to(rightHalf, { x: travel, duration: doorDuration, ease: 'power2.in' }, 0)
    }

    return () => tl.kill()
  }, [enabled, leftHalfRef, rightHalfRef, leftImgRef, rightImgRef, fadeOutRefs, onOpened])

  return trigger
}
