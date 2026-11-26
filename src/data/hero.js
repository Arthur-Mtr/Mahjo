import heroClip from '../assets/videos/hero.mp4'
import heroClipMobile from '../assets/videos/hero-mobile.mp4'

// Image d'accueil, avant l'ouverture de la porte (voir components/sections/HeroPinned).
// Un montage du clip « Woman Ka Lead » joue en boucle, plein écran, sur un fond noir. Deux
// éléments habillent cet écran :
//
//   - `heroVideo` : la vidéo en boucle. Pour la remplacer, placer le nouveau fichier dans
//     assets/videos/ et changer les imports ci-dessus :
//       - `src`       : la vidéo (format paysage 16:9) ;
//       - `srcMobile` : (facultatif) une version plus légère pour les téléphones (moins de
//                       768 px de large), recadrée en vertical (9:16). Sans elle, `src`
//                       sert partout.
//     Conseils pour le fichier : sans piste son (elle est de toute façon coupée), en H.264
//     (.mp4), quelques secondes dont la fin se raccorde au début (la vidéo tourne en boucle),
//     environ 1920 × 1080 px et moins de 6 Mo pour l'ordinateur ; 540 × 960 px et moins de 2 Mo
//     pour le téléphone ;
//   - `heroPhoto` : une photo plein écran, affichée sous la vidéo (pendant son chargement, ou
//     si elle ne peut pas se lancer) ou seule. Placer le fichier dans assets/images/hero/,
//     l'importer, puis le mettre ici.
//
// Si le visiteur a réduit les animations, la porte est remplacée par le contenu : il n'y a
// alors ni photo ni vidéo. `null` : rien.
export const heroPhoto = null
export const heroVideo = { src: heroClip, srcMobile: heroClipMobile }

// Style du bouton qui ouvre la porte, au centre de l'écran d'accueil :
//   - 'orbite' (idée 1) : un anneau avec un « + » et un halo qui pulse, avec
//                         « MAHJO » dessous ;
//   - 'viseur' (idée 2) : un viseur de caméra (quatre coins autour d'une croix), avec
//                         « MAHJO » dessous. Au survol, il s'arrondit et tourne en spirale
//                         en se resserrant ; au clic, il se verrouille, un flash balaie
//                         l'écran, puis le viseur plonge dans l'image pendant que la porte
//                         s'ouvre ;
//   - 'poignee' (idée 3) : deux poignées de porte verticales, de part et d'autre de la
//                         fente ; la lumière filtre entre elles, et elles s'écartent au clic.
export const heroButton = 'orbite'
