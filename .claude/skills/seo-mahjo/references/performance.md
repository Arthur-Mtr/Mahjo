# Performance — MAHJO

Mesures de Google sur le terrain : **LCP** (≤ 2,5 s), **CLS** (≤ 0,1), **INP** (≤ 200 ms). On les améliore avec des actions précises, on mesure avant et après (Lighthouse, PageSpeed Insights), et on **n'annonce pas de score**.

## Ce qui est déjà en place sur le site (à ne pas défaire)
- Vidéo d'accueil légère : ≈ 5,5 Mo (ordinateur, 1080p, sans son), ≈ 1,4 Mo (téléphone, vertical). Un téléphone ne télécharge que sa version. Elle ne se télécharge pas du tout si le site s'ouvre déjà porte ouverte.
- Polices auto-hébergées (5 fichiers `woff2`), sans requête vers un domaine tiers.
- Lecteurs YouTube chargés seulement quand on en a besoin (au défilement ou au clic), en version « sans cookies ».
- Boutique : un seul appel Shopify au chargement, en lecture seule, avec produits d'exemple en secours.
- Cadres d'images à dimensions réservées (pas de saut de mise en page).

## Ce qu'on peut encore améliorer

### LCP — premier écran
1. L'élément principal du premier écran est la **vidéo d'accueil** : sans `poster`, le fond est noir tant qu'elle ne joue pas. Prévoir un **`poster` léger** (une image tirée de la vidéo, quelques dizaines de Ko), aussi utile comme repli et pour l'aperçu.
2. Ne pas précharger plus que nécessaire : au plus le `poster` et la police principale.
3. Ne jamais mettre `loading="lazy"` sur l'élément principal.

### CLS
- Garder les dimensions réservées. Aucun contenu inséré au-dessus de contenu déjà affiché. La boutique reste masquée (à sa place) tant que Shopify n'a pas répondu : conserver ce comportement.

### INP
- La page a des animations de défilement (GSAP) : ne pas ajouter d'écouteurs de défilement lourds ; préférer `IntersectionObserver`.

### Polices
- Vérifier `font-display` (idéalement `swap`) sur les 5 fichiers ; ne charger que les graisses utilisées ; précharger seulement la police du premier écran si elle est critique.

### Images
- Le code ne convertit pas les images à lui seul : il faut un outil (`sharp`, `cwebp`, plugin de build). Vérifier ce qui est installé ; sinon, le dire dans le rapport.
- JPG ou PNG pour l'image de partage (compatibilité des réseaux) ; formats modernes pour le contenu.
- Images de produits venues de Shopify : demander des tailles adaptées plutôt que l'original.

### JavaScript et CSS
- Un seul bundle suffit pour un site d'une page. Ne pas copier des options de build d'un tutoriel : lire la documentation de la version installée (Vite 8).
- Supprimer les dépendances inutilisées.

## Côté hébergeur (Vercel)
- La compression, le cache des fichiers à nom haché et HTTP/2 sont gérés par Vercel. Vérifier seulement : HTTPS actif, redirection `www` → `mahjomusic.com`, une seule version de l'adresse.

## Mesure et rapport
- Relever avant/après : Performance, LCP, CLS, poids total transféré.
- Dire honnêtement que la vidéo plein écran, les animations et les polices plafonnent le score : ce sont des choix de design, pas des défauts à corriger.
