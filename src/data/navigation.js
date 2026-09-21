// Source unique des entrées de navigation principales.
// Réutilisée par le scroll-nav de la homepage et par le menu classique.
export const navigation = [
  { path: '/music', label: 'Music' },
  { path: '/about', label: 'About' },
  { path: '/videos', label: 'Videos' },
  { path: '/live', label: 'Live' },
  { path: '/press', label: 'Press' },
  { path: '/contact', label: 'Contact' },
].map((item, i) => ({ ...item, index: String(i + 1).padStart(2, '0') }))
