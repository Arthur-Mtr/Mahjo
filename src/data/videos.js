import clipOne from '../assets/videos/clip-1.mp4'
import clipOneMobile from '../assets/videos/clip-1-mobile.mp4'
import clipOnePoster from '../assets/videos/clip-1-poster.jpg'
import clipTwo from '../assets/videos/clip-2.mp4'
import clipTwoMobile from '../assets/videos/clip-2-mobile.mp4'
import clipTwoPoster from '../assets/videos/clip-2-poster.jpg'

// Section "Vidéos" (voir components/sections/VideosSection) : un carrousel de courtes
// vidéos verticales (9:16), muettes et en boucle. Une entrée par vidéo, dans l'ordre
// du carrousel : pour en ajouter ou en remplacer une, c'est ici, jamais dans les
// composants.
//
// Pour renseigner une vidéo : placer le fichier dans assets/videos/, l'importer
// puis le mettre dans `src` :
//   import clipThree from '../assets/videos/clip-3.mp4'
//   { id: 'clip-3', src: clipThree, ... }
//
//   - `id`          : identifiant unique (sans espace) ;
//   - `src`         : la vidéo. Tant que c'est `null`, un cadre neutre avec le texte
//                     `placeholder` occupe exactement la place prévue : ajouter la
//                     vidéo ne décale rien ;
//   - `srcMobile`   : (facultatif) une version plus légère pour les téléphones
//                     (moins de 768 px de large) : seule la version adaptée à
//                     l'écran est téléchargée. Sans elle, `src` sert partout ;
//   - `poster`      : (facultatif) une image fixe tirée de la vidéo. Elle s'affiche
//                     pour les cartes qui ne jouent pas (seule la carte du centre
//                     joue), pendant le chargement, et à la place de la vidéo si
//                     l'utilisateur a réduit les animations ;
//   - `position`    : le cadrage dans la carte verticale, comme `object-position`
//                     en CSS ('50% 50%' = centré) ;
//   - `placeholder` : le texte du cadre neutre.
//
// Conseils pour les fichiers : 6 à 13 secondes, en 9:16, sans piste son (elle est
// de toute façon coupée), compressés en H.264 (.mp4). Version ordinateur : environ
// 720 × 1280 px, autour de 2 Mo ; version téléphone : environ 540 × 960 px, autour
// de 1 Mo. Seule la vidéo du centre est téléchargée et jouée : les autres se
// chargent quand elles arrivent au centre.
export const videos = [
  {
    id: 'clip-1',
    src: clipOne,
    srcMobile: clipOneMobile,
    poster: clipOnePoster,
    position: '50% 50%',
    placeholder: 'VIDÉO 9:16 — 1',
  },
  {
    id: 'clip-2',
    src: clipTwo,
    srcMobile: clipTwoMobile,
    poster: clipTwoPoster,
    position: '50% 50%',
    placeholder: 'VIDÉO 9:16 — 2',
  },
  {
    id: 'clip-3',
    src: null,
    poster: null,
    position: '50% 50%',
    placeholder: 'VIDÉO 9:16 — 3',
  },
]
