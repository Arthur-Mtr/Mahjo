import { useEffect, useRef } from 'react'

import FrameMarks from '../FrameMarks/FrameMarks'
import { FLAT_GEOMETRY, useCoverflow } from '../../../hooks/useCoverflow'
import { usePrefersReducedMotion } from '../../../hooks/usePrefersReducedMotion'
import './VideoCarousel.scss'

/**
 * Carrousel de vidéos verticales (9:16), alignées à plat : la carte du centre est la
 * plus grande, ses voisines rapetissent et s'estompent de chaque côté. On le fait
 * tourner en glissant (souris ou doigt), avec les deux flèches, avec les touches
 * gauche / droite, ou en cliquant sur une carte voisine. Le mouvement est celui de
 * hooks/useCoverflow.js, avec la géométrie à plat.
 *
 * Lecture : seule la vidéo du centre joue (muette, en boucle), et seulement quand le
 * carrousel est à l'écran ; les autres cartes montrent leur image fixe (`poster`). La
 * carte du centre est entourée de marques de coin, comme un viseur de caméra.
 * Chaque vidéo ne se télécharge qu'au moment où elle est jouée, dans la version
 * adaptée à l'écran (plus légère sur téléphone). Si l'utilisateur préfère un
 * mouvement réduit, aucune vidéo ne se lance : on ne voit que les images fixes.
 *
 * @param items  Les cartes : [{ id, src, srcMobile, poster, position, placeholder }]
 *               (voir data/videos.js). Sans `src`, un cadre neutre avec le texte
 *               `placeholder` occupe la place de la carte.
 * @param label  Nom du carrousel, pour les lecteurs d'écran.
 */
function VideoCarousel({ items, label = 'Vidéos' }) {
  const stageRef = useRef(null)
  const videoRefs = useRef([])
  // État lu par les observateurs et les écouteurs vidéo (qui ne se relancent pas à
  // chaque rendu) : la carte du centre, et si le carrousel est proche / à l'écran.
  const stateRef = useRef({ active: 0, near: false, inView: false })
  // Les fonctions de lecture, créées par le premier effet et appelées par le second.
  const playbackRef = useRef({ sync: () => {}, ensureSrc: () => {} })
  const prefersReducedMotion = usePrefersReducedMotion()
  const { prev, next, goTo, activeIndex } = useCoverflow({
    stageRef,
    count: items.length,
    reducedMotion: prefersReducedMotion,
    geometry: FLAT_GEOMETRY,
  })

  // --- Lecture : seule la vidéo du centre joue --------------------------------
  useEffect(() => {
    if (prefersReducedMotion) return undefined

    // La source n'est posée qu'une fois, et toujours avant de lancer la lecture.
    const ensureSrc = (index) => {
      const video = videoRefs.current[index]
      const item = items[index]
      if (!video || !item.src || video.getAttribute('src')) return
      const isPhone = window.matchMedia('(max-width: 767px)').matches
      video.src = (isPhone && item.srcMobile) || item.src
    }

    // Met chaque vidéo dans son état : celle du centre joue (si le carrousel est à
    // l'écran), les autres sont arrêtées et remises au début.
    const sync = () => {
      const { active, inView } = stateRef.current
      videoRefs.current.forEach((video, index) => {
        if (!video) return
        if (index === active && inView) {
          ensureSrc(index)
          video.play().catch(() => {}) // refusée par le navigateur : l'image fixe reste affichée
        } else if (!video.paused || video.currentTime > 0) {
          video.pause()
          video.currentTime = 0
        }
      })
    }
    playbackRef.current = { sync, ensureSrc }

    // Une vidéo qui vient d'être chargée démarre dès qu'elle est prête, si c'est son tour.
    const videos = videoRefs.current.filter(Boolean)
    // La vidéo n'est visible (au-dessus de l'image fixe) que pendant qu'elle joue.
    const show = (event) => event.currentTarget.classList.add('is-playing')
    const hide = (event) => event.currentTarget.classList.remove('is-playing')
    videos.forEach((video) => {
      video.addEventListener('canplay', sync)
      video.addEventListener('playing', show)
      video.addEventListener('pause', hide)
    })

    const viewport = stageRef.current?.parentElement
    if (!viewport) return undefined

    // Chargement : dès qu'on est à moins d'un écran du carrousel, on prépare la carte du centre.
    const preloader = new IntersectionObserver(
      ([entry]) => {
        stateRef.current.near = entry.isIntersecting
        if (entry.isIntersecting) ensureSrc(stateRef.current.active)
      },
      { rootMargin: '100% 0px' },
    )

    // Lecture : seulement tant qu'une partie du carrousel est visible.
    const player = new IntersectionObserver(([entry]) => {
      stateRef.current.inView = entry.isIntersecting
      sync()
    })

    preloader.observe(viewport)
    player.observe(viewport)
    return () => {
      videos.forEach((video) => {
        video.removeEventListener('canplay', sync)
        video.removeEventListener('playing', show)
        video.removeEventListener('pause', hide)
        video.pause()
      })
      preloader.disconnect()
      player.disconnect()
    }
  }, [items, prefersReducedMotion])

  // Quand la carte du centre change : la nouvelle joue, les autres s'arrêtent.
  useEffect(() => {
    stateRef.current.active = activeIndex
    if (stateRef.current.near) playbackRef.current.ensureSrc(activeIndex)
    playbackRef.current.sync()
  }, [activeIndex])

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      prev()
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      next()
    }
  }

  return (
    <div
      className="video-carousel"
      role="region"
      aria-roledescription="carrousel"
      aria-label={label}
      onKeyDown={handleKeyDown}
    >
      <button
        type="button"
        className="video-carousel__arrow video-carousel__arrow--prev"
        aria-label="Vidéo précédente"
        onClick={prev}
      >
        <svg viewBox="0 0 24 12" aria-hidden="true" focusable="false">
          <path d="M24 6 H2 M7 1 L2 6 L7 11" fill="none" stroke="currentColor" strokeWidth="1.2" />
        </svg>
      </button>

      <div className="video-carousel__viewport">
        <ul ref={stageRef} className="video-carousel__stage">
          {items.map((item, index) => (
            <li key={item.id} className="video-carousel__item">
              <button
                type="button"
                className="video-carousel__card"
                aria-label={index === activeIndex ? `${label} : vidéo ${index + 1}` : `Afficher la vidéo ${index + 1}`}
                aria-current={index === activeIndex ? 'true' : undefined}
                onClick={() => goTo(index)}
              >
                {item.src ? (
                  // L'image fixe est toujours dessous ; la vidéo apparaît par-dessus
                  // seulement pendant qu'elle joue (classe `is-playing`, voir plus haut).
                  <span className="video-carousel__frame" style={{ '--position': item.position ?? '50% 50%' }}>
                    {item.poster && <img className="video-carousel__media" src={item.poster} alt="" draggable={false} />}
                    <video
                      ref={(element) => {
                        videoRefs.current[index] = element
                      }}
                      className="video-carousel__media video-carousel__video"
                      muted
                      loop
                      playsInline
                      tabIndex={-1}
                    />
                  </span>
                ) : (
                  // Cadre neutre, en attendant la vidéo : purement décoratif.
                  <span className="video-carousel__frame video-carousel__frame--empty" aria-hidden="true">
                    <span>{item.placeholder}</span>
                  </span>
                )}
              </button>

              {/* Marques de coin, visibles seulement sur la carte du centre. */}
              <FrameMarks className="video-carousel__marks" />
            </li>
          ))}
        </ul>
      </div>

      <button
        type="button"
        className="video-carousel__arrow video-carousel__arrow--next"
        aria-label="Vidéo suivante"
        onClick={next}
      >
        <svg viewBox="0 0 24 12" aria-hidden="true" focusable="false">
          <path d="M0 6 H22 M17 1 L22 6 L17 11" fill="none" stroke="currentColor" strokeWidth="1.2" />
        </svg>
      </button>

      {/* Annonce, pour les lecteurs d'écran, la vidéo qui vient d'arriver au centre. */}
      <p className="sr-only" role="status" aria-live="polite">
        {`Vidéo ${activeIndex + 1} sur ${items.length}`}
      </p>
    </div>
  )
}

export default VideoCarousel
