// Configuration de la homepage une fois la porte ouverte (voir
// components/sections/HomeContent). Tout ce qui change selon le contenu du
// site (adresses, libellés) est ici, jamais dans les composants.
//
// Règle commune à tous les `href` ci-dessous :
//   - `null`            → pas de destination pour l'instant : l'élément reste
//                         visible mais n'est pas un lien actif ;
//   - "/chemin"         → page interne du site (navigation React Router) ;
//   - "https://..."     → lien externe, ouvert dans un nouvel onglet.
// Il suffit donc de remplacer `null` par une adresse pour activer un lien.

// Navigation horizontale sous le logo.
export const homeNav = [
  { label: 'ABOUT', href: '/about' },
  { label: 'MUSIQUE', href: null },
  { label: 'VIDEOS', href: null },
  { label: 'SHOP', href: null },
  { label: 'NEWS', href: null },
]

// Bouton d'appel à l'action principal, au centre de l'écran.
export const stream = {
  label: 'STREAM',
  href: null, // ex. lien Spotify / Apple Music / page de smart-link
}

// Zone d'inscription à la newsletter, en bas de l'écran.
export const newsletter = {
  // Page "politique de confidentialité" liée sous le formulaire.
  privacyHref: null,
}
