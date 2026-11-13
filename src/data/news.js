import heroWomanKaLead from '../assets/images/news/hero-woman-ka-lead.jpg'
import secondaryWomanKaLead from '../assets/images/news/secondary-woman-ka-lead.webp'

// Contenu de la section "News" (voir components/sections/NewsSection). La STRUCTURE de
// l'actualité est ici ; ses TEXTES (mention, introduction, phrase sous la citation, paragraphes,
// textes alternatifs des photos, libellé du bouton d'écoute) sont dans i18n/locales/fr.json et
// en.json, clés `news.*`, pour être écrits dans chaque langue : NewsSection les assemble.
// Pour présenter une autre actualité, ajouter une entrée au tableau `newsItems` et ses textes
// dans les deux langues (la section affiche pour l'instant la première, en pleine page : pas de
// grille d'articles).
//
// Une actualité contient :
//   - `title` / `titleLines` : le titre (le nom du morceau, jamais traduit), et sa coupe en lignes
//                  sur téléphone (sur grand écran, les lignes se suivent sur une seule) ;
//   - `heroImage`, `article.image` : les deux emplacements photo (voir ci-dessous) ;
//   - `manifesto.quote` : la citation, dans sa langue d'origine (le créole de MAHJO) : elle n'est
//                  pas traduite ;
//   - `article`  : la photo secondaire et l'adresse du bouton d'écoute.
//
// Emplacements photo (composant ui/NewsImage) :
//   - `src`         : l'image. Tant que c'est `null`, un cadre neutre avec le
//                     texte `placeholder` occupe exactement la place prévue :
//                     ajouter la photo ne décale rien. Pour la renseigner,
//                     l'importer puis la mettre ici :
//                       import heroWomanKaLead from '../assets/images/news/hero-woman-ka-lead.jpg'
//                       heroImage: { src: heroWomanKaLead, ... }
//   - le texte alternatif est dans les traductions (`news.heroAlt`, `news.imageAlt`) ;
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
export const newsItems = [
  {
    id: 'woman-ka-lead',
    title: 'WOMAN KA LEAD',
    titleLines: ['WOMAN', 'KA LEAD'],
    heroImage: {
      src: heroWomanKaLead,
      ratio: '16 / 9',
      mobileRatio: '4 / 5', // sur téléphone, un cadre plus haut : 16/9 y serait une bande très basse
      position: '12% 50%', // sur téléphone, le cadrage garde la chaise et MAHJO (à gauche de la photo)
      placeholder: 'IMAGE HERO — WOMAN KA LEAD',
    },

    manifesto: {
      quote: '« MWEN PA KA SUIV, MWEN KA LEAD. »',
    },

    article: {
      image: {
        src: secondaryWomanKaLead,
        ratio: '4 / 5',
        position: '52% 50%', // le cadre vertical garde le visage, le gant et le bâton (au centre de la photo)
        placeholder: 'IMAGE SECONDAIRE — WOMAN KA LEAD',
      },
      // Bouton sous la photo secondaire. `href` : voir la règle des adresses en
      // haut du fichier. Tant que c'est `null`, le bouton est désactivé et un message
      // (`news.listenUnavailable`) s'affiche dessous.
      listen: {
        href: 'https://bfan.link/woman-ka-lead', // la page de pré-sauvegarde de WOMAN KA LEAD
      },
    },
  },
]
