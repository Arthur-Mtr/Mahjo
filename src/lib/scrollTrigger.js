import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

// Enregistre le plugin ScrollTrigger auprès de GSAP, une seule fois pour tout le
// site : importer ce fichier (ou `ScrollTrigger` depuis ici) suffit à l'activer.
// Il est branché sur le scroll fluide dans hooks/useLenis.js.
gsap.registerPlugin(ScrollTrigger)

export { ScrollTrigger }
