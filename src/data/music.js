import preludeCover from '../assets/images/music/prelude.jpg'
import lOmbreCover from '../assets/images/music/l-ombre.jpg'
import tchimbeCover from '../assets/images/music/tchimbe.jpg'
import womanKaLeadCover from '../assets/images/music/woman-ka-lead.jpg'

// Contenu de la section "Musique" (voir components/sections/MusicSection).
// Tout ce qui change selon le contenu du site est ici, jamais dans le composant :
// ajouter une sortie, c'est ajouter une entrée à ce tableau.
//
// Une entrée par morceau, dans l'ordre de la roue :
//   - `id`       : identifiant unique (sans espace) ;
//   - `title`    : le nom du morceau ;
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
    cover: preludeCover,
    listen: 'https://social.tunecore.com/linkShare?linkid=Mnh607vTPlP8f9lH4a2rqA',
    links: { spotify: null, appleMusic: null, youtube: null },
  },
  {
    id: 'l-ombre',
    title: "L'Ombre",
    cover: lOmbreCover,
    listen: 'https://social.tunecore.com/linkShare?linkid=pByLFRsq4vff1NBilCUTYQ',
    links: { spotify: null, appleMusic: null, youtube: null },
  },
  {
    id: 'tchimbe',
    title: 'Tchimbé',
    cover: tchimbeCover,
    listen: 'https://social.tunecore.com/linkShare?linkid=GflnKsWRUbUejr5p-yg3FA',
    links: { spotify: null, appleMusic: null, youtube: null },
  },
  // Le nouveau single. `listen` est la page de pré-sauvegarde (la même adresse que le bouton STREAM, voir
  // data/home.js, et que le bouton de la section News) : à remplacer par le lien d'écoute définitif à la
  // sortie. Les liens par plateforme (`links`) restent à renseigner. Un morceau dont `title` serait `null`
  // afficherait « Nouveau titre à venir » (texte traduit : voir `music.newTitle`), et une `cover` à `null` la
  // carte « Pochette à venir » : c'est l'état d'un emplacement vide. Il est placé en dernier pour que la
  // roue démarre sur un morceau déjà sorti ; pour le mettre en tête, le déplacer au début du tableau.
  {
    id: 'woman-ka-lead',
    title: 'Woman Ka Lead',
    cover: womanKaLeadCover,
    listen: 'https://bfan.link/woman-ka-lead',
    links: { spotify: null, appleMusic: null, youtube: null },
  },
]
