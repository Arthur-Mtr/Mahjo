# Newsletter MAHJO — intégration Brevo (double opt-in)

## Comment ça marche

```
Visiteur → formulaire (NewsletterForm) → POST /api/subscribe → API Brevo
        → e-mail de confirmation (modèle Brevo) → clic du visiteur
        → Brevo ajoute le contact à la liste n° 3 → /newsletter/confirmation
```

- **Formulaire** (`src/components/sections/NewsletterForm`) : valide l'e-mail et le consentement, puis appelle
  `src/services/newsletter.js`, qui contacte **uniquement** `/api/subscribe`. Le navigateur ne parle jamais à Brevo.
- **Fonction serveur** (`api/subscribe.js`) : vérifie la demande, regarde si le contact existe déjà chez Brevo, et sinon
  demande à Brevo d'envoyer l'e-mail de confirmation (`POST /v3/contacts/doubleOptinConfirmation`). La clé API
  (`BREVO_API_KEY`) n'est lue que là.
- **Brevo** génère le lien de confirmation, envoie l'e-mail et n'ajoute le contact à la liste 3 qu'après le clic.
  Le site ne fabrique aucun jeton et n'envoie aucun e-mail lui-même.
- **Page de retour** : `/newsletter/confirmation` (FR/EN), qui ne fait que remercier.

Les campagnes, modèles et listes se gèrent dans Brevo : aucune intervention dans le code n'est nécessaire.

## Variables d'environnement (Vercel → Settings → Environment Variables)

| Variable | Obligatoire | Rôle |
| --- | --- | --- |
| `BREVO_API_KEY` | oui | Clé API Brevo (type **Secret**). Déjà enregistrée en Production. |
| `BREVO_DOI_TEMPLATE_ID` | oui | Identifiant **numérique** du modèle de confirmation. **À ajouter** quand le modèle existera. |
| `SITE_URL` | non | Adresse du site pour la page de retour après confirmation. Défaut : `https://www.mahjomusic.com`. **Inutile à régler** pour le site officiel. Elle **s'ajoute** aux origines autorisées sans jamais remplacer le site officiel. |
| `ALLOWED_ORIGINS` | non | Autres origines autorisées à appeler la fonction (séparées par des virgules). Le site (avec ou sans `www`) est toujours autorisé ; `localhost` ne l'est **jamais** par défaut (voir « En local »). |

Ne **jamais** préfixer ces variables par `VITE_` : elles seraient incluses dans le code envoyé aux visiteurs.
Si l'une des deux obligatoires manque, le formulaire répond « service temporairement indisponible » et **Brevo n'est
pas contacté**. Après avoir ajouté ou modifié une variable dans Vercel, il faut **redéployer** pour qu'elle soit prise en compte.

## Ce qui reste à faire dans Brevo

1. Créer le **modèle d'e-mail de confirmation (double opt-in)**, expéditeur `MAHJO <contact@mahjomusic.com>`.
   Il doit contenir le lien de confirmation `{{ params.DOIurl }}` (bouton ou lien) et une phrase indiquant qu'en cas
   de demande non voulue, on peut ignorer l'e-mail. Un seul modèle, éventuellement bilingue FR/EN, convient pour commencer.
2. Relever son **identifiant numérique**, l'enregistrer dans Vercel sous `BREVO_DOI_TEMPLATE_ID` (Production), puis redéployer.
3. Vérifier que la **restriction d'adresses IP** de Brevo (Sécurité → Adresses IP autorisées) ne bloque pas les IP inconnues :
   Vercel n'a pas d'IP de sortie fixe, et une requête d'IP non autorisée est rejetée même avec une clé valide.
4. (Facultatif) Créer un attribut de contact `LANGUAGE` pour segmenter les campagnes par langue. Le site ne l'envoie pas
   encore : la documentation de Brevo précise que les attributs envoyés doivent exister dans le compte.

## Contacts déjà connus, désinscrits, blacklistés

Avant toute demande de confirmation, la fonction lit le contact (`GET /v3/contacts/{e-mail}`) :

- **Introuvable (404)** → demande de confirmation envoyée.
- **Trouvé, quel que soit son état** (inscrit, désinscrit, blacklisté, en attente…) → **rien n'est écrit**, et la réponse
  au visiteur est identique à celle d'une inscription : on ne révèle jamais si une adresse est déjà connue.
- **Lecture impossible** (panne, délai dépassé, clé refusée, trop de requêtes) → **jamais** traitée comme « introuvable » :
  aucune écriture, et un message d'erreur ou d'indisponibilité.

La documentation de Brevo ne précise pas comment le double opt-in traite un contact existant ; c'est pourquoi la
fonction ne s'en remet pas à Brevo et applique elle-même cette règle prudente.

### Limites à connaître (cas à traiter à la main)

- **Contact connu mais jamais inscrit à cette liste** (ajouté ailleurs dans Brevo, importé, issu d'une autre liste) :
  il ne peut pas s'inscrire par le formulaire, puisqu'on ne distingue pas ce cas d'une ancienne désinscription.
  Pour l'ajouter : demande explicite de la personne, puis ajout manuel dans Brevo par Johanna.
- **Demande de confirmation jamais confirmée** : si Brevo crée alors une fiche contact, une nouvelle tentative
  (e-mail perdu, dans les indésirables) sera ignorée de la même façon. À observer lors du test réel (étape 6 ci-dessous) ;
  si cela se confirme, l'assouplir demandera une décision (l'état « en attente » n'est pas documenté par Brevo).
- **Anciennes désinscriptions** : on ne les détecte que si Brevo les reflète sur le contact (`listUnsubscribed`,
  `emailBlacklisted`, ou simple existence de la fiche). Une désinscription qui aurait supprimé la fiche ne serait pas vue ;
  c'est le rôle du consentement + double opt-in (c'est la personne qui reconfirme).
- **Ne jamais** changer le statut d'un désinscrit sans demande explicite de la personne.

## Protection contre les abus

En place :

- Méthode `POST` seulement, taille limitée, validation de l'e-mail et du consentement côté serveur.
- Vérification de l'origine de la requête : un garde-fou, **pas** une authentification (un script peut l'imiter). L'en-tête `Origin` est
  comparé à une liste fermée : `https://www.mahjomusic.com` et `https://mahjomusic.com` (toujours autorisés, quelle que soit la
  configuration), plus ce qu'ajoutent `SITE_URL`, `ALLOWED_ORIGINS` et l'adresse du déploiement en cours. Sans `Origin` (ou avec
  `null`), l'origine du `Referer` sert de repli ; un `Origin` étranger n'est jamais rattrapé par un `Referer` légitime. Une origine
  refusée est notée dans le journal (`origin_rejected`, avec l'adresse refusée) pour le diagnostic.
- Champ piège invisible (`extraNote`, au nom neutre pour que les gestionnaires de mots de passe ne le remplissent pas) et temps minimal de remplissage : un robot repéré reçoit la réponse neutre, sans appel à Brevo.
  Ces deux indices viennent du navigateur et restent contournables.
- Délai maximal de 4 s par appel à Brevo (deux appels de suite : le total reste sous les 10 s d'une fonction Vercel) ; erreurs de Brevo jamais transmises au visiteur ; aucun journal contenant clé ou adresse.

**Pas de limitation de débit fiable dans le code** : un compteur en mémoire dans une fonction serverless ne l'est pas
(chaque instance a le sien et il disparaît à chaque redémarrage), donc aucun n'a été ajouté. Si du spam apparaît, options compatibles avec Vercel :

1. une **règle de limitation de débit** dans le pare-feu Vercel (Project → Firewall) sur `/api/subscribe` — sa disponibilité
   et ses limites dépendent du plan : à vérifier dans votre compte ;
2. la protection anti-robots de Vercel (BotID) ;
3. un CAPTCHA (par exemple Cloudflare Turnstile) : il charge un script tiers et pose la question du consentement
   (voir le bandeau cookies). **Ne pas l'ajouter sans décision préalable.**

Brevo limite aussi lui-même le nombre d'appels : la fonction répond « trop de tentatives » quand il le signale.

## Tester

### Sans Brevo (disponible tout de suite)

```bash
npm run test:newsletter
```

Simule Brevo et vérifie : méthode, origine, taille, validation, robots, configuration manquante, contact inconnu / connu /
désinscrit / blacklisté, pannes de lecture, erreurs du double opt-in, absence de fuite de clé ou d'adresse dans les réponses
et le journal. Ce n'est **pas** un test d'e-mail réel.

Un essai plus complet a aussi été fait en local : le site compilé et la vraie fonction derrière un serveur HTTP, avec un Brevo simulé, et le formulaire utilisé dans un navigateur (nouvelle adresse, adresse connue, désinscrite, panne de Brevo).

### En local avec la vraie fonction

`npm run dev` ne sert pas `/api` : le formulaire y affiche « service indisponible » (normal). Pour tester la fonction
dans un navigateur, il faut `vercel dev` (Vercel CLI, projet relié par `vercel link`), avec dans un fichier `.env.local`
(ignoré par git) `BREVO_API_KEY`, `BREVO_DOI_TEMPLATE_ID` et `ALLOWED_ORIGINS=http://localhost:3000` (adapter le port). Attention : avec une vraie clé, une inscription est réelle.

### Essai réel de bout en bout (quand le modèle Brevo existe)

Utiliser des adresses à soi, jamais celles de tiers. Voir la liste de contrôle à la fin de la livraison, reprise ici :

1. Variable `BREVO_DOI_TEMPLATE_ID` ajoutée dans Vercel (Production) et site redéployé.
2. Sur le site, adresse A + case cochée → message neutre à l'écran ; l'e-mail de confirmation arrive (vérifier aussi les indésirables) ;
   dans Brevo, le contact n'est **pas encore** dans la liste 3.
3. Clic sur le lien → arrivée sur `/newsletter/confirmation` dans la bonne langue ; dans Brevo, le contact est dans la liste 3.
4. Refaire une demande avec A (déjà inscrite) → **même message neutre**, aucun e-mail, aucun doublon dans Brevo.
5. Envoyer une campagne de test à la liste, cliquer le lien de désinscription → dans Brevo, A est désinscrite.
6. Refaire une demande avec A → même message neutre, **aucun e-mail**, A reste désinscrite dans Brevo.
7. Demande avec une adresse B, sans cliquer sur le lien, puis nouvelle demande avec B → noter si un e-mail arrive
   (voir « Limites »).
8. Cas d'erreur : case décochée, adresse invalide → messages d'erreur, aucune requête vers `/api/subscribe`.
9. Vérifier dans l'onglet Réseau que `/api/subscribe` répond bien en JSON (et non par la page d'accueil). La documentation de Vercel
   dit que le système de fichiers, donc les fonctions `/api`, passe avant les règles de redirection : `vercel.json` ne devrait pas
   avoir à changer. Sinon, exclure `/api/` de la règle (par ex. `"source": "/((?!api/).*)"`).
10. Vérifier qu'aucune clé n'apparaît dans l'onglet Réseau ni dans le code source de la page.

## Déploiements de prévisualisation (Preview)

Les variables ne s'appliquent qu'à l'environnement choisi dans Vercel : avec les variables en **Production** seulement, un déploiement de prévisualisation répond « indisponible ». Pour y tester, ajouter aussi les variables en Preview (les inscriptions seraient alors réelles) et activer, dans le projet, l'option « Enable access to System Environment Variables » : la fonction s'en sert (`VERCEL_URL`) pour autoriser l'adresse du déploiement. Si la protection de déploiement de Vercel est active, elle bloque aussi les appels à `/api`.

## Points juridiques à faire valider

La politique de confidentialité (`/confidentialite`, texte dans `src/data/privacy.js`) est un **brouillon**. Les mentions
`[À VALIDER : …]` y sont visibles : à compléter avec une personne compétente, puis à supprimer **avant la mise en ligne**.

- Désignation (ou non) d'un délégué à la protection des données.
- Données de preuve conservées par Brevo (date et heure, adresse IP éventuelle).
- Nature exacte des envois (actualités, concerts, boutique, offres commerciales).
- Durée de conservation d'une demande jamais confirmée.
- Conservation éventuelle d'une adresse désinscrite sur une liste de suppression, et sa durée.
- Contrats de sous-traitance avec Brevo et Vercel ; autres destinataires éventuels.
- Lieu d'hébergement des données chez Brevo ; garanties pour les transferts hors Union européenne.
- Durée de conservation des adresses inscrites.
- Articulation avec la politique cookies mentionnée dans les mentions légales (article 7).

Vérifier aussi que les mentions légales (article 6) renvoient correctement vers cette politique (le texte parle déjà d'une
« Politique de confidentialité, accessible depuis le site »), et traduire la page en anglais seulement après validation.
