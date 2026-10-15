import preludeCover from '../assets/images/music/prelude.jpg'
import lOmbreCover from '../assets/images/music/l-ombre.jpg'
import tchimbeCover from '../assets/images/music/tchimbe.jpg'

// Contenu de la section "Musique" (voir components/sections/MusicSection).
// Tout ce qui change selon le contenu du site est ici, jamais dans le composant :
// ajouter une sortie, c'est ajouter une entrée à ce tableau.
//
// Une entrée par morceau, dans l'ordre de la roue :
//   - `id`       : identifiant unique (sans espace) ;
//   - `title`    : le nom du morceau ;
//   - `year`     : l'année de sortie, ou `null` pour ne rien afficher ;
//   - `accent`   : la couleur du halo lumineux derrière la roue quand ce morceau
//                  est au centre (une couleur CSS, à choisir d'après la pochette) ;
//   - `cover`    : la pochette. Pour la renseigner, importer le fichier puis le
//                  mettre ici :
//                    import coverWomanKaLead from '../assets/images/music/woman-ka-lead.jpg'
//                    { id: 'woman-ka-lead', title: 'WOMAN KA LEAD', cover: coverWomanKaLead, ... }
//                  Tant que c'est `null`, un emplacement vide "Pochette à venir"
//                  est affiché à la place ;
//   - `listen`   : adresse du bouton ÉCOUTER (par exemple un smart-link) ;
//   - `links`    : adresses sur chaque plateforme (`spotify`, `appleMusic`, `youtube`).
//
// Règle commune à toutes les adresses (comme dans data/home.js) : `null` = pas
// encore de destination (l'élément reste visible mais inactif) ; "https://..." =
// lien externe, ouvert dans un nouvel onglet.
//
// Morceaux actuels : "Prélude", "L'Ombre" et "Tchimbé". Pour en ajouter un, copier
// une entrée ci-dessous et changer ses valeurs.
//
// Les pochettes sont carrées (c'est le format d'affichage) : une image qui ne
// l'est pas est recadrée au centre. Pour choisir soi-même le cadrage, la
// recadrer en carré avant de la placer dans assets/images/music/ (c'est ce qui a
// été fait pour les trois morceaux actuels, dont les photos d'origine ne sont
// pas carrées).
export const musicTracks = [
  {
    id: 'prelude',
    title: 'Prélude',
    year: null, // à renseigner (ex. 2026)
    accent: '#294a66', // bleu nuit, sombre
    cover: preludeCover,
    listen: null,
    links: { spotify: null, appleMusic: null, youtube: null },
  },
  {
    id: 'l-ombre',
    title: "L'Ombre",
    year: null, // à renseigner (ex. 2026)
    accent: '#6e4a78', // violet sombre, entre le mauve du mur et un violet franc
    cover: lOmbreCover,
    listen: null,
    links: { spotify: null, appleMusic: null, youtube: null },
  },
  {
    id: 'tchimbe',
    title: 'Tchimbé',
    year: null, // à renseigner (ex. 2026)
    accent: '#8a6a3a', // bronze des bijoux, sombre
    cover: tchimbeCover,
    listen: null,
    links: { spotify: null, appleMusic: null, youtube: null },
  },
]
