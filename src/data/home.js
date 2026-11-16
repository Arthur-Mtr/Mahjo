// Configuration de la homepage une fois la porte ouverte (voir
// components/sections/HomeContent). Tout ce qui change selon le contenu du
// site (adresses, libellés) est ici, jamais dans les composants.
//
// Règle commune à tous les `href` ci-dessous :
//   - `null`            → pas de destination pour l'instant : l'élément reste
//                         visible mais n'est pas un lien actif ;
//   - "#section"        → section de cette même page, sur laquelle on défile
//                         (ex. "#about", voir components/sections/AboutText) ;
//   - "/chemin"         → autre page du site (navigation React Router) ;
//   - "https://..."     → lien externe, ouvert dans un nouvel onglet.
// Il suffit donc de remplacer `null` par une adresse pour activer un lien.

import instagramIcon from '../assets/images/social/instagram.png'
import spotifyIcon from '../assets/images/social/spotify.png'
import appleMusicIcon from '../assets/images/social/apple-music.png'
import youtubeIcon from '../assets/images/social/youtube.png'
import { shopEnabled } from './shop'

// Navigation horizontale sous le logo. L'ordre est celui des sections sur la page
// (voir pages/Home), SHOP à la fin. Le lien SHOP n'apparaît que si le Shop est
// activé (`shopEnabled`, dans data/shop.js).
//
// Le texte de chaque lien est une clé de traduction (`labelKey`, voir i18n/locales) :
// il est écrit dans chaque langue.
export const homeNav = [
  { labelKey: 'nav.news', href: '#news' },
  { labelKey: 'nav.about', href: '#about' },
  { labelKey: 'nav.music', href: '#music' },
  ...(shopEnabled ? [{ labelKey: 'nav.shop', href: '#shop' }] : []),
]

// Icônes des réseaux sociaux, en haut à droite, dans cet ordre. `href` : voir
// la règle commune en haut du fichier (`null` tant qu'il n'y a pas d'adresse).
// `size` = taille relative (1 par défaut), pour qu'une icône large comme
// YouTube ne paraisse pas plus grande que les autres.
export const socials = [
  { label: 'Instagram', href: 'https://www.instagram.com/mahjo__music/?hl=fr', icon: instagramIcon },
  { label: 'Spotify', href: 'https://open.spotify.com/intl-fr/artist/74mmy5p9smVtJW08WVs9UQ', icon: spotifyIcon },
  { label: 'Apple Music', href: 'https://music.apple.com/fr/artist/mahjo/1728676731', icon: appleMusicIcon },
  { label: 'YouTube', href: 'https://www.youtube.com/@MAHJO__music', icon: youtubeIcon, size: 0.8 },
]

// Bouton d'appel à l'action principal, au centre de l'écran.
// `title` (le nom du morceau, jamais traduit) et le texte « Nouveau titre » (clé
// `stream.eyebrow`, voir i18n/locales) forment la petite ligne de contexte au-dessus
// du bouton : ce qu'on va écouter. Laisser `title` vide (`''`) fait disparaître la
// ligne. Le libellé du bouton vient de la clé `stream.label`.
export const stream = {
  title: 'WOMAN KA LEAD',
  href: 'https://bfan.link/woman-ka-lead', // la page de pré-sauvegarde de WOMAN KA LEAD
}

// Zone d'inscription à la newsletter, en bas de l'écran.
export const newsletter = {
  // Page "politique de confidentialité" liée sous le formulaire.
  privacyHref: '/confidentialite',
}
