import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import gsap from 'gsap'

import HomeContent from '../HomeContent/HomeContent'
import { REVEAL_ITEM_SELECTOR, useHeroOpenSequence } from '../../../hooks/useHeroOpenSequence'
import { usePrefersReducedMotion } from '../../../hooks/usePrefersReducedMotion'
import heroPhoto from '../../../assets/images/hero/home-hero.jpg'
import './HeroPinned.scss'

/**
 * Homepage : une photo plein écran avec un bouton central discret. Au clic,
 * une séquence GSAP (voir useHeroOpenSequence) fait un zoom caméra sur la
 * photo pendant qu'elle se scinde en deux et glisse comme une porte,
 * révélant un fond de couleur uni sur lequel apparaît le contenu de la page
 * (logo, navigation, bouton STREAM, newsletter — voir HomeContent). Cliquer
 * sur le logo, une fois la porte ouverte, rejoue le mouvement à l'envers
 * pour revenir à la photo.
 *
 * Deux rendus bien distincts cohabitent dans ce composant :
 * - le rendu normal ci-dessous (photo scindée + bouton "+" + contenu animé) ;
 * - un rendu entièrement statique si l'utilisateur préfère un mouvement
 *   réduit (voir le premier `if`) : le contenu est visible d'emblée sur le
 *   fond uni, sans photo, sans porte, sans bouton à actionner.
 */
function HeroPinned() {
  // Refs vers les éléments que useHeroOpenSequence anime directement en
  // manipulant le DOM (voir ce hook pour le détail des tweens GSAP).
  const buttonRef = useRef(null) // le bouton "+" central
  const overlayRef = useRef(null) // dégradé sombre en bas de la photo (lisibilité)
  const leftHalfRef = useRef(null) // moitié gauche de la porte (clip-path)
  const rightHalfRef = useRef(null) // moitié droite de la porte (clip-path)
  const leftImgRef = useRef(null) // <img> à l'intérieur de la moitié gauche (zoom)
  const rightImgRef = useRef(null) // <img> à l'intérieur de la moitié droite (zoom)
  const revealRef = useRef(null) // conteneur du contenu révélé, pour y retrouver ses zones

  // Quand on arrive ici via une redirection portant `state={{ startOpen: true }}`
  // (voir la route "*" dans App.jsx : ancienne adresse d'une page supprimée),
  // on retombe directement sur le contenu, porte déjà ouverte, sans devoir
  // recliquer sur le "+". Une arrivée directe sur le site (ou un lien
  // partagé) n'a pas ce state : on repart de la photo fermée.
  const { state: navState } = useLocation()
  const startsOpen = Boolean(navState?.startOpen)

  // `isOpen` ne pilote aucune animation : il décide seulement si le contenu
  // (de vrais liens, un formulaire...) doit être monté dans le DOM. Le
  // mouvement visuel lui-même est entièrement géré par GSAP, en dehors du
  // cycle de rendu React — voir useHeroOpenSequence.
  const [isOpen, setIsOpen] = useState(startsOpen)
  const prefersReducedMotion = usePrefersReducedMotion()

  // Appelés par useHeroOpenSequence une fois chaque mouvement terminé.
  const handleOpened = useCallback(() => setIsOpen(true), [])
  const handleClosed = useCallback(() => {
    setIsOpen(false)
    if (buttonRef.current) buttonRef.current.disabled = false
  }, [])

  const { open, close } = useHeroOpenSequence({
    leftHalfRef,
    rightHalfRef,
    leftImgRef,
    rightImgRef,
    fadeOutRefs: [buttonRef, overlayRef],
    revealRef,
    onOpened: handleOpened,
    onClosed: handleClosed,
    enabled: !prefersReducedMotion,
    startsOpen,
  })

  // Signale l'état à la feuille de style via `data-hero-open` sur <html> :
  // quand le contenu est affiché, il porte son propre grand logo, et le
  // petit logo fixe de SiteLogo se masque (voir SiteLogo.scss).
  // (Dans la version statique reduced-motion, le contenu est toujours affiché.)
  useLayoutEffect(() => {
    document.documentElement.dataset.heroOpen = String(isOpen || prefersReducedMotion)
  }, [isOpen, prefersReducedMotion])

  // Si on quitte la homepage (démontage), on retire ce signal.
  useLayoutEffect(() => {
    return () => {
      delete document.documentElement.dataset.heroOpen
    }
  }, [])

  // Une fois le contenu monté (isOpen passe à true après l'ouverture de la
  // porte), révèle ses zones une par une. C'est un simple effet déclenché par
  // l'état, indépendant de la timeline d'ouverture elle-même.
  useLayoutEffect(() => {
    if (!isOpen || !revealRef.current) return undefined

    const ctx = gsap.context(() => {
      const zones = gsap.utils.toArray(REVEAL_ITEM_SELECTOR, revealRef.current)
      gsap.fromTo(
        zones,
        { autoAlpha: 0, y: 20 },
        { autoAlpha: 1, y: 0, duration: 0.7, ease: 'power2.out', stagger: 0.18 },
      )
    }, revealRef)

    return () => ctx.revert()
  }, [isOpen])

  // --- Repli accessibilité : prefers-reduced-motion -----------------------
  // Aucune animation : le contenu est directement affiché sur le fond uni.
  // Pas de photo ni de porte, donc pas de logo cliquable (rien à refermer).
  if (prefersReducedMotion) {
    return (
      <section id="main-content" className="hero-pinned">
        <div className="hero-open__reveal">
          <HomeContent />
        </div>
      </section>
    )
  }

  // --- Rendu normal : photo scindée + bouton + contenu animé ---------------
  return (
    <section id="main-content" className="hero-pinned">
      {/* Le fond de couleur révélé par la porte. Toujours présent, mais
          recouvert entièrement par les deux <img> ci-dessous tant que la
          porte est fermée. Son contenu n'est monté dans le DOM que pendant
          que la porte est ouverte : il n'a pas besoin d'exister avant (et ne
          doit pas rester focusable après). */}
      <div ref={revealRef} className="hero-open__reveal">
        {isOpen && <HomeContent onLogoClick={close} />}
      </div>

      {/* La photo est dupliquée dans deux <img> identiques, chacune recadrée
          à 50% de l'écran par clip-path (voir HeroPinned.scss). Superposées,
          elles ne forment qu'une seule photo — jusqu'à ce que useHeroOpenSequence
          traduise chaque moitié de son côté pour l'effet de porte. */}
      <div ref={leftHalfRef} className="hero-open__photo-half hero-open__photo-half--left">
        <img ref={leftImgRef} className="hero-open__photo-img" src={heroPhoto} alt="" />
      </div>
      <div ref={rightHalfRef} className="hero-open__photo-half hero-open__photo-half--right">
        <img ref={rightImgRef} className="hero-open__photo-img" src={heroPhoto} alt="" />
      </div>

      {/* Dégradé sombre en bas de la photo, pour que le bouton reste lisible
          quelle que soit la zone de l'image derrière lui. */}
      <div ref={overlayRef} className="hero-pinned__overlay" aria-hidden="true" />

      <button
        ref={buttonRef}
        type="button"
        className="hero-open__trigger"
        aria-label="Découvrir MAHJO"
        onClick={() => {
          // Désactivé immédiatement pour empêcher un second clic pendant que
          // la séquence tourne déjà (useHeroOpenSequence s'en protège aussi,
          // mais autant éviter l'appel inutile). Réactivé par handleClosed
          // une fois la fermeture terminée.
          if (buttonRef.current) buttonRef.current.disabled = true
          open()
        }}
      >
        <span aria-hidden="true">+</span>
      </button>
    </section>
  )
}

export default HeroPinned
