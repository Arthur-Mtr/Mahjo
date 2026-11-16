// Contenu de la page « Politique de confidentialité » (voir pages/PrivacyPolicy), à l'adresse
// /confidentialite. Même format que data/legal.js : voir l'explication en tête de ce fichier.
//
// ⚠️ BROUILLON — À FAIRE VALIDER AVANT PUBLICATION.
// Ce texte n'a pas de valeur juridique tant qu'il n'a pas été relu par une personne compétente
// (juriste, ou le délégué à la protection des données s'il y en a un). Il ne reprend que :
//   - les faits connus du site (formulaire, double opt-in, Brevo, Vercel, identité de l'éditeur, déjà
//     présente dans les mentions légales) ;
//   - les droits prévus par le RGPD, qui sont les mêmes pour tous les sites.
// Tout ce qui dépend d'une décision ou d'un fait non vérifié est écrit en gras sous la forme
// « [À VALIDER : ...] » : il faut le compléter, puis supprimer la mention. Les repérer avec
// la recherche « À VALIDER » (ou « À DÉFINIR »). Liste complète dans docs/newsletter-brevo.md.
//
// Texte en français seulement (comme les mentions légales) : l'anglais affiche l'avis habituel.

const contactEmail = { text: 'contact@mahjomusic.com', href: 'mailto:contact@mahjomusic.com' }
const toValidate = (text) => ({ bold: `[À VALIDER : ${text}]` })

export const privacyTitle = 'Politique de confidentialité'

export const privacyUpdatedAt = 'Version provisoire — en attente de validation'

export const privacySections = [
  {
    title: '1. Responsable du traitement',
    blocks: [
      {
        p: [
          'Le responsable du traitement des données collectées par le formulaire de newsletter du site MAHJO est la société ',
          { bold: 'MILLESIXCENTHUIT' },
          ", société par actions simplifiée dont le siège social est situé Chez SOFRADOM, 282 rue des Pyrénées, 75020 Paris, France (voir les mentions légales du site).",
        ],
      },
      { p: ['Contact pour toute question relative aux données personnelles : ', contactEmail] },
      { p: [toValidate('désignation ou non d’un délégué à la protection des données, et ses coordonnées le cas échéant')] },
    ],
  },
  {
    title: '2. Données collectées',
    blocks: [
      {
        p: [
          "Lorsque vous vous inscrivez à la newsletter, votre adresse e-mail est la seule information que vous renseignez. Le site ne vous demande ni nom, ni autre donnée.",
        ],
      },
      {
        p: [
          "Le prestataire d'envoi enregistre également les informations liées à la gestion de votre inscription (par exemple l'état de votre inscription et la date de votre confirmation).",
          ' ',
          toValidate('liste exacte des données de preuve conservées par Brevo (date et heure, adresse IP éventuelle...)'),
        ],
      },
      { p: ["Le formulaire d'inscription ne dépose aucun cookie."] },
    ],
  },
  {
    title: '3. Finalité du traitement',
    blocks: [
      {
        p: [
          "Votre adresse e-mail est utilisée uniquement pour vous envoyer la newsletter de MAHJO et vous informer de ses actualités.",
          ' ',
          toValidate('nature précise des envois (sorties, concerts, boutique, autres) et éventuelle mention des offres commerciales'),
        ],
      },
    ],
  },
  {
    title: '4. Base légale : votre consentement',
    blocks: [
      {
        p: [
          "Le traitement repose sur votre consentement (article 6.1.a du RGPD). Il est recueilli en cochant la case « J'accepte de recevoir la newsletter », qui n'est jamais cochée par défaut, puis confirmé par e-mail (voir ci-dessous).",
        ],
      },
      { p: ["Vous pouvez retirer votre consentement à tout moment, sans que cela remette en cause les envois déjà effectués."] },
    ],
  },
  {
    title: '5. Confirmation de l’inscription (double opt-in)',
    blocks: [
      {
        p: [
          "Après avoir validé le formulaire, vous recevez un e-mail de confirmation. Votre adresse n'est ajoutée à la liste d'envoi qu'une fois que vous avez cliqué sur le lien qu'il contient. Sans ce clic, aucune newsletter ne vous est envoyée.",
        ],
      },
      { p: [toValidate('durée de conservation d’une demande jamais confirmée')] },
    ],
  },
  {
    title: '6. Désinscription',
    blocks: [
      {
        p: [
          "Chaque newsletter contient un lien de désinscription. Vous pouvez aussi demander votre désinscription en écrivant à ",
          contactEmail,
          '.',
        ],
      },
      {
        p: [
          "Une fois désinscrit, vous ne recevez plus de newsletter et vous n'êtes pas réinscrit automatiquement.",
          ' ',
          toValidate('conservation éventuelle de l’adresse sur une liste de suppression pour respecter votre choix, et sa durée'),
        ],
      },
    ],
  },
  {
    title: '7. Destinataires et prestataires techniques',
    blocks: [
      { p: ["Vos données sont accessibles à la société MILLESIXCENTHUIT, ainsi qu'aux prestataires techniques suivants, qui les traitent pour son compte :"] },
      {
        list: [
          [{ bold: 'Brevo' }, " (société Sendinblue SAS) : envoi des e-mails et gestion de la liste d'inscription."],
          [{ bold: 'Vercel Inc.' }, " : hébergement du site et du service qui transmet votre adresse à Brevo."],
        ],
      },
      { p: [toValidate('contrats de sous-traitance conclus avec chaque prestataire, et autres destinataires éventuels')] },
    ],
  },
  {
    title: '8. Transferts de données hors de l’Union européenne',
    blocks: [
      {
        p: [
          "Vercel Inc. est établie aux États-Unis (voir les mentions légales).",
          ' ',
          toValidate('lieu d’hébergement des données chez Brevo, et garanties encadrant les transferts hors Union européenne (clauses contractuelles types, cadre de protection des données UE–États-Unis...)'),
        ],
      },
    ],
  },
  {
    title: '9. Durée de conservation',
    blocks: [
      {
        p: [
          toValidate('durée de conservation des adresses inscrites (par exemple jusqu’à la désinscription, avec suppression après une période d’inactivité à fixer) — À DÉFINIR'),
        ],
      },
    ],
  },
  {
    title: '10. Vos droits',
    blocks: [
      {
        p: [
          'Conformément au RGPD et à la loi Informatique et Libertés, vous disposez des droits suivants sur vos données :',
        ],
      },
      {
        list: [
          ["droit d'accès ;"],
          ['droit de rectification ;'],
          ["droit à l'effacement ;"],
          ['droit à la limitation du traitement ;'],
          ["droit d'opposition ;"],
          ['droit à la portabilité ;'],
          ['droit de retirer votre consentement à tout moment ;'],
          ['droit de définir des directives relatives au sort de vos données après votre décès.'],
        ],
      },
      { p: ['Pour les exercer, écrivez à ', contactEmail, '.'] },
      {
        p: [
          'Si vous estimez, après nous avoir contactés, que vos droits ne sont pas respectés, vous pouvez introduire une réclamation auprès de la CNIL (',
          { text: 'www.cnil.fr', href: 'https://www.cnil.fr' },
          ').',
        ],
      },
    ],
  },
  {
    title: '11. Cookies',
    blocks: [
      {
        p: [
          "L'inscription à la newsletter n'utilise aucun cookie. Le choix de la langue du site est mémorisé sur votre appareil. Les clips YouTube ne se chargent automatiquement qu'avec votre accord, donné ou refusé dans le bandeau « Cookies », que vous pouvez rouvrir à tout moment depuis le pied de page.",
        ],
      },
      { p: [toValidate('articulation avec la politique relative aux cookies mentionnée dans les mentions légales')] },
    ],
  },
]
