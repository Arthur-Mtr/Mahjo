import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'

// =============================================================================
// Géométrie de la roue (coverflow 3D)
// =============================================================================
//
// Les pochettes sont posées sur une roue horizontale virtuelle, dont l'axe est
// vertical : vue de face, la pochette du centre est de face et au premier plan,
// les voisines sont décalées sur les côtés, plus petites, inclinées (rotation
// autour de l'axe vertical) et reculées en profondeur.
//
// Tout se calcule à partir d'un nombre : `position`, la position CONTINUE de la
// roue, exprimée en "pochettes". Elle vaut un entier quand la roue est au repos
// (la pochette `position` est alors au centre) et passe par toutes les valeurs
// intermédiaires pendant un glissement ou une animation : c'est ce qui donne
// une rotation continue, réversible, au lieu d'un simple remplacement.
//
// Pour chaque pochette, l'écart `d` à la pochette centrale (négatif à gauche,
// positif à droite, fractionnaire pendant le mouvement) donne toute sa pose.
// L'écart est "enroulé" : la roue boucle, la dernière pochette est la voisine de
// gauche de la première. Valeurs ci-dessous, à ajuster pour changer l'effet.
const GEOMETRY = {
  stepDeg: 34, // angle, sur la roue, entre deux pochettes voisines
  radius: 1.55, // rayon de la roue, en largeurs de pochette
  rotationPerStep: 48, // inclinaison (rotateY) de la pochette, par cran d'écart
  maxRotation: 62, // inclinaison maximale, en degrés
  extraDepth: 0.15, // recul supplémentaire par cran, en largeurs de pochette
  scaleLoss: 0.2, // taille perdue par cran d'écart
  minScale: 0.5, // taille minimale
  fadeSteps: 3, // nombre de crans au-delà duquel une pochette est invisible
}

const TO_RAD = Math.PI / 180
const CLICK_THRESHOLD = 6 // px : en deçà, c'est un clic, pas un glissement
const VELOCITY_WINDOW_MS = 100 // fenêtre sur laquelle la vitesse du geste est mesurée
const INERTIA_SECONDS = 0.28 // distance d'élan ajoutée au relâchement : vitesse x cette durée
const MAX_THROW = 1.2 // élan maximal, en pochettes

// Ramène `value` dans l'intervalle [-count/2, count/2[ : l'écart le plus court
// entre deux pochettes sur une roue de `count` pochettes.
const wrap = (value, count) => ((((value + count / 2) % count) + count) % count) - count / 2

/**
 * Pose (position, rotation, taille, transparence) d'une pochette dont l'écart au
 * centre est `d`, pour une pochette de `width` pixels de large et une roue de
 * `count` pochettes. C'est la seule fonction de géométrie : la rotation du
 * coverflow n'est que cette fonction appliquée à chaque pochette, à chaque image.
 */
function poseFor(d, width, count) {
  const g = GEOMETRY
  const absolute = Math.abs(d)
  const angle = d * g.stepDeg * TO_RAD
  const radius = g.radius * width

  // Fondu : une pochette disparaît avant que l'enroulement ne la fasse passer
  // d'un côté à l'autre (sinon on la verrait sauter). Avec peu de pochettes,
  // cette limite est donc plus proche.
  const fadeLimit = Math.min(g.fadeSteps, count / 2)
  const opacity = Math.max(0, 1 - (absolute / fadeLimit) ** 2)

  return {
    x: radius * Math.sin(angle), // décalage latéral, sur le cercle de la roue
    z: -radius * (1 - Math.cos(angle)) - absolute * g.extraDepth * width, // recul en profondeur
    rotationY: Math.max(-g.maxRotation, Math.min(g.maxRotation, d * g.rotationPerStep)),
    scale: Math.max(g.minScale, 1 - g.scaleLoss * Math.min(absolute, g.fadeSteps)),
    opacity,
    zIndex: Math.round(1000 - absolute * 100), // au centre : au premier plan
  }
}

// Géométrie 3D de la roue de pochettes (par défaut) : la pose de chaque pochette, et
// le nombre de pixels de glissement qui font avancer la roue d'un cran.
export const COVERFLOW_GEOMETRY = {
  poseFor,
  stepPixels: (width) => Math.max(1, GEOMETRY.radius * width * Math.sin(GEOMETRY.stepDeg * TO_RAD)),
}

// Géométrie "à plat" : les éléments sont alignés sur une ligne, sans perspective ni
// rotation. Celui du centre est le plus grand ; les voisins rapetissent, s'estompent
// et s'écartent d'un peu plus que leur largeur (voir ui/VideoCarousel).
const FLAT = {
  spacing: 1.06, // distance entre deux voisins, en largeurs d'élément
  scaleLoss: 0.2, // taille perdue par cran d'écart
  minScale: 0.62, // taille minimale
  fadeSteps: 2.2, // nombre de crans au-delà duquel un élément est invisible
}

export const FLAT_GEOMETRY = {
  poseFor(d, width, count) {
    const absolute = Math.abs(d)
    // Même règle que la roue 3D : avec peu d'éléments, le fondu s'achève avant que
    // l'enroulement ne fasse passer un élément d'un côté à l'autre.
    const fadeLimit = Math.min(FLAT.fadeSteps, count / 2)

    return {
      x: d * FLAT.spacing * width,
      scale: Math.max(FLAT.minScale, 1 - FLAT.scaleLoss * Math.min(absolute, 2)),
      opacity: Math.max(0, 1 - (absolute / fadeLimit) ** 2),
      zIndex: Math.round(1000 - absolute * 100),
    }
  },
  stepPixels: (width) => Math.max(1, FLAT.spacing * width),
}

/**
 * Fait tourner une roue de pochettes (coverflow 3D) : voir la géométrie
 * ci-dessus. Le hook s'occupe du mouvement ; le style (perspective, taille des
 * pochettes) est dans CoverflowCarousel.scss.
 *
 * Interactions, toutes basées sur la même `position` continue :
 *   - glissement à la souris et au doigt, par Pointer Events : la roue suit le
 *     geste ; au relâchement elle part avec un peu d'élan, ralentit, puis se
 *     cale sur la pochette la plus proche du centre ;
 *   - `prev` / `next` (flèches) : rotation animée jusqu'à la pochette voisine ;
 *   - `goTo(index)` : rotation animée jusqu'à une pochette précise (clic sur une
 *     pochette latérale) ;
 *   - clavier : géré par le composant, qui appelle `prev` / `next`.
 *
 * Un glissement qui se termine sur un élément cliquable ne le déclenche pas :
 * on distingue un clic (déplacement de moins de 6 px) d'un vrai glissement.
 * Une seule animation à la fois : chaque nouveau geste ou nouvelle commande
 * interrompt la précédente.
 *
 * @param stageRef       Élément qui contient les pochettes (ses enfants directs).
 *                       Les gestes sont captés sur son parent (la fenêtre).
 * @param count          Nombre de pochettes.
 * @param geometry       La géométrie (pose des éléments et pas de glissement) :
 *                       COVERFLOW_GEOMETRY (roue 3D, par défaut) ou FLAT_GEOMETRY (ligne à plat).
 * @param reducedMotion  `true` si l'utilisateur préfère un mouvement réduit :
 *                       les commandes sautent directement, sans animation (le
 *                       glissement, lui, suit le geste).
 * @param onActiveChange Appelée avec l'indice de la pochette du centre à chaque
 *                       fois qu'il change, y compris en cours de rotation.
 * @returns { prev, next, goTo, activeIndex }
 */
export function useCoverflow({ stageRef, count, reducedMotion, onActiveChange, geometry = COVERFLOW_GEOMETRY }) {
  const [activeIndex, setActiveIndex] = useState(0)
  const apiRef = useRef({ prev: () => {}, next: () => {}, goTo: () => {} })
  const onActiveChangeRef = useRef(onActiveChange)

  useLayoutEffect(() => {
    onActiveChangeRef.current = onActiveChange
  }, [onActiveChange])

  useLayoutEffect(() => {
    const stage = stageRef.current
    if (!stage || count < 1) return undefined

    // Les gestes se captent sur la fenêtre (le parent de la scène), pas sur la
    // scène : dans un contexte 3D, une scène transparente placée à z = 0 passerait
    // devant les pochettes reculées (z < 0) et leur volerait les clics.
    const surface = stage.parentElement || stage
    const items = Array.from(stage.children)
    const state = { position: 0 } // position continue de la roue, animée par GSAP
    let width = 0 // largeur d'une pochette, en pixels
    let active = -1 // pochette au centre
    let dragged = false // un glissement vient d'avoir lieu (pour annuler le clic qui suit)

    // Applique la pose de chaque pochette pour la position courante.
    const render = () => {
      items.forEach((item, i) => {
        gsap.set(item, { ...geometry.poseFor(wrap(i - state.position, count), width, count), xPercent: -50, yPercent: -50 })
      })
      const index = ((Math.round(state.position) % count) + count) % count
      if (index !== active) {
        active = index
        items.forEach((item, i) => item.classList.toggle('is-active', i === index))
        setActiveIndex(index)
        onActiveChangeRef.current?.(index)
      }
    }

    const measure = () => {
      width = items[0]?.offsetWidth || 0
      render()
    }

    // Anime la roue jusqu'à `target` (une position entière). Une seule
    // animation à la fois : `overwrite` interrompt la précédente.
    const animateTo = (target, { duration, ease }) => {
      if (reducedMotion) {
        gsap.killTweensOf(state)
        state.position = target
        render()
        return
      }
      gsap.to(state, { position: target, duration, ease, overwrite: true, onUpdate: render })
    }

    const stepTo = (target) => animateTo(target, { duration: 0.85, ease: 'power3.inOut' })

    apiRef.current = {
      prev: () => stepTo(Math.round(state.position) - 1),
      next: () => stepTo(Math.round(state.position) + 1),
      // Chemin le plus court sur la roue jusqu'à la pochette `index`.
      goTo: (index) => stepTo(Math.round(state.position) + wrap(index - state.position, count)),
    }

    // --- Glissement (Pointer Events) ------------------------------------------
    let gesture = null // { id, startX, lastX, startPosition, moved, samples }

    const stepPixels = () => geometry.stepPixels(width)

    const onPointerDown = (event) => {
      if (event.button !== undefined && event.button !== 0 && event.pointerType === 'mouse') return
      gsap.killTweensOf(state) // on reprend la main sur une animation en cours
      gesture = {
        id: event.pointerId,
        startX: event.clientX,
        startPosition: state.position,
        moved: false,
        samples: [{ t: performance.now(), x: event.clientX }],
      }
    }

    const onPointerMove = (event) => {
      if (!gesture || event.pointerId !== gesture.id) return
      const dx = event.clientX - gesture.startX
      if (!gesture.moved) {
        if (Math.abs(dx) < CLICK_THRESHOLD) return
        gesture.moved = true
        dragged = true
        // Capture du pointeur seulement à partir d'ici : plus tôt, elle
        // détournerait le clic vers la scène et un simple clic sur une pochette
        // ne fonctionnerait plus.
        surface.setPointerCapture?.(event.pointerId)
        surface.classList.add('is-dragging')
      }
      // Glisser vers la gauche (dx < 0) fait avancer la roue (position plus grande).
      state.position = gesture.startPosition - dx / stepPixels()
      const now = performance.now()
      gesture.samples.push({ t: now, x: event.clientX })
      while (gesture.samples.length > 2 && now - gesture.samples[0].t > VELOCITY_WINDOW_MS) gesture.samples.shift()
      render()
    }

    const endGesture = (event) => {
      if (!gesture || event.pointerId !== gesture.id) return
      const { moved, samples } = gesture
      gesture = null
      surface.classList.remove('is-dragging')
      surface.releasePointerCapture?.(event.pointerId)
      // Le clic éventuel arrive juste après le relâchement : on attend la fin
      // de ce tour pour "oublier" le glissement.
      window.setTimeout(() => {
        dragged = false
      }, 0)
      if (!moved) return

      // Vitesse du geste (en pochettes par seconde), puis élan et calage sur la
      // pochette entière la plus proche de l'arrivée.
      const first = samples[0]
      const last = samples[samples.length - 1]
      const seconds = Math.max(0.001, (last.t - first.t) / 1000)
      const velocity = -(last.x - first.x) / stepPixels() / seconds
      // L'élan ajoute au plus MAX_THROW pochettes : un geste vif fait avancer d'une
      // ou deux pochettes, jamais d'un tour de roue.
      const throwDistance = Math.max(-MAX_THROW, Math.min(MAX_THROW, velocity * INERTIA_SECONDS))
      const target = Math.round(state.position + throwDistance)
      const distance = Math.abs(target - state.position)
      animateTo(target, { duration: Math.min(1.4, 0.55 + distance * 0.25), ease: 'power3.out' })
    }

    // Un glissement qui finit sur un bouton ne doit pas l'activer (phase de
    // capture : avant le clic du bouton, et avant React).
    const blockClickAfterDrag = (event) => {
      if (dragged) {
        event.preventDefault()
        event.stopPropagation()
      }
    }

    // Empêche le navigateur de lancer son propre glisser-déposer d'image.
    const blockNativeDrag = (event) => event.preventDefault()

    surface.addEventListener('pointerdown', onPointerDown)
    surface.addEventListener('pointermove', onPointerMove)
    surface.addEventListener('pointerup', endGesture)
    surface.addEventListener('pointercancel', endGesture)
    surface.addEventListener('click', blockClickAfterDrag, true)
    surface.addEventListener('dragstart', blockNativeDrag)

    // Si la taille change (fenêtre, rotation de l'écran) : on recalcule la
    // géométrie à partir de la nouvelle largeur de pochette.
    const observer = new ResizeObserver(measure)
    observer.observe(surface)
    items[0] && observer.observe(items[0])

    measure()

    return () => {
      observer.disconnect()
      surface.removeEventListener('pointerdown', onPointerDown)
      surface.removeEventListener('pointermove', onPointerMove)
      surface.removeEventListener('pointerup', endGesture)
      surface.removeEventListener('pointercancel', endGesture)
      surface.removeEventListener('click', blockClickAfterDrag, true)
      surface.removeEventListener('dragstart', blockNativeDrag)
      gsap.killTweensOf(state)
      items.forEach((item) => {
        gsap.set(item, { clearProps: 'all' })
        item.classList.remove('is-active')
      })
      surface.classList.remove('is-dragging')
    }
  }, [stageRef, count, reducedMotion, geometry])

  const prev = useCallback(() => apiRef.current.prev(), [])
  const next = useCallback(() => apiRef.current.next(), [])
  const goTo = useCallback((index) => apiRef.current.goTo(index), [])

  return { prev, next, goTo, activeIndex }
}
