// Contenu de la page « Politique de confidentialité » (voir pages/PrivacyPolicy), à l'adresse
// /confidentialite. Même format que data/legal.js : voir l'explication en tête de ce fichier.
//
// Ce texte ne contient que :
//   - des faits connus du site (formulaire, double opt-in, services utilisés, identité de l'éditeur, déjà
//     présente dans les mentions légales) et du code (cookies, stockage local, services tiers) ;
//   - des informations PUBLIÉES par les prestataires (Brevo, Vercel, OVHcloud), relevées sur leurs pages
//     officielles le 17 novembre 2026 : leurs sources sont dans docs/newsletter-brevo.md ;
//   - les droits prévus par le RGPD, identiques pour tous les sites.
// Rien n'y est supposé : ce que les prestataires ne publient pas (durées de conservation de leurs journaux, lieu
// d'hébergement de la messagerie...) n'est pas affirmé. À RELIRE si un prestataire, un service ou une pratique
// change (par exemple l'ouverture de la boutique Shopify, un nouvel outil de mesure d'audience, une suppression
// manuelle des contacts désinscrits dans Brevo) : le texte doit toujours décrire ce qui se passe réellement.
//
// Texte en français seulement (comme les mentions légales) : l'anglais affiche l'avis habituel.

const contactEmail = { text: 'contact@mahjomusic.com', href: 'mailto:contact@mahjomusic.com' }

export const privacyTitle = 'Politique de confidentialité'

export const privacyUpdatedAt = 'Dernière mise à jour : 17 novembre 2026'

export const privacySections = [
  {
    title: '1. Responsable du traitement',
    blocks: [
      {
        p: [
          'Le responsable du traitement des données personnelles collectées par le site MAHJO est la société ',
          { bold: 'MILLESIXCENTHUIT' },
          ", société par actions simplifiée dont le siège social est situé Chez SOFRADOM, 282 rue des Pyrénées, 75020 Paris, France (voir les mentions légales du site).",
        ],
      },
      { p: ['Contact pour toute question relative aux données personnelles : ', contactEmail] },
      { p: ["Aucun délégué à la protection des données n'a été désigné."] },
    ],
  },
  {
    title: '2. Données collectées et finalités',
    blocks: [
      { p: [{ bold: 'Newsletter.' }, " Votre adresse e-mail est la seule information demandée par le formulaire d'inscription. Elle est utilisée uniquement pour vous envoyer la newsletter de MAHJO : ses actualités, ses concerts, sa boutique et des offres commerciales."] },
      {
        p: [
          { bold: 'Preuves de votre inscription.' },
          " Selon la documentation publiée par Brevo, le service qui envoie nos e-mails, la procédure de double opt-in enregistre la date et l'heure d'envoi de l'e-mail de confirmation ainsi que son contenu, puis, lorsque vous confirmez, la date et l'heure de la confirmation, votre adresse e-mail et votre adresse IP. Ces informations servent à prouver votre consentement.",
        ],
      },
      { p: [{ bold: 'Messages.' }, " Si vous écrivez à l'adresse de contact, votre adresse e-mail et le contenu de votre message sont utilisés pour vous répondre."] },
      {
        p: [
          { bold: 'Visite du site.' },
          " Comme pour tout site internet, l'hébergeur du site (Vercel) traite des données techniques de connexion, dont votre adresse IP, pour acheminer les pages. Le site mesure aussi sa fréquentation avec Vercel Web Analytics, un outil qui fonctionne sans cookie : selon Vercel, les visiteurs y sont identifiés par une empreinte (hash) créée à partir de la requête, la durée d'une session n'est pas conservée au-delà de 24 heures, et les données enregistrées (date, page consultée, site d'origine, localisation géographique approximative, type d'appareil, système et navigateur) ne sont pas associées à une personne ni à une adresse IP.",
        ],
      },
    ],
  },
  {
    title: '3. Base légale : votre consentement',
    blocks: [
      {
        p: [
          "L'envoi de la newsletter repose sur votre consentement (article 6.1.a du RGPD). Il est recueilli en cochant la case « J'accepte de recevoir la newsletter », qui n'est jamais cochée par défaut, puis confirmé par e-mail (voir ci-dessous). Le chargement automatique des clips YouTube repose lui aussi sur votre consentement, donné ou refusé dans le bandeau « Cookies ».",
        ],
      },
      { p: ["Vous pouvez retirer votre consentement à tout moment, sans que cela remette en cause les envois déjà effectués."] },
    ],
  },
  {
    title: '4. Confirmation de l’inscription (double opt-in)',
    blocks: [
      {
        p: [
          "Après avoir validé le formulaire, vous recevez un e-mail de confirmation. Votre adresse n'est ajoutée à la liste d'envoi qu'une fois que vous avez cliqué sur le lien qu'il contient ; selon Brevo, ce lien expire au bout de 30 jours. Tant que vous n'avez pas confirmé, aucune newsletter ne vous est envoyée.",
        ],
      },
    ],
  },
  {
    title: '5. Désinscription',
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
          "Une fois désinscrit, vous ne recevez plus de newsletter. Pour respecter votre choix et ne jamais vous réinscrire sans votre accord, votre adresse reste enregistrée dans la liste des contacts désinscrits de Brevo, sans autre utilisation. Vous pouvez demander son effacement complet en nous écrivant. Vous n'êtes jamais réinscrit automatiquement : une nouvelle inscription suppose une nouvelle demande, confirmée par e-mail.",
        ],
      },
    ],
  },
  {
    title: '6. Destinataires et prestataires techniques',
    blocks: [
      { p: ["Vos données sont accessibles à la société MILLESIXCENTHUIT, ainsi qu'aux prestataires techniques suivants, qui interviennent pour son compte :"] },
      {
        list: [
          [{ bold: 'Brevo' }, " (société mère : Brevo SAS, Paris, France) : envoi des e-mails et gestion de la liste d'inscription. Dans son contrat de services, Brevo agit comme sous-traitant pour ces traitements."],
          [{ bold: 'Vercel Inc.' }, " (États-Unis) : hébergement du site, service qui transmet votre adresse à Brevo lors de l'inscription, et mesure d'audience sans cookie."],
          [{ bold: 'OVH SAS' }, " (Roubaix, France) : nom de domaine et messagerie de l'adresse de contact."],
          [{ bold: 'YouTube (Google)' }, " : diffusion des clips vidéo (voir la section Cookies et stockage local)."],
        ],
      },
    ],
  },
  {
    title: '7. Transferts de données hors de l’Union européenne',
    blocks: [
      {
        p: [
          { bold: 'Brevo.' },
          " Brevo indique stocker les données sur des serveurs sécurisés ; dans la liste publique de ses sous-traitants d'infrastructure, il mentionne, pour l'hébergement, OVH (France) et Google Cloud Platform (France, Belgique). Il indique également que des données personnelles peuvent être transférées hors de l'Espace économique européen, notamment vers les États-Unis et l'Inde, avec des garanties appropriées, et que Brevo, Inc. adhère au cadre de protection des données UE–États-Unis (Data Privacy Framework).",
        ],
      },
      {
        p: [
          { bold: 'Vercel.' },
          " Vercel Inc. est établie aux États-Unis et indique adhérer au cadre de protection des données UE–États-Unis (Data Privacy Framework) et s'appuyer sur les clauses contractuelles types de la Commission européenne. Par défaut, les fonctions de Vercel s'exécutent à Washington, D.C. (États-Unis) : l'adresse saisie dans le formulaire de newsletter transite donc par ce service avant d'être transmise à Brevo.",
        ],
      },
      {
        p: [
          { bold: 'OVH et YouTube (Google).' },
          " OVH SAS est une société française. Pour YouTube (Google), voir la section suivante.",
        ],
      },
    ],
  },
  {
    title: '8. Cookies et stockage local',
    blocks: [
      { p: ["Le site ne dépose aucun cookie de lui-même. Il enregistre seulement, dans le stockage local de votre navigateur (donc sans cookie, et sans quitter votre appareil), deux informations :"] },
      {
        list: [
          ["votre choix de langue (français ou anglais), uniquement lorsque vous le faites vous-même ;"],
          ["votre choix concernant les clips YouTube, conservé six mois (vous pouvez le modifier à tout moment grâce au lien « Cookies » du pied de page)."],
        ],
      },
      {
        p: [
          "Les clips sont diffusés par YouTube (Google). Leur lecteur n'est chargé automatiquement qu'avec votre accord, donné dans le bandeau « Cookies » ; sans accord, il ne se charge que lorsque vous cliquez sur le bouton de lecture. YouTube peut alors déposer des cookies et collecter des données selon sa propre politique. Les images d'aperçu des clips sont, elles, chargées depuis les serveurs de YouTube dès l'affichage de la page, ce qui leur transmet votre adresse IP.",
        ],
      },
      { p: ["La mesure d'audience du site (Vercel Web Analytics) fonctionne sans cookie et ne demande donc pas de consentement. Les polices du site sont hébergées sur le site lui-même."] },
    ],
  },
  {
    title: '9. Durées de conservation',
    blocks: [
      { p: ["Les adresses inscrites à la newsletter sont conservées jusqu'à votre désinscription ; ensuite, votre adresse n'est gardée que dans la liste des désinscrits (voir la section 5), ou effacée si vous le demandez."] },
      { p: ["Une demande d'inscription que vous ne confirmez pas n'est pas ajoutée à la liste d'envoi (le lien de confirmation expire après 30 jours)."] },
      { p: ["Les prestataires indiquent leurs propres durées de conservation dans leurs politiques de confidentialité."] },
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
]
