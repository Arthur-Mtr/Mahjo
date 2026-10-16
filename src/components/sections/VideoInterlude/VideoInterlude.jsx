import { useEffect, useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'

import FrameMarks from '../../ui/FrameMarks/FrameMarks'
import { usePrefersReducedMotion } from '../../../hooks/usePrefersReducedMotion'
import { ScrollTrigger } from '../../../lib/scrollTrigger'
import './VideoInterlude.scss'

/**
 * Interlude vidéo entre deux sections : une vidéo verticale (9:16) qui donne de
 * la vie à l'univers de l'artiste. Contenu dans data/interludes.js.
 *
 * Mise en scène, comme un viseur de caméra :
 *   - ordinateur et tablette : un cadre vertical centré sur le fond rouge, entouré
 *     de quatre marques de coin fines, et une ligne fine qui traverse toute la
 *     page derrière lui ;
 *   - téléphone : le cadre prend toute la largeur de l'écran, de bord à bord, avec
 *     les marques de coin à l'intérieur de l'image.
 *
 * Animation GSAP, liée au scroll (elle avance et recule avec lui) : le cadre
 * s'ouvre depuis une fente verticale, l'image se pose en se recadrant, les marques
 * de coin se resserrent sur le cadre et la ligne se déploie depuis son centre.
 * L'ouverture commence dès que l'interlude entre dans l'écran, puis le cadre
 * reste épinglé au centre : la page ne descend pas tant qu'elle n'est pas
 * terminée. Si l'utilisateur préfère un mouvement réduit, le cadre est fixe,
 * déjà ouvert, sans épinglage.
 *
 * Tant qu'aucune vidéo n'est fournie, un cadre neutre occupe exactement la place
 * prévue. Une fois la vidéo renseignée :
 *   - elle ne se télécharge que lorsqu'on approche de l'interlude, dans la version
 *     adaptée à l'écran (plus légère sur téléphone) ;
 *   - elle ne joue que lorsqu'elle est à l'écran (muette, en boucle), et se met
 *     en pause dès qu'on la quitte ;
 *   - si l'utilisateur préfère un mouvement réduit, elle ne se lance jamais : on
 *     ne voit que l'image fixe (`poster`).
 * La vidéo est décorative : elle est masquée aux lecteurs d'écran.
 *
 * @param interlude  { src, srcMobile, poster, position, placeholder } (voir data/interludes.js).
 */
function VideoInterlude({ interlude }) {
  const { src, srcMobile, poster, position = '50% 50%', placeholder } = interlude
  const rootRef = useRef(null)
  const videoRef = useRef(null)
  const prefersReducedMotion = usePrefersReducedMotion()

  // --- Animation d'ouverture, liée au scroll --------------------------------
  useLayoutEffect(() => {
    const root = rootRef.current
    const mm = gsap.matchMedia(root)

    mm.add(
      {
        desktop: '(min-width: 768px) and (prefers-reduced-motion: no-preference)',
        mobile: '(max-width: 767px) and (prefers-reduced-motion: no-preference)',
      },
      (context) => {
        const { mobile } = context.conditions
        const radius = mobile ? '0px' : '0.5rem' // le cadre n'a pas de coins arrondis sur téléphone
        const windowEl = root.querySelector('.video-interlude__window')
        const media = root.querySelector('.video-interlude__frame')
        const marks = root.querySelector('.video-interlude__marks')
        const line = root.querySelector('.video-interlude__line')

        const stage = root.querySelector('.video-interlude__stage')

        // Épinglage : le cadre se fixe au centre de l'écran, et la page ne descend
        // plus tant que l'ouverture n'est pas terminée. Il reste fixé pendant une
        // hauteur d'écran de défilement, puis la page repart.
        const pin = ScrollTrigger.create({
          trigger: stage,
          start: 'center center',
          end: () => `+=${Math.round(window.innerHeight)}`,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true, // recalcule la durée si l'écran change de taille
        })

        gsap
          .timeline({
            defaults: { ease: 'none' },
            // L'ouverture commence dès que l'interlude entre à peine dans l'écran (on
            // voit la fente s'ouvrir en arrivant), se poursuit pendant que le cadre
            // est épinglé, et se termine quand il est relâché.
            scrollTrigger: {
              trigger: stage,
              start: 'top 88%',
              end: () => pin.end,
              scrub: true,
              invalidateOnRefresh: true,
            },
          })
          // La timeline dure 1 : tout se termine exactement quand le cadre est
          // relâché (aucune durée de scroll "à vide" pendant l'épinglage).
          // Le cadre s'ouvre depuis une fente centrale, l'image se pose en se recadrant.
          .fromTo(windowEl, { clipPath: `inset(0% 42% 0% 42% round ${radius})` }, { clipPath: `inset(0% 0% 0% 0% round ${radius})`, duration: 1 }, 0)
          .fromTo(media, { scale: 1.25 }, { scale: 1, duration: 1 }, 0)
          // Les marques de coin se resserrent sur le cadre, puis la ligne se déploie.
          .fromTo(marks, { scale: 1.18, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, ease: 'power2.out', duration: 0.85 }, 0.15)
          .fromTo(line, { scaleX: 0 }, { scaleX: 1, duration: 1 }, 0)
      },
    )

    return () => mm.revert()
  }, [])

  // --- Lecture de la vidéo ---------------------------------------------------
  useEffect(() => {
    const video = videoRef.current
    if (!video || !src || prefersReducedMotion) return undefined

    let inView = false

    // La source n'est posée qu'une fois, et toujours avant de lancer la lecture :
    // la poser après (les deux observateurs peuvent se déclencher en même temps)
    // annulerait la lecture déjà demandée.
    const ensureSrc = () => {
      if (video.getAttribute('src')) return
      // Version légère sur téléphone (même seuil que les styles : moins de 768 px).
      const isPhone = window.matchMedia('(max-width: 767px)').matches
      video.src = (isPhone && srcMobile) || src
    }

    // Lance la lecture si la vidéo est à l'écran. Refusée par le navigateur : l'image
    // fixe reste affichée.
    const tryPlay = () => {
      if (!inView) return
      ensureSrc()
      video.play().catch(() => {})
    }

    // Chargement : dès qu'on est à moins de deux écrans de l'interlude.
    const preloader = new IntersectionObserver(
      ([entry], observer) => {
        if (!entry.isIntersecting) return
        ensureSrc()
        observer.disconnect()
      },
      { rootMargin: '200% 0px' },
    )

    // Lecture : seulement tant qu'une partie de la vidéo est visible. Si elle n'est
    // pas encore chargée à ce moment-là, elle démarre dès qu'elle est prête.
    const player = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      if (inView) tryPlay()
      else video.pause()
    })

    video.addEventListener('canplay', tryPlay)
    preloader.observe(video)
    player.observe(video)
    return () => {
      video.removeEventListener('canplay', tryPlay)
      preloader.disconnect()
      player.disconnect()
      video.pause()
    }
  }, [src, srcMobile, prefersReducedMotion])

  return (
    <section ref={rootRef} className="video-interlude" aria-hidden="true">
      <div className="video-interlude__stage">
        {/* Ligne fine qui traverse la page, derrière le cadre (ordinateur et tablette). */}
        <span className="video-interlude__line" />

        <div className="video-interlude__box">
          {/* Fenêtre : c'est elle qui s'ouvre. Elle contient l'image. */}
          <div className="video-interlude__window">
            {src ? (
              <video
                ref={videoRef}
                className="video-interlude__frame"
                style={{ '--position': position }}
                poster={poster ?? undefined}
                muted
                loop
                playsInline
                tabIndex={-1}
              />
            ) : (
              // Cadre neutre, en attendant la vidéo.
              <div className="video-interlude__frame video-interlude__frame--empty">
                <span>{placeholder}</span>
              </div>
            )}
          </div>

          {/* Marques de coin, comme un viseur de caméra. */}
          <FrameMarks className="video-interlude__marks" />
        </div>
      </div>
    </section>
  )
}

export default VideoInterlude
