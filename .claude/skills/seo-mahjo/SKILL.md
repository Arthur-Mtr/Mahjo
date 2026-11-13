---
name: seo-mahjo
description: SEO technique complet du site officiel de MAHJO (mahjomusic.com) — site d'artiste en React 19 + Vite d'une seule page, hébergé sur Vercel, avec vidéo d'accueil, clips YouTube et boutique Shopify. Couvre les balises title/meta/canonical, l'aperçu de partage (WhatsApp, Instagram, X), les données structurées MusicGroup / JSON-LD, le titre principal h1, le poster de la vidéo, robots.txt, sitemap, la connexion du domaine, Google Search Console et le suivi à chaque sortie. À utiliser pour toute demande de SEO, référencement, "apparaître sur Google", aperçu de lien, sitemap, données structurées ou vitesse concernant le site MAHJO, même si l'utilisateur ne dit pas "SEO technique".
---

# SEO — site MAHJO

Version personnalisée du skill général `seo-web` : même méthode (auditer, prioriser, appliquer, vérifier), mais avec les informations, les contraintes et les points d'attention propres au site de MAHJO. Les faits du projet (identité, domaine, profils, décisions, état du site) sont dans `references/mahjo.md` : **les lire en premier**. Ils sont à jour au 13 novembre 2026 ; quand quelque chose a pu changer (domaine connecté, nouvelle sortie, nouveaux produits), le revérifier dans le projet avant de s'y fier.

## Principes (et pourquoi)

1. **Les robots de partage ne lisent pas le JavaScript.** WhatsApp, Instagram, X, LinkedIn lisent le HTML brut. Sur ce site, tout le SEO va donc **directement dans `index.html`**. Aucun composant SEO ni bibliothèque : React 19 sait déjà gérer les balises, et ce site n'a qu'une page.
2. **Une seule page, une seule adresse.** Les sections (News, À propos, Musique, Shop, Clips) sont des ancres, pas des pages. Un seul titre, une seule description, un sitemap d'une seule adresse.
3. **Ne rien inventer.** Aucune biographie, récompense, chiffre, genre ou date que MAHJO n'a pas donnés. Aucune donnée structurée sans contenu réel et visible sur le site.
4. **Ne pas toucher au contenu visible** (textes, design, animations) sans accord. Le SEO se fait dans la tête du document, les attributs et les fichiers à la racine. Les deux seules exceptions prévues (un titre principal accessible et une image de repli pour la vidéo) ne doivent rien changer à l'apparence.
5. **Mesurer avant et après, sans promesse de score.** La vidéo plein écran de l'accueil plafonne la performance : on rapporte ce qui s'améliore, pas un objectif.
6. **Peu de dépendances.** Rien à installer pour le SEO de ce site.
7. **Le nom est ambigu** ("Mahjo" fait penser au mahjong) : toute la stratégie repose sur des signaux cohérents (même nom partout, liens croisés depuis les profils officiels). Voir `references/mahjo.md`, section « Hors site ».

## Étape 0 — Informations

Les infos connues sont déjà dans `references/mahjo.md` (domaine, hébergeur, ville, profils, décisions prises). **Ne redemander que ce qui est encore marqué ❓** : la publication ou non de « Paris » dans les données structurées, les décisions en attente (mesure d'audience, page de confidentialité, pages séparées plus tard). Sans ces valeurs, utiliser des placeholders `[entre crochets]` et les lister dans le rapport.

## Étape 1 — Audit

Suivre `references/audit.md` : la liste générale, puis la section « État connu de MAHJO » qui dit ce qui est déjà vérifié. Regarder le HTML **construit** (`dist/index.html`) et, si le domaine est connecté, le HTML réellement servi. Résultat : une courte liste « OK / à corriger / à faire à la main », par ordre d'impact, montrée avant d'appliquer si plusieurs changements ou une décision sont en jeu.

## Étape 2 — Appliquer, dans cet ordre

1. **Tête de `index.html`** : `lang="fr"` (déjà en place), `viewport` (déjà en place), `title`, `meta description`, `canonical` (`https://mahjomusic.com/`), `theme-color` (déjà en place). Les valeurs viennent de `references/mahjo.md`.
2. **Partage social** : `og:title`, `og:description`, `og:url`, `og:image` (absolue, 1200×630, JPG ou PNG), `og:image:alt`, `og:type`, `og:site_name`, `og:locale` (`fr_FR`), `twitter:card=summary_large_image`.
3. **Données structurées** : un seul bloc JSON-LD `MusicGroup` (modèle dans `references/structured-data.md`), avec `sameAs` pointant vers les quatre profils officiels. **Pas de liste d'œuvres écrite à la main** : elle deviendrait fausse à chaque sortie. Pas de `Product` tant que la boutique n'est pas réelle.
4. **Titre principal accessible** : le `h1` n'existe aujourd'hui qu'après l'ouverture de la porte d'accueil. Prévoir un `h1` « MAHJO » présent dès le chargement, masqué visuellement avec la classe prévue (`sr-only`), sans changer le rendu.
5. **Image de repli de la vidéo d'accueil** : un `poster` léger, utile au chargement et à l'aperçu. Voir `references/performance.md`.
6. **`robots.txt` et `sitemap.xml`** dans `public/` : une seule adresse (`https://mahjomusic.com/`), pas de `priority` ni de `changefreq`.
7. **Adresses inconnues** : voir la décision sur `vercel.json` dans `references/frameworks.md`.
8. **Images et performance** : voir `references/performance.md` et la liste d'audit.

## Étape 3 — Vérifier, et l'ordre avec le domaine

Le domaine `mahjomusic.com` est acheté chez OVH mais **peut ne pas être connecté à Vercel**. Vérifier son état avant de promettre quoi que ce soit en ligne (la procédure est dans `references/frameworks.md`).

- **Avant la connexion du domaine** : tout écrire avec l'adresse finale ; vérifier le HTML construit (balises présentes, URLs absolues, JSON-LD valide, un seul `h1`, aucun `noindex`). Ne pas partager l'adresse provisoire `.vercel.app`, ne pas soumettre le site à Google, ne **jamais** mettre `noindex` "pour attendre" (il se retrouverait sur le site final).
- **Après la connexion** : vérifier HTTPS, la redirection de `www` vers l'adresse sans `www`, puis les balises dans le HTML servi ; ajouter et vérifier le site dans Google Search Console (par enregistrement DNS `TXT`, plus simple chez OVH), envoyer le sitemap ; tester les aperçus (Facebook Sharing Debugger, LinkedIn Post Inspector, un envoi à soi-même dans WhatsApp). **Les aperçus ne se testent qu'après la connexion**, sinon l'image n'apparaît pas.
- Si Lighthouse est disponible, relever Performance / SEO / Accessibilité / Bonnes pratiques avant et après, et le dire tel quel.

## Étape 4 — Rapport

```
## SEO MAHJO — résumé
**Fait** : (changements, avec les fichiers)
**À fournir** : (image de partage, genre, décisions en attente…)
**À faire à la main, en ligne** : (connexion du domaine, Search Console, aperçus de partage, liens dans les biographies…)
**Non fait, et pourquoi** : (choix volontaires, limites)
**Mesures** : (avant / après, si disponibles)
```

## À chaque sortie (single, clip, nouveauté)

Le contenu du site vient de `src/data/music.js` et `src/data/clips.js`. Pour le SEO, il reste seulement :
1. revoir les **textes datés** du HTML de départ (une mention « nouveau single » devient fausse après la sortie) ;
2. mettre à jour l'image de partage si le visuel change ;
3. demander une nouvelle indexation de l'accueil dans Search Console ;
4. mettre à jour les liens dans les biographies des profils ;
5. mettre à jour `references/mahjo.md` si une information stable change.

Ne pas recopier les titres, dates ou liens d'écoute dans ce skill : la source reste `music.js` / `clips.js`.

## Pièges propres à ce site

- Une description ou un titre périmés après une sortie.
- `noindex` oublié, ou site soumis à Google via l'adresse `.vercel.app`.
- Données de produit publiées avant que la boutique soit réelle (la fiche de test « T-shirt MAHJO » est provisoire).
- Image de partage en URL relative, ou sur un domaine qui ne répond pas encore.
- `lazy` sur l'élément principal, vidéo plein écran qui se charge avant tout le reste.
- Nom civil publié par erreur : décision prise, **ne pas le publier**.
