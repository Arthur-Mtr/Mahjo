import { useLayoutEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

// Longueur du scroll, en hauteurs d'écran, pendant lequel la photo reste
// fixe pendant que le dégradé apparaît en fondu. Une fois ce scroll écoulé, la photo est
// libérée et la page continue vers la section "À propos".
const SCROLL_SCREENS = 1

/**
 * Fait apparaître en fondu, au scroll, le dégradé de couleur posé sur le bas
 * de la photo de la page About, en deux temps :
 *
 *   1. la photo reste fixe à l'écran pendant que le dégradé apparaît
 *      progressivement (opacité de 0 à 1) à sa place, en bas de la photo, où
 *      il se fond dans le rouge de la section suivante ;
 *   2. dès que le dégradé est complet, la photo est libérée et la page se
 *      remet à défiler : la section "À propos" n'apparaît donc qu'une fois
 *      l'animation terminée.
 *
 * L'animation est liée à la position de la page (`scrub`), pas à une durée :
 * elle s'arrête quand on s'arrête de scroller, et se rejoue à l'envers en
 * remontant.
 *
 * useLayoutEffect (et non useEffect) : l'épinglage ScrollTrigger enveloppe la
 * section dans un <div class="pin-spacer"> directement dans le DOM, hors du
 * contrôle de React. Au démontage (changement de page), ctx.revert() doit
 * défaire ce wrapper de façon synchrone, avant que React ne retire le nœud —
 * sinon le rendu de la page suivante est cassé silencieusement.
 *
 * @param sectionRef  La section de la photo (épinglée pendant l'animation).
 * @param fadeRef     Le dégradé, positionné en bas de la section (voir About.scss).
 * @param enabled     `false` si prefers-reduced-motion : aucune animation ni
 *                    épinglage, le dégradé reste simplement en place, fixe, en
 *                    bas de la photo.
 */
export function useAboutFade({ sectionRef, fadeRef, enabled }) {
  useLayoutEffect(() => {
    if (!enabled) return undefined

    const section = sectionRef.current
    const fade = fadeRef.current
    if (!section || !fade) return undefined

    const ctx = gsap.context(() => {
      // Fondu : le dégradé reste à sa place, en bas de la photo, et passe
      // simplement de invisible (0) à pleinement visible (1).
      gsap.fromTo(
        fade,
        { opacity: 0 },
        {
          opacity: 1,
          ease: 'none', // progression strictement proportionnelle au scroll
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: () => `+=${window.innerHeight * SCROLL_SCREENS}`,
            scrub: true,
            pin: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        },
      )
    }, section)

    return () => ctx.revert()
  }, [enabled, sectionRef, fadeRef])
}
