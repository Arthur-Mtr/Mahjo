// Section "Clips" (voir components/sections/ClipsSection) : un lecteur principal et, en
// dessous, une rangée de petites cartes. Un clic sur une carte charge ce clip dans le
// lecteur. Une entrée par clip, dans l'ordre des cartes : la première est celle qui
// s'affiche au chargement. Pour en ajouter ou en remplacer un, c'est ici, jamais dans
// les composants.
//
//   - `id`          : identifiant unique (sans espace) ;
//   - `youtubeId`   : l'identifiant du clip sur YouTube (ce qui suit `youtu.be/`, sans le
//                     `?si=...`). Tant que c'est `null`, un cadre neutre avec le texte
//                     `placeholder` occupe exactement la place de la carte : ajouter le
//                     clip ne décale rien ;
//   - `title`       : le titre du clip, affiché sous le lecteur et sous sa carte ;
//   - `ratio`       : (facultatif) le format du clip, largeur / hauteur (`16 / 9` par défaut) ;
//   - `poster`      : (facultatif) une image à la place de la vignette YouTube (importer le
//                     fichier depuis assets/, comme pour data/videos.js) ;
//   - `placeholder` : le texte du cadre neutre.
export const clips = [
  {
    id: 'tchimbe',
    youtubeId: 'AFRpaux2g6A',
    title: 'Tchimbé',
    placeholder: 'CLIP — 1',
  },
  {
    id: 'l-ombre',
    youtubeId: 'Z2zCDy8k0ps',
    title: "L'Ombre",
    placeholder: 'CLIP — 2',
  },
  {
    id: 'prelude',
    youtubeId: 'EdognztBo_4',
    title: 'Prélude',
    placeholder: 'CLIP — 3',
  },
]
