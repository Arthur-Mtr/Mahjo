import { useLayoutEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

// Géométrie de la roue invisible : son centre est hors-écran, à gauche.
// Chaque lien occupe un angle sur sa circonférence ; 0° = position active,
// pile au niveau de l'axe horizontal du centre (le point le plus proche du
// bord droit du cercle, donc le plus lisible côté écran).
const STEP_ANGLE = 24 // écart angulaire entre deux liens consécutifs (deg)
const ENTRY_MARGIN = 46 // angle de départ/arrivée, hors champ (deg)
const FADE_ANGLE = 34 // au-delà de cet écart à 0°, opacité nulle (deg)
const DEG_TO_RAD = Math.PI / 180

// Interpolation douce (smoothstep) pour l'estompage en fonction de l'angle.
function smoothFalloff(distance, max) {
  const t = Math.min(Math.max(distance / max, 0), 1)
  return 1 - t * t * (3 - 2 * t)
}

// Construit et pilote la roue de navigation de la homepage : un seul
// ScrollTrigger (pin + scrub) fait avancer un angle de rotation global ;
// la position (angle/rayon), l'opacité et l'échelle de chaque lien sont
// recalculées à chaque frame à partir de cet angle unique — aucune tween
// ni ScrollTrigger séparé par lien.
export function useHeroScrollTimeline({ sectionRef, items, logoRef, cueRef, onProgress, enabled }) {
  // useLayoutEffect (et non useEffect) est indispensable ici : le pin
  // ScrollTrigger enveloppe la section dans un <div class="pin-spacer">
  // directement dans le DOM réel, hors du contrôle de React. Au démontage
  // (changement de route), ctx.revert() doit défaire ce wrapper de façon
  // synchrone, avant que React ne tente de retirer le nœud — sinon React
  // essaie de détacher un nœud dont le parent réel ne correspond plus à
  // celui qu'il attend, ce qui casse silencieusement le rendu de la route.
  useLayoutEffect(() => {
    if (!enabled || !sectionRef.current) return undefined

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()

      mm.add(
        {
          isMobile: '(max-width: 767px)',
          isTablet: '(min-width: 768px) and (max-width: 1023px)',
          isDesktop: '(min-width: 1024px)',
        },
        (context) => {
          const { isMobile, isTablet } = context.conditions
          const vhRatio = isMobile ? 0.7 : isTablet ? 0.85 : 1
          const radius = isMobile ? 360 : isTablet ? 460 : 520
          const pivotX = isMobile ? 24 : isTablet ? 48 : 64
          const total = items.length
          const totalSweep = (total - 1) * STEP_ANGLE + ENTRY_MARGIN * 2

          let activeIndex = -1

          const positionItems = (wheelAngle) => {
            let closestIndex = 0
            let closestDistance = Infinity

            items.forEach((item, i) => {
              const el = item.ref.current
              if (!el) return

              const angle = i * STEP_ANGLE - wheelAngle
              const distance = Math.abs(angle)
              if (distance < closestDistance) {
                closestDistance = distance
                closestIndex = i
              }

              const rad = angle * DEG_TO_RAD
              const x = pivotX - radius * (1 - Math.cos(rad))
              const y = radius * Math.sin(rad)
              const opacity = smoothFalloff(distance, FADE_ANGLE)
              const scale = 0.85 + 0.15 * opacity

              el.style.left = `${x}px`
              el.style.top = `calc(50% + ${y}px)`
              el.style.opacity = opacity
              el.style.scale = String(scale)
            })

            if (closestIndex !== activeIndex) {
              const previous = items[activeIndex]?.ref.current
              if (previous) {
                previous.classList.remove('is-active')
                previous.setAttribute('tabindex', '-1')
                previous.setAttribute('aria-hidden', 'true')
              }
              const next = items[closestIndex]?.ref.current
              if (next) {
                next.classList.add('is-active')
                next.removeAttribute('tabindex')
                next.removeAttribute('aria-hidden')
              }
              activeIndex = closestIndex
            }
          }

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top top',
              end: () => `+=${window.innerHeight * vhRatio * total}`,
              scrub: 1,
              pin: true,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                onProgress?.(self.progress)
                positionItems(self.progress * totalSweep - ENTRY_MARGIN)
              },
            },
          })

          if (logoRef?.current) {
            tl.to(logoRef.current, { opacity: 0.4, duration: 0.3, ease: 'power1.out' }, 0)
          }
          if (cueRef?.current) {
            tl.to(cueRef.current, { autoAlpha: 0, y: 10, duration: 0.2 }, 0)
          }

          // Position initiale (avant tout scroll), sans attendre le premier onUpdate.
          positionItems(-ENTRY_MARGIN)

          return () => tl.scrollTrigger?.kill()
        },
      )
    }, sectionRef)

    return () => ctx.revert()
  }, [enabled, sectionRef, items, logoRef, cueRef, onProgress])
}
