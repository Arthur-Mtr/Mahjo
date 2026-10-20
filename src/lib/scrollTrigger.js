import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

// Enregistre le plugin ScrollTrigger auprès de GSAP, une seule fois pour tout le
// site : importer ce fichier (ou `ScrollTrigger` depuis ici) suffit à l'activer.
// Il est branché sur le scroll fluide dans hooks/useLenis.js.
gsap.registerPlugin(ScrollTrigger)

// Au rechargement, la page doit toujours repartir du haut (voir main.jsx) : porte
// fermée, elle ne défile pas, et une position restaurée plus bas la bloquerait.
// ScrollTrigger mémorise la valeur de `history.scrollRestoration` au moment où il
// s'enregistre ("auto", avant que main.jsx ne la change) et la remet après chacun de
// ses recalculs : sans cette ligne, il annulerait le réglage de main.jsx.
ScrollTrigger.clearScrollMemory('manual')

export { ScrollTrigger }
