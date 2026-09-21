import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'

import { navigation } from '../../../data/navigation'
import { useHeroOpenSequence } from '../../../hooks/useHeroOpenSequence'
import { usePrefersReducedMotion } from '../../../hooks/usePrefersReducedMotion'
import heroPhoto from '../../../assets/images/hero/home-hero.jpg'
import './HeroPinned.scss'

// Expérimental : remplace temporairement le scroll-nav en roue par une
// séquence déclenchée au clic (zoom caméra puis porte qui s'ouvre sur le
// menu). L'ancien hook useHeroScrollTimeline reste dans le projet pour
// pouvoir revenir en arrière si cette version ne convient pas.
function HeroPinned() {
  const sectionRef = useRef(null)
  const logoRef = useRef(null)
  const buttonRef = useRef(null)
  const overlayRef = useRef(null)
  const leftHalfRef = useRef(null)
  const rightHalfRef = useRef(null)
  const leftImgRef = useRef(null)
  const rightImgRef = useRef(null)
  const menuRef = useRef(null)

  const [isOpen, setIsOpen] = useState(false)
  const prefersReducedMotion = usePrefersReducedMotion()

  const handleOpened = useCallback(() => setIsOpen(true), [])

  const triggerOpen = useHeroOpenSequence({
    leftHalfRef,
    rightHalfRef,
    leftImgRef,
    rightImgRef,
    fadeOutRefs: [buttonRef, overlayRef],
    onOpened: handleOpened,
    enabled: !prefersReducedMotion,
  })

  // Une fois le menu monté (après l'ouverture de la porte), révélation en
  // cascade des liens — jamais liée au scroll, purement déclenchée par l'état.
  useLayoutEffect(() => {
    if (!isOpen || !menuRef.current) return undefined

    const ctx = gsap.context(() => {
      const links = gsap.utils.toArray('.hero-open__menu-item', menuRef.current)
      gsap.fromTo(
        links,
        { autoAlpha: 0, y: 20 },
        { autoAlpha: 1, y: 0, duration: 0.55, ease: 'power2.out', stagger: 0.09 },
      )
    }, menuRef)

    return () => ctx.revert()
  }, [isOpen])

  if (prefersReducedMotion) {
    return (
      <section id="main-content" className="hero-pinned">
        <img className="hero-pinned__photo" src={heroPhoto} alt="" aria-hidden="true" />
        <div className="hero-pinned__overlay" aria-hidden="true" />
        <p className="hero-pinned__logo">MAHJO</p>
        <nav className="hero-pinned__static-list-wrap" aria-label="Navigation principale">
          <ul className="hero-pinned__static-list">
            {navigation.map((item) => (
              <li key={item.path}>
                <Link to={item.path}>
                  <span className="hero-pinned__item-index">{item.index}</span>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </section>
    )
  }

  return (
    <section ref={sectionRef} id="main-content" className="hero-pinned">
      <div ref={menuRef} className="hero-open__reveal">
        {isOpen && (
          <nav className="hero-open__menu" aria-label="Navigation principale">
            {navigation.map((item) => (
              <Link key={item.path} to={item.path} className="hero-open__menu-item">
                <span className="hero-open__menu-index">{item.index}</span>
                {item.label}
              </Link>
            ))}
          </nav>
        )}
      </div>

      <div ref={leftHalfRef} className="hero-open__photo-half hero-open__photo-half--left">
        <img ref={leftImgRef} className="hero-open__photo-img" src={heroPhoto} alt="" />
      </div>
      <div ref={rightHalfRef} className="hero-open__photo-half hero-open__photo-half--right">
        <img ref={rightImgRef} className="hero-open__photo-img" src={heroPhoto} alt="" />
      </div>
      <div ref={overlayRef} className="hero-pinned__overlay" aria-hidden="true" />

      <p ref={logoRef} className="hero-pinned__logo">
        MAHJO
      </p>

      <button
        ref={buttonRef}
        type="button"
        className="hero-open__trigger"
        aria-label="Découvrir MAHJO"
        onClick={() => {
          if (buttonRef.current) buttonRef.current.disabled = true
          triggerOpen()
        }}
      >
        <span aria-hidden="true">+</span>
      </button>
    </section>
  )
}

export default HeroPinned
