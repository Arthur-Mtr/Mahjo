import interludeOne from '../assets/videos/interlude-1.mp4'
import interludeOneMobile from '../assets/videos/interlude-1-mobile.mp4'
import interludeOnePoster from '../assets/videos/interlude-1-poster.jpg'
import interludeTwo from '../assets/videos/interlude-2.mp4'
import interludeTwoMobile from '../assets/videos/interlude-2-mobile.mp4'
import interludeTwoPoster from '../assets/videos/interlude-2-poster.jpg'

// Interludes vidéo entre les sections de la page (voir
// components/sections/VideoInterlude) : une courte vidéo verticale (9:16), muette
// et en boucle, qui donne un peu de vie à l'univers de l'artiste entre deux
// parties. Il y en a un par emplacement ci-dessous, dans l'ordre de la page.
//
// Pour renseigner une vidéo : placer le fichier dans assets/videos/, l'importer
// puis le mettre dans `src` :
//   import interludeOne from '../assets/videos/interlude-1.mp4'
//   aboutToMusic: { src: interludeOne, poster: posterOne, ... }
//
//   - `src`         : la vidéo. Tant que c'est `null`, un cadre neutre avec le texte
//                     `placeholder` occupe exactement la place prévue : ajouter la
//                     vidéo ne décale rien ;
//   - `srcMobile`   : (facultatif) une version plus légère pour les téléphones
//                     (moins de 768 px de large) : seule la version adaptée à
//                     l'écran est téléchargée. Sans elle, `src` sert partout ;
//   - `poster`      : (facultatif) une image fixe tirée de la vidéo. Elle s'affiche
//                     pendant le chargement, et à la place de la vidéo si
//                     l'utilisateur a réduit les animations (la vidéo ne se lance
//                     alors jamais) ;
//   - `position`    : le cadrage dans le cadre vertical, comme `object-position`
//                     en CSS ('50% 50%' = centré) ;
//   - `placeholder` : le texte du cadre neutre.
//
// Conseils pour les fichiers : 6 à 13 secondes, en 9:16, sans piste son (elle est
// de toute façon coupée), compressés en H.264 (.mp4). Version ordinateur : environ
// 720 × 1280 px, autour de 2 Mo ; version téléphone : environ 540 × 960 px, autour
// de 1 Mo. Pour une boucle fluide, finir et commencer sur un fondu au noir. La
// vidéo ne se charge que lorsqu'on approche de l'interlude, et ne joue que
// lorsqu'elle est à l'écran.
export const interludes = {
  // Entre la section "À propos" et la section "Musique".
  aboutToMusic: {
    src: interludeOne,
    srcMobile: interludeOneMobile,
    poster: interludeOnePoster,
    position: '50% 50%',
    placeholder: 'VIDÉO 9:16 — INTERLUDE 1',
  },
  // Entre la section "Musique" et la section "News".
  musicToNews: {
    src: interludeTwo,
    srcMobile: interludeTwoMobile,
    poster: interludeTwoPoster,
    position: '50% 50%',
    placeholder: 'VIDÉO 9:16 — INTERLUDE 2',
  },
}
