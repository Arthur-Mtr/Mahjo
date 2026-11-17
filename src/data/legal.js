// Contenu de la page "Mentions légales" (voir pages/LegalNotice), à l'adresse
// /mentions-legales. Tout le texte est ici, jamais dans les composants.
//
// Chaque section a un titre et une liste de blocs :
//   - { p: [...] }       → un paragraphe ;
//   - { list: [...] }    → une liste à puces (un élément = une liste de morceaux).
// Un paragraphe (ou un élément de liste) est une liste de morceaux :
//   - une chaîne simple            → texte normal ;
//   - { bold: '...' }              → texte en gras ;
//   - { text: '...', href: '...' } → lien (mailto: pour une adresse e-mail).
// Les espaces entre les morceaux font partie des chaînes (les garder).
//
// Attention aux apostrophes : un texte qui en contient doit être entouré de
// guillemets doubles "...", pas de guillemets simples '...'.

const contactEmail = { text: 'contact@mahjomusic.com', href: 'mailto:contact@mahjomusic.com' }

export const legalTitle = 'Mentions légales'

export const legalUpdatedAt = 'Dernière mise à jour : 17 novembre 2026'

export const legalSections = [
  {
    title: '1. Éditeur du site',
    blocks: [
      {
        p: [
          "Le site internet MAHJO, accessible à l'adresse ",
          { text: 'www.mahjomusic.com', href: 'https://www.mahjomusic.com' },
          ', est édité par :',
        ],
      },
      {
        p: [
          { bold: 'MILLESIXCENTHUIT' },
          ', société par actions simplifiée (SAS) au capital social de 1 000 €.',
        ],
      },
      {
        list: [
          ['Siège social : Chez SOFRADOM, 282 rue des Pyrénées, 75020 Paris, France'],
          ['SIREN : 131 981 631'],
          ['SIRET : 131 981 631 00016'],
          ['Immatriculation : RCS Paris — 131 981 631 (à confirmer)'],
          ['TVA intracommunautaire : FR23 131 981 631'],
          ['Adresse électronique : ', contactEmail],
        ],
      },
      {
        p: [
          "La société MILLESIXCENTHUIT exerce notamment une activité d'enregistrement sonore et d'édition musicale.",
        ],
      },
    ],
  },
  {
    title: '2. Direction de la publication',
    blocks: [
      {
        p: [
          'La directrice de la publication est Joanna SANGUA, présidente de la société MILLESIXCENTHUIT, sous réserve de confirmation de cette fonction.',
        ],
      },
    ],
  },
  {
    title: '3. Hébergement du site',
    blocks: [
      { p: ['Le site est hébergé par :'] },
      {
        p: [
          { bold: 'Vercel Inc.' },
          '\n440 N Barranca Avenue, #4133\nCovina, CA 91723\nÉtats-Unis\nSite internet : ',
          { text: 'https://vercel.com', href: 'https://vercel.com' },
        ],
      },
    ],
  },
  {
    title: '4. Propriété intellectuelle',
    blocks: [
      {
        p: [
          'Les contenus présents sur le site MAHJO, notamment les textes, photographies, illustrations, éléments graphiques, logos, vidéos, créations musicales et éléments de design, sont protégés par les dispositions applicables du Code de la propriété intellectuelle.',
        ],
      },
      {
        p: [
          "Ils appartiennent à la société MILLESIXCENTHUIT ou sont utilisés avec l'autorisation de leurs titulaires respectifs.",
        ],
      },
      {
        p: [
          'Sauf autorisation préalable et écrite des titulaires des droits concernés, toute reproduction, représentation, modification, adaptation ou exploitation des contenus du site, en dehors des exceptions prévues par la loi, est interdite.',
        ],
      },
    ],
  },
  {
    title: '5. Responsabilité',
    blocks: [
      {
        p: [
          'La société MILLESIXCENTHUIT veille à fournir sur le site des informations aussi exactes et actualisées que possible.',
        ],
      },
      {
        p: [
          "Toutefois, certaines informations, notamment les dates d'événements, les disponibilités de produits et les contenus provenant de services tiers, sont susceptibles d'évoluer.",
        ],
      },
      {
        p: [
          'La société ne saurait exclure les responsabilités qui lui incombent légalement, notamment dans le cadre des ventes réalisées sur le site.',
        ],
      },
    ],
  },
  {
    title: '6. Données personnelles',
    blocks: [
      {
        p: [
          "La société MILLESIXCENTHUIT est responsable des traitements de données personnelles qu'elle détermine dans le cadre de l'exploitation du site MAHJO.",
        ],
      },
      {
        p: [
          'Les informations relatives aux données collectées, aux finalités des traitements, aux destinataires, aux durées de conservation et aux droits des utilisateurs sont détaillées dans la Politique de confidentialité, accessible depuis le site.',
        ],
      },
      {
        p: [
          'Pour toute question relative aux données personnelles, les utilisateurs peuvent contacter : ',
          contactEmail,
        ],
      },
    ],
  },
  {
    title: '7. Cookies et traceurs',
    blocks: [
      {
        p: [
          "Le site ne dépose aucun cookie de lui-même. Il enregistre seulement, dans le stockage local du navigateur du visiteur (sans cookie), son choix de langue lorsqu'il le fait, et son choix concernant les vidéos YouTube, conservé six mois.",
        ],
      },
      {
        p: [
          "Les clips sont diffusés par YouTube (Google) : leur lecteur n'est chargé automatiquement qu'avec l'accord du visiteur, donné dans le bandeau « Cookies », ou lorsqu'il clique sur le bouton de lecture. YouTube peut alors déposer des cookies ou collecter des données. Les images d'aperçu des clips sont chargées depuis les serveurs de YouTube dès l'affichage de la page, ce qui leur transmet l'adresse IP du visiteur.",
        ],
      },
      {
        p: [
          "La mesure d'audience (Vercel Web Analytics) fonctionne sans cookie. Le visiteur peut modifier son choix à tout moment avec le lien « Cookies » du pied de page. Pour plus d'informations, voir la Politique de confidentialité, accessible depuis le site.",
        ],
      },
    ],
  },
  {
    title: '8. Contact',
    blocks: [
      {
        p: [
          "Pour toute question relative au site ou à son contenu, vous pouvez contacter la société MILLESIXCENTHUIT à l'adresse suivante : ",
          contactEmail,
        ],
      },
    ],
  },
]
