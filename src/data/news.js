import heroWomanKaLead from '../assets/images/news/hero-woman-ka-lead.jpg'
import secondaryWomanKaLead from '../assets/images/news/secondary-woman-ka-lead.webp'

// Contenu de la section "News" (voir components/sections/NewsSection). Tout ce qui change selon
// l'actualité est ici, jamais dans les composants : pour présenter une autre
// actualité, ajouter une entrée au tableau `newsItems` (la section affiche pour
// l'instant la première, en pleine page : pas de grille d'articles).
//
// Une actualité contient :
//   - `title` / `titleLines` : le titre, et sa coupe en lignes sur téléphone
//                  (sur grand écran, les lignes se suivent sur une seule) ;
//   - `eyebrow`  : la mention au-dessus du titre ;
//   - `intro`    : le texte d'introduction, sous le titre ;
//   - `heroImage`, `article.image` : les deux emplacements photo (voir ci-dessous) ;
//   - `manifesto`: la citation et la phrase qui la suit ;
//   - `article`  : les paragraphes de présentation, la photo secondaire et le
//                  lien d'écoute ;
//   - `timeline` : la frise "À venir".
//
// Emplacements photo (composant ui/NewsImage) :
//   - `src`         : l'image. Tant que c'est `null`, un cadre neutre avec le
//                     texte `placeholder` occupe exactement la place prévue :
//                     ajouter la photo ne décale rien. Pour la renseigner,
//                     l'importer puis la mettre ici :
//                       import heroWomanKaLead from '../assets/images/news/hero-woman-ka-lead.jpg'
//                       heroImage: { src: heroWomanKaLead, ... }
//   - `alt`         : le texte alternatif (laisser '' si l'image est purement
//                     décorative) ;
//   - `ratio`       : le format du cadre, '16 / 9', '4 / 5'... L'image le remplit
//                     en étant recadrée, jamais déformée ;
//   - `mobileRatio` : (facultatif) le format sur téléphone, s'il doit différer ;
//   - `position`    : le cadrage dans le cadre (comme `object-position` en CSS :
//                     '50% 50%' = centré, '50% 20%' = on garde le haut de l'image) ;
//   - `placeholder` : le texte du cadre vide.
//
// Règle des adresses (comme dans data/home.js) : `null` = pas encore de
// destination (l'élément reste visible mais inactif) ; "https://..." = lien
// externe, ouvert dans un nouvel onglet.
//
// Les paragraphes sont des listes de morceaux, pour mettre certains passages en
// forme : une chaîne simple = texte normal ; { bold: '...' } = gras ;
// { italic: '...' } = italique. Les espaces entre les morceaux font partie des
// chaînes (les garder).
export const newsItems = [
  {
    id: 'woman-ka-lead',
    title: 'WOMAN KA LEAD',
    titleLines: ['WOMAN', 'KA LEAD'],
    eyebrow: 'NOUVEAU SINGLE — NOVEMBRE 2026 | CLIP',
    intro: "Après une première trilogie introspective, WOMAN KA LEAD est le premier single d'un nouveau cycle.",
    heroImage: {
      src: heroWomanKaLead,
      alt: 'MAHJO, assise sur une chaise pliante dans une pièce aux rideaux dorés, tout en rouge, le visage caché par une couronne de fleurs rouges',
      ratio: '16 / 9',
      mobileRatio: '4 / 5', // sur téléphone, un cadre plus haut : 16/9 y serait une bande très basse
      position: '12% 50%', // sur téléphone, le cadrage garde la chaise et MAHJO (à gauche de la photo)
      placeholder: 'IMAGE HERO — WOMAN KA LEAD',
    },

    manifesto: {
      quote: '« MWEN PA KA SUIV, MWEN KA LEAD. »',
      caption: 'Avec WOMAN KA LEAD, MAHJO ne demande pas sa place : elle la prend.',
    },

    article: {
      paragraphs: [
        [
          'Plus direct, affirmé et solaire, le morceau aborde assurance, désir, limites, regard social et légitimité sans se transformer en manifeste. WOMAN KA LEAD avance, décide et met le corps en mouvement.',
        ],
      ],
      image: {
        src: secondaryWomanKaLead,
        alt: 'Portrait de profil de MAHJO, yeux fermés, un bâton de sucre d\'orge rouge et blanc contre les lèvres, la main gantée de cuir bordeaux',
        ratio: '4 / 5',
        position: '52% 50%', // le cadre vertical garde le visage, le gant et le bâton (au centre de la photo)
        placeholder: 'IMAGE SECONDAIRE — WOMAN KA LEAD',
      },
      // Bouton sous la photo secondaire. `href` : voir la règle des adresses en
      // haut du fichier. Tant que c'est `null`, le bouton est désactivé et
      // `unavailable` s'affiche dessous.
      listen: {
        label: "LIEN D'ÉCOUTE PRIVÉ",
        href: null,
        unavailable: 'Lien indisponible pour le moment',
      },
    },

    // Frise "À venir". `confirmed: false` : période de projets, pas de dates
    // confirmées (son point est dessiné vide).
    timeline: {
      title: 'À venir',
      periods: [
        {
          year: '2026',
          confirmed: true,
          items: ['WOMAN KA LEAD — NOVEMBRE 2026', 'CONSTRUCTION LIVE SET POUR 2027'],
        },
        {
          year: '2027',
          confirmed: false,
          items: ['SORTIE DU NOUVEL EP', 'RELEASE PARTY', 'LIVE'],
        },
      ],
      note: {
        label: 'SCÈNES À CONFIRMER',
        text: "des dates live sont en préparation pour accompagner l'EP en 2027.",
      },
    },
  },
]
