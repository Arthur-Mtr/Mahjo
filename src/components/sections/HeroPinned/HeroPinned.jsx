import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocation } from 'react-router-dom'
import gsap from 'gsap'

import HomeContent from '../HomeContent/HomeContent'
import { REVEAL_ITEM_SELECTOR, useHeroOpenSequence } from '../../../hooks/useHeroOpenSequence'
import { SPLIT_EVENT, useHeroVideo } from '../../../hooks/useHeroVideo'
import { usePrefersReducedMotion } from '../../../hooks/usePrefersReducedMotion'
import { heroButton, heroPhoto, heroVideo } from '../../../data/hero'
import flowerIcon from '../../../assets/images/brand/fleur.png'
import './HeroPinned.scss'

// Délai entre le clic et l'ouverture de la porte, avec le bouton "viseur" : le temps du
// verrouillage et du flash (voir `hero-finder-lock` et `hero-flash` dans HeroPinned.scss).
const LOCK_DELAY_MS = 550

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
  const { t } = useTranslation()
  // Refs vers les éléments que useHeroOpenSequence anime directement en
  // manipulant le DOM (voir ce hook pour le détail des tweens GSAP).
  const buttonRef = useRef(null) // le bouton "+" central
  const overlayRef = useRef(null) // dégradé sombre en bas de la photo (lisibilité)
  const leftHalfRef = useRef(null) // moitié gauche de la porte (clip-path)
  const rightHalfRef = useRef(null) // moitié droite de la porte (clip-path)
  const leftImgRef = useRef(null) // <img> à l'intérieur de la moitié gauche (zoom)
  const rightImgRef = useRef(null) // <img> à l'intérieur de la moitié droite (zoom)
  const revealRef = useRef(null) // conteneur du contenu révélé, pour y retrouver ses zones
  const sectionRef = useRef(null) // la section, qui porte `data-split` (voir plus bas)
  const videoRef = useRef(null) // la <video> d'accueil, d'un seul tenant (s'il y en a une)
  const leftCanvasRef = useRef(null) // copie de sa moitié gauche, dans la moitié gauche de la porte
  const rightCanvasRef = useRef(null) // copie de sa moitié droite, dans la moitié droite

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
    // La porte est refermée : la vidéo d'un seul tenant reprend la place des deux moitiés.
    if (sectionRef.current) {
      delete sectionRef.current.dataset.split
      delete sectionRef.current.dataset.lock
    }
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

  // Vidéo d'accueil (facultative) : elle joue tant que les moitiés de la porte sont à
  // l'écran, et s'arrête une fois la porte ouverte.
  useHeroVideo({
    videoRef,
    leftCanvasRef,
    rightCanvasRef,
    video: heroVideo,
    active: !isOpen && !prefersReducedMotion,
  })

  // Au clic sur le bouton : le viseur se verrouille et déclenche un flash (voir HeroPinned.scss),
  // puis la porte s'ouvre. Les autres styles de bouton ouvrent aussitôt.
  const openTimerRef = useRef(0)
  const handleTriggerClick = () => {
    // Désactivé immédiatement pour empêcher un second clic pendant que
    // la séquence tourne déjà (useHeroOpenSequence s'en protège aussi,
    // mais autant éviter l'appel inutile). Réactivé par handleClosed
    // une fois la fermeture terminée.
    if (buttonRef.current) buttonRef.current.disabled = true
    const delay = heroButton === 'viseur' ? LOCK_DELAY_MS : 0
    if (delay && sectionRef.current) sectionRef.current.dataset.lock = 'true'

    openTimerRef.current = window.setTimeout(() => {
      // La vidéo d'un seul tenant s'efface, remplacée par les deux moitiés (voir useHeroVideo).
      videoRef.current?.dispatchEvent(new Event(SPLIT_EVENT))
      if (sectionRef.current) sectionRef.current.dataset.split = 'true'
      open()
    }, delay)
  }
  useLayoutEffect(() => () => window.clearTimeout(openTimerRef.current), [])

  // Signale l'état à la feuille de style via `data-hero-open` sur <html> :
  // tant que la porte est fermée, la page ne défile pas (voir useLenis et _reset.scss).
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
      <section className="hero-pinned">
        <div className="hero-open__reveal">
          <HomeContent />
        </div>
      </section>
    )
  }

  // --- Rendu normal : photo scindée + bouton + contenu animé ---------------
  return (
    // `data-split` : la porte est ouverte ou s'ouvre, la vidéo d'un seul tenant s'efface et
    // laisse voir les deux moitiés. Posé au clic et retiré à la fermeture, directement sur
    // le DOM comme le reste de la séquence ; seule l'arrivée porte déjà ouverte le pose d'emblée.
    <section ref={sectionRef} className="hero-pinned" data-split={startsOpen ? 'true' : undefined}>
      {/* Le fond de couleur révélé par la porte. Toujours présent, mais
          recouvert entièrement par les deux <img> ci-dessous tant que la
          porte est fermée. Son contenu n'est monté dans le DOM que pendant
          que la porte est ouverte : il n'a pas besoin d'exister avant (et ne
          doit pas rester focusable après). */}
      <div ref={revealRef} className="hero-open__reveal">
        {isOpen && <HomeContent onLogoClick={close} />}
      </div>

      {/* L'image d'accueil est dupliquée dans deux blocs identiques, chacun recadré
          à 50% de l'écran par clip-path (voir HeroPinned.scss). Superposés,
          ils ne forment qu'une seule image — jusqu'à ce que useHeroOpenSequence
          traduise chaque moitié de son côté pour l'effet de porte. S'il y a une
          vidéo d'accueil (data/hero.js), chaque bloc contient aussi un <canvas> qui
          recopie sa moitié de la vidéo (voir useHeroVideo). */}
      <div ref={leftHalfRef} className="hero-open__photo-half hero-open__photo-half--left">
        <div ref={leftImgRef} className="hero-open__photo-img">
          {heroPhoto && <img className="hero-open__media" src={heroPhoto} alt="" />}
          {heroVideo && <canvas ref={leftCanvasRef} className="hero-open__media hero-open__canvas" aria-hidden="true" />}
        </div>
      </div>
      <div ref={rightHalfRef} className="hero-open__photo-half hero-open__photo-half--right">
        <div ref={rightImgRef} className="hero-open__photo-img">
          {heroPhoto && <img className="hero-open__media" src={heroPhoto} alt="" />}
          {heroVideo && <canvas ref={rightCanvasRef} className="hero-open__media hero-open__canvas" aria-hidden="true" />}
        </div>
      </div>

      {/* La vidéo d'accueil, d'un seul tenant : c'est elle qu'on voit tant que la porte
          est fermée, sans coupure au milieu. Muette, en boucle, jamais annoncée aux
          lecteurs d'écran (la source est posée par useHeroVideo). */}
      {heroVideo && (
        <video ref={videoRef} className="hero-open__media hero-open__video" muted loop playsInline tabIndex={-1} aria-hidden="true" />
      )}

      {/* Dégradé sombre en bas de la photo, pour que le bouton reste lisible
          quelle que soit la zone de l'image derrière lui. */}
      <div ref={overlayRef} className="hero-pinned__overlay" aria-hidden="true" />

      <button
        ref={buttonRef}
        type="button"
        className={`hero-open__trigger hero-open__trigger--${heroButton}`}
        aria-label={t('hero.discover')}
        onClick={handleTriggerClick}
      >
        {/* Tout le décor du bouton est décoratif : le bouton a son propre nom (aria-label).
            Deux styles au choix, voir data/hero.js (`heroButton`). */}
        {heroButton === 'poignee' ? (
          // Deux poignées verticales de part et d'autre de la fente de la porte à deux
          // battants : la lumière du dehors filtre entre elles, et s'élargit au survol.
          <span className="hero-open__handle" aria-hidden="true">
            <span className="hero-open__handle-bar hero-open__handle-bar--left">
              <i />
              <i />
            </span>
            <span className="hero-open__handle-light" />
            <span className="hero-open__handle-bar hero-open__handle-bar--right">
              <i />
              <i />
            </span>
          </span>
        ) : heroButton === 'viseur' ? (
          <>
            {/* Viseur de caméra : quatre coins autour d'une croix, qui "se verrouille" au survol. */}
            <span className="hero-open__finder" aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
              <i className="hero-open__finder-cross" />
              <b className="hero-open__finder-ring" />
            </span>
            <span className="hero-open__finder-label" aria-hidden="true">
              MAHJO
            </span>
          </>
        ) : (
          <>
            {/* Un halo qui pulse, et au centre la fleur dans son anneau. */}
            <span className="hero-open__pulse" aria-hidden="true" />
            <span className="hero-open__core" aria-hidden="true">
              <span className="hero-open__icon" style={{ '--icon': `url(${flowerIcon})` }} />
            </span>
            {/* « MAHJO », sous l'anneau : le même mot, au même style, que sous le viseur. */}
            <span className="hero-open__finder-label hero-open__finder-label--orbit" aria-hidden="true">
              MAHJO
            </span>
          </>
        )}
      </button>
    </section>
  )
}

export default HeroPinned
