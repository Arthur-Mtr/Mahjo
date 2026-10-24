import { useEffect } from 'react'

// Résolution maximale des moitiés de porte (en multiple de la taille CSS) : une vidéo
// n'a pas plus de détails à montrer, et ça garde le recopiage léger.
const MAX_PIXEL_RATIO = 1.5

// Durée du fondu d'apparition de la vidéo (voir `.hero-open__video` dans HeroPinned.scss), plus une marge.
const SETTLE_DELAY_MS = 1000

// Événement que HeroPinned envoie à la vidéo juste avant de la remplacer par les deux
// moitiés : les canvas recopient alors l'image exacte qu'on est en train de voir.
export const SPLIT_EVENT = 'hero-split'

/**
 * Vidéo de la page d'accueil (voir HeroPinned). Tant que la porte est fermée, la vidéo
 * s'affiche d'un seul tenant, plein écran : aucune coupure au milieu. À chaque image, elle
 * est aussi recopiée dans deux <canvas>, un par moitié de la porte : au clic, la vidéo
 * entière s'efface et ce sont ces deux moitiés (qui montrent exactement la même image) qui
 * s'écartent. Comme tout vient d'une seule vidéo, les deux moitiés ne peuvent jamais se
 * décaler l'une de l'autre.
 *
 * Le fichier n'est téléchargé qu'au premier besoin (pas du tout si la page s'ouvre déjà
 * porte ouverte), dans la version adaptée à l'écran. La lecture se met en pause quand
 * la porte est ouverte (les moitiés ont quitté l'écran) et reprend à la fermeture.
 *
 * @param videoRef        La <video> plein écran.
 * @param leftCanvasRef   Le <canvas> de la moitié gauche (même taille que l'écran).
 * @param rightCanvasRef  Le <canvas> de la moitié droite.
 * @param video   { src, srcMobile } (voir data/hero.js), ou null s'il n'y a pas de vidéo.
 * @param active  `true` tant que la vidéo doit jouer (porte fermée ou en train de s'ouvrir).
 */
export function useHeroVideo({ videoRef, leftCanvasRef, rightCanvasRef, video, active }) {
  useEffect(() => {
    const element = videoRef.current
    const left = leftCanvasRef.current
    const right = rightCanvasRef.current
    if (!video || !element || !left || !right) return undefined

    if (!active) {
      element.pause()
      return undefined
    }

    // Source posée une seule fois, dans la version adaptée à l'écran.
    const isPhone = window.matchMedia('(max-width: 767px)').matches
    const url = (isPhone && video.srcMobile) || video.src
    if (element.getAttribute('src') !== url) element.src = url

    // Recopie l'image courante : la moitié gauche de l'écran dans le canvas de gauche, la
    // droite dans celui de droite, avec le même recadrage "cover" que la vidéo à l'écran.
    const draw = () => {
      const { videoWidth, videoHeight } = element
      if (element.readyState < 2 || !videoWidth) return

      const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO)
      // Taille de l'écran d'accueil (celle du bloc qui contient le canvas).
      const width = Math.round(left.parentElement.clientWidth * ratio)
      const height = Math.round(left.parentElement.clientHeight * ratio)
      const half = Math.round(width / 2)

      // La zone de la vidéo visible à l'écran (recadrage "cover"), en pixels de la vidéo.
      const scale = Math.max(width / videoWidth, height / videoHeight)
      const sourceWidth = width / scale
      const sourceHeight = height / scale
      const sourceX = (videoWidth - sourceWidth) / 2
      const sourceY = (videoHeight - sourceHeight) / 2
      const sourceHalf = half / scale

      ;[
        [left, sourceX, 0, half],
        [right, sourceX + sourceHalf, half, width - half],
      ].forEach(([canvas, x, destX, destWidth]) => {
        if (canvas.width !== width || canvas.height !== height) {
          canvas.width = width
          canvas.height = height
        }
        const context = canvas.getContext('2d')
        context.drawImage(element, x, sourceY, destWidth / scale, sourceHeight, destX, 0, destWidth, height)
        canvas.classList.add('is-drawn')
      })
    }

    // Une copie par image affichée (là où le navigateur sait la signaler), sinon à chaque rafraîchissement.
    let frameRequest = 0
    const tick = () => {
      draw()
      frameRequest = element.requestVideoFrameCallback
        ? element.requestVideoFrameCallback(tick)
        : window.requestAnimationFrame(tick)
    }

    const play = () => element.play().catch(() => {}) // refusée par le navigateur : la photo reste affichée
    // La vidéo n'est visible (au-dessus de la photo) que pendant qu'elle joue. Une fois son
    // fondu terminé (`is-settled`), la photo dessous peut être masquée (voir HeroPinned.scss).
    let settleTimer = 0
    const show = () => {
      element.classList.add('is-playing')
      window.clearTimeout(settleTimer)
      settleTimer = window.setTimeout(() => element.classList.add('is-settled'), SETTLE_DELAY_MS)
    }

    element.addEventListener('canplay', play)
    element.addEventListener('playing', show)
    element.addEventListener(SPLIT_EVENT, draw)
    window.addEventListener('resize', draw)
    play()
    tick()

    return () => {
      window.clearTimeout(settleTimer)
      if (element.cancelVideoFrameCallback) element.cancelVideoFrameCallback(frameRequest)
      else window.cancelAnimationFrame(frameRequest)
      element.removeEventListener('canplay', play)
      element.removeEventListener('playing', show)
      element.removeEventListener(SPLIT_EVENT, draw)
      window.removeEventListener('resize', draw)
      element.pause()
    }
  }, [videoRef, leftCanvasRef, rightCanvasRef, video, active])
}
