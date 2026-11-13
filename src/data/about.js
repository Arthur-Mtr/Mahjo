// Contenu de la section "À propos" (voir components/sections/AboutText). Les PHOTOS sont ici ;
// les TEXTES (titre, textes alternatifs des photos, deux colonnes de paragraphes) sont dans
// i18n/locales/fr.json et en.json, clés `about.*`, pour être écrits dans chaque langue.

import portrait1 from '../assets/images/about/portrait-1.jpg'
import portrait2 from '../assets/images/about/portrait-2.jpg'

// Les deux photos affichées côte à côte, au-dessus du texte.
// Pour changer une photo : remplacer le fichier dans assets/images/about/
// (format portrait 4:5 idéalement, pour qu'elle ne soit pas recadrée).
// `altKey` : la clé de traduction du texte alternatif (`about.firstPhotoAlt`...).
// Si `src` vaut `null`, un emplacement vide "Photo à venir" est affiché.
export const aboutImages = [
  { src: portrait2, altKey: 'about.firstPhotoAlt' },
  { src: portrait1, altKey: 'about.secondPhotoAlt' },
]

// Le texte (clé `about.columns` des traductions) est écrit en deux colonnes. Chaque colonne est
// une liste de paragraphes ; chaque paragraphe est une liste de morceaux, pour pouvoir mettre
// certains passages en forme :
//   - une chaîne simple        → texte normal ;
//   - { "italic": "..." }      → texte en italique ;
//   - { "bold": "..." }        → texte en gras.
// Les espaces entre les morceaux font partie des chaînes (les garder). Les deux langues doivent
// avoir le même nombre de colonnes et de paragraphes.
