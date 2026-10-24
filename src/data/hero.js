import heroClip from '../assets/videos/hero.mp4'
import heroClipMobile from '../assets/videos/hero-mobile.mp4'

// Image d'accueil, avant l'ouverture de la porte (voir components/sections/HeroPinned).
// Un extrait du clip « Woman Ka Lead » joue en boucle, par-dessus la photo
// `assets/images/hero/home-hero.jpg` : la photo reste affichée pendant le chargement de la
// vidéo, et sert de repli si la vidéo ne peut pas se lancer (si le visiteur a réduit les
// animations, la porte est remplacée par le contenu : il n'y a alors ni photo ni vidéo).
//
//   - `src`       : la vidéo, plein écran (format paysage 16:9) ;
//   - `srcMobile` : (facultatif) une version plus légère pour les téléphones (moins de
//                   768 px de large), recadrée en vertical (9:16). Sans elle, `src`
//                   sert partout.
//
// Pour la remplacer : placer le nouveau fichier dans assets/videos/ et changer les
// imports ci-dessus. Conseils : sans piste son (elle est de toute façon coupée), en H.264
// (.mp4), 5 à 12 secondes dont la fin se raccorde au début (la vidéo tourne en boucle),
// environ 1920 × 1080 px et 2 à 4 Mo pour l'ordinateur ; 540 × 960 px et moins de 1 Mo
// pour le téléphone. Pour retirer la vidéo et ne garder que la photo :
// `export const heroVideo = null`.
export const heroVideo = { src: heroClip, srcMobile: heroClipMobile }

// Style du bouton qui ouvre la porte, au centre de l'écran d'accueil :
//   - 'orbite' (idée 1) : un anneau avec un « + » et un halo qui pulse, avec
//                         « Entrer » dessous ;
//   - 'viseur' (idée 2) : un viseur de caméra (quatre coins autour d'une croix), avec
//                         « Entrer » dessous. Au survol, il s'arrondit et tourne en spirale
//                         en se resserrant ; au clic, il se verrouille, un flash balaie
//                         l'écran, puis le viseur plonge dans l'image pendant que la porte
//                         s'ouvre ;
//   - 'poignee' (idée 3) : deux poignées de porte verticales, de part et d'autre de la
//                         fente ; la lumière filtre entre elles, et elles s'écartent au clic.
export const heroButton = 'orbite'
