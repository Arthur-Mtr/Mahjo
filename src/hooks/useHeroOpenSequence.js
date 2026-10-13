import { useCallback, useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'

// Durée (secondes) du mouvement "porte" à l'ouverture. Le zoom caméra utilise
// la même durée pour progresser en continu jusqu'à la fin (voir plus bas).
const DOOR_DURATION = 1.9
// Durée (secondes) du mouvement inverse à la fermeture — plus rapide que
// l'ouverture, un "retour en arrière" n'a pas besoin d'être aussi théâtral.
const CLOSE_DURATION = 1
// Facteur de zoom final de la photo une fois la porte ouverte. Partagé entre
// l'animation d'ouverture et la pose instantanée "déjà ouvert" (startsOpen).
const OPEN_ZOOM = 1.7

// Classe CSS des éléments du contenu révélé (les trois zones de HomeContent)
// qui apparaissent l'un après l'autre à l'ouverture (voir HeroPinned) et
// disparaissent à la fermeture (ci-dessous). Partagée pour que les deux
// côtés ciblent toujours les mêmes éléments.
export const REVEAL_ITEM_SELECTOR = '.hero-open__item'

/**
 * Anime la séquence d'accueil de la homepage : un bouton central déclenche
 * un zoom avant sur la photo (façon travelling caméra) pendant qu'elle se
 * scinde en deux et glisse comme une porte, révélant le fond de couleur uni
 * et son contenu. `close()` rejoue exactement l'inverse pour revenir à la photo
 * de départ (utilisé quand on clique sur le grand logo MAHJO du contenu,
 * pendant que la porte est ouverte — voir HomeHeader).
 *
 * Pourquoi un simple gsap.timeline() et pas ScrollTrigger ? Cette séquence
 * se déclenche au clic, jamais au scroll — un timeline classique qui joue
 * une fois suffit, pas besoin de la lier à la position de la page.
 *
 * Comment la "porte" est obtenue : la photo est dupliquée dans deux <img>
 * identiques (voir HeroPinned), chacune recadrée à 50% de l'écran par
 * `clip-path` (une à gauche, une à droite). Comme les deux copies sont
 * superposées pixel pour pixel au départ, on ne voit qu'une seule photo —
 * jusqu'à ce qu'on translate chaque moitié de son côté, ce qui donne
 * l'impression qu'elle se déchire en deux plutôt que de simplement bouger.
 *
 * @param leftHalfRef / rightHalfRef  Les deux conteneurs recadrés (clip-path).
 * @param leftImgRef / rightImgRef    Les <img> à l'intérieur (portent le zoom).
 * @param fadeOutRefs   Éléments à faire disparaître à l'ouverture et
 *                      réapparaître à la fermeture (bouton "+", overlay).
 * @param revealRef     Conteneur du contenu révélé, pour y retrouver les
 *                      zones (REVEAL_ITEM_SELECTOR) à faire disparaître à la
 *                      fermeture — elles n'existent pas encore au moment où
 *                      ce hook est créé, d'où une recherche DOM à l'usage
 *                      plutôt qu'un ref direct sur chacune.
 * @param onOpened / onClosed  Callbacks appelés une fois chaque mouvement
 *                      terminé (déclenchent le montage/démontage React du
 *                      contenu au bon moment — voir HeroPinned).
 * @param enabled       `false` si prefers-reduced-motion : la transition
 *                      devient instantanée, sans aucune animation.
 * @param startsOpen    `true` si la homepage doit apparaître directement
 *                      dans l'état "porte ouverte" (arrivée par redirection,
 *                      voir App.jsx), sans rejouer l'ouverture : l'état est alors
 *                      posé instantanément au montage, et `close()` reste
 *                      utilisable normalement ensuite.
 */
export function useHeroOpenSequence({
  leftHalfRef,
  rightHalfRef,
  leftImgRef,
  rightImgRef,
  fadeOutRefs,
  revealRef,
  onOpened,
  onClosed,
  enabled,
  startsOpen = false,
}) {
  // 'closed' | 'opening' | 'open' | 'closing' — empêche par exemple un
  // double-clic de relancer une ouverture pendant que la première tourne
  // encore, ou une fermeture d'être demandée alors que ce n'est pas ouvert.
  const stateRef = useRef('closed')

  // Relit les éléments DOM actuels à chaque appel plutôt qu'une seule fois :
  // `window.innerWidth` peut avoir changé (redimensionnement) entre deux
  // ouvertures/fermetures.
  const getTargets = useCallback(() => {
    const leftHalf = leftHalfRef.current
    const rightHalf = rightHalfRef.current
    const images = [leftImgRef.current, rightImgRef.current].filter(Boolean)
    const fadeTargets = (fadeOutRefs ?? []).map((r) => r.current).filter(Boolean)
    const travel = window.innerWidth * 0.65 // distance parcourue par chaque battant de la porte
    return { leftHalf, rightHalf, images, fadeTargets, travel }
  }, [leftHalfRef, rightHalfRef, leftImgRef, rightImgRef, fadeOutRefs])

  // Au montage : si on arrive déjà "ouvert" (redirection vers l'accueil avec
  // `startOpen`, voir App.jsx), place instantanément la photo dans sa pose finale d'ouverture
  // (battants écartés, zoom appliqué, bouton masqué) — sans rejouer
  // l'animation. Fait dans un layout effect pour que ce soit appliqué avant
  // le premier affichage à l'écran, sans flash de la photo fermée.
  // Au démontage (changement de route, y compris en pleine animation),
  // l'état est remis à zéro pour repartir propre au prochain montage.
  useLayoutEffect(() => {
    // (Les refs sont vides dans le rendu statique prefers-reduced-motion :
    // il n'y a alors ni porte ni zoom à positionner.)
    if (startsOpen && leftHalfRef.current) {
      const { leftHalf, rightHalf, images, fadeTargets, travel } = getTargets()
      gsap.set(leftHalf, { x: -travel })
      gsap.set(rightHalf, { x: travel })
      gsap.set(images, { scale: OPEN_ZOOM })
      gsap.set(fadeTargets, { autoAlpha: 0 })
      stateRef.current = 'open'
    }
    return () => {
      stateRef.current = 'closed'
    }
    // Volontairement exécuté une seule fois, au montage : `startsOpen` ne
    // décrit que l'état de départ, il n'a pas à re-déclencher l'effet.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const open = useCallback(() => {
    if (stateRef.current !== 'closed') return
    stateRef.current = 'opening'

    const { leftHalf, rightHalf, images, fadeTargets, travel } = getTargets()

    if (!enabled) {
      // prefers-reduced-motion : pas de travelling ni de porte, on ouvre net.
      gsap.set([leftHalf, rightHalf, ...fadeTargets].filter(Boolean), { autoAlpha: 0 })
      stateRef.current = 'open'
      onOpened?.()
      return
    }

    const tl = gsap.timeline({
      onComplete: () => {
        stateRef.current = 'open'
        onOpened?.()
      },
    })

    // Le bouton "+" et l'overlay sombre n'ont plus lieu d'être dès que la
    // séquence démarre.
    if (fadeTargets.length) {
      tl.to(fadeTargets, { autoAlpha: 0, duration: 0.35, ease: 'power1.out' }, 0)
    }

    // Le travelling caméra et l'ouverture de la porte démarrent au même
    // instant (position 0 du timeline) ET durent exactement aussi longtemps
    // l'un que l'autre : le zoom continue de progresser pendant toute
    // l'ouverture au lieu de se figer pendant que la porte termine son
    // mouvement. Deux nuances d'accélération différentes pour que les deux
    // restent bien lisibles ensemble plutôt que de se confondre :
    // - "sine.out" garde une progression continue jusqu'au bout (contrairement
    //   à "power2.out", qui plafonne bien avant la fin de sa propre durée) ;
    // - "power2.in" laisse la porte démarrer doucement, pour que le zoom se
    //   remarque en premier avant qu'elle ne prenne le dessus visuellement.
    if (images.length) {
      tl.to(images, { scale: OPEN_ZOOM, duration: DOOR_DURATION, ease: 'sine.out' }, 0)
    }
    if (leftHalf && rightHalf) {
      tl.to(leftHalf, { x: -travel, duration: DOOR_DURATION, ease: 'power2.in' }, 0)
      tl.to(rightHalf, { x: travel, duration: DOOR_DURATION, ease: 'power2.in' }, 0)
    }
  }, [enabled, getTargets, onOpened])

  const close = useCallback(() => {
    if (stateRef.current !== 'open') return
    stateRef.current = 'closing'

    const { leftHalf, rightHalf, images, fadeTargets } = getTargets()
    // Le contenu révélé n'est monté par React que pendant que la porte est
    // ouverte (voir HeroPinned) : on retrouve ses zones dans le DOM au moment
    // de fermer plutôt que de garder un ref par zone à l'avance.
    const revealItems = revealRef?.current ? gsap.utils.toArray(REVEAL_ITEM_SELECTOR, revealRef.current) : []

    if (!enabled) {
      gsap.set([leftHalf, rightHalf, ...images, ...fadeTargets].filter(Boolean), { clearProps: 'all' })
      stateRef.current = 'closed'
      onClosed?.()
      return
    }

    const tl = gsap.timeline({
      onComplete: () => {
        stateRef.current = 'closed'
        onClosed?.()
      },
    })

    // Le contenu s'efface d'abord — la porte n'a rien à cacher tant que le
    // texte est encore visible dessus.
    if (revealItems.length) {
      tl.to(revealItems, { autoAlpha: 0, y: -16, duration: 0.3, ease: 'power1.in', stagger: 0.05 }, 0)
    }

    // La porte se referme et le zoom s'annule ensemble, juste après le début
    // du fondu du contenu (ou immédiatement s'il n'y avait rien à cacher).
    const doorStart = revealItems.length ? 0.2 : 0
    if (leftHalf && rightHalf) {
      tl.to([leftHalf, rightHalf], { x: 0, duration: CLOSE_DURATION, ease: 'power2.inOut' }, doorStart)
    }
    if (images.length) {
      tl.to(images, { scale: 1, duration: CLOSE_DURATION, ease: 'power2.inOut' }, doorStart)
    }
    // Le bouton "+" et l'overlay réapparaissent sur la fin du mouvement.
    if (fadeTargets.length) {
      tl.to(fadeTargets, { autoAlpha: 1, duration: 0.4, ease: 'power1.out' }, '>-0.3')
    }
  }, [enabled, getTargets, revealRef, onClosed])

  return { open, close }
}
