// Contenu de la section "À propos" de la page About (voir
// components/sections/AboutText). Tout ce qui change selon le contenu du site
// est ici, jamais dans les composants.

import portrait1 from '../assets/images/about/portrait-1.jpg'
import portrait2 from '../assets/images/about/portrait-2.jpg'

// Les deux photos affichées côte à côte, au-dessus du texte.
// Pour changer une photo : remplacer le fichier dans assets/images/about/
// (format portrait 4:5 idéalement, pour qu'elle ne soit pas recadrée).
// Si `src` vaut `null`, un emplacement vide "Photo à venir" est affiché.
export const aboutImages = [
  { src: portrait2, alt: 'Gros plan du visage de MAHJO, regard levé, sous un chapeau noir' },
  { src: portrait1, alt: 'Portrait en noir et blanc de MAHJO, tresses autour du visage' },
]

// Le texte, en deux colonnes. Chaque colonne est une liste de paragraphes ;
// chaque paragraphe est une liste de morceaux, pour pouvoir mettre certains
// passages en forme :
//   - une chaîne simple        → texte normal ;
//   - { italic: '...' }        → texte en italique ;
//   - { bold: '...' }          → texte en gras.
// Les espaces entre les morceaux font partie des chaînes (les garder).
export const aboutColumns = [
  [
    [
      'MAHJO est une auteure-compositrice-interprète française aux racines franco-caribéennes. Elle développe une pop solaire, organique, rythmée et décloisonnée, portée par une voix grave reconnaissable et une interprétation profondément incarnée.',
    ],
    [
      'Chez elle, le corps et le récit avancent ensemble. ',
      { italic: 'Le groove ouvre la porte ; les mots restent.' },
      " MAHJO transforme l'intime et ce qu'elle observe du monde en chansons physiques, visuelles, capables de faire danser autant que raconter.",
    ],
  ],
  [
    [
      "Actrice, réalisatrice et mannequin (connue à l'écran sous le nom de Joanna Sangua), elle prolonge naturellement ses morceaux par l'image et la mise en scène. Ses clips ne les illustrent pas : ils en déplacent le sens, à travers des univers narratifs et cinématographiques. Deux ont été sélectionnés à Clap de Paname en 2024 et 2025. Le dernier a été réalisé par MAHJO en collaboration avec le cinéaste Chris Nahon.",
    ],
    [
      'En 2026, MAHJO place son projet musical au premier plan et ouvre un nouveau cycle avec ',
      { bold: 'WOMAN KA LEAD' },
      '.',
    ],
  ],
]
