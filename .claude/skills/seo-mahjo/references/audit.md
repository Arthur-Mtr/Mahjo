# Audit SEO — MAHJO

À parcourir avant de modifier quoi que ce soit. Pour chaque ligne : OK / à corriger / à faire à la main. Regarder le HTML **construit** (`dist/index.html`) et, si le domaine est connecté, le HTML réellement servi.

## État connu de MAHJO (13 novembre 2026, à revérifier)

| Élément | État |
|---|---|
| `lang="fr"`, `viewport`, `theme-color` | en place |
| `title` « MAHJO — Site officiel » et description courte | en place |
| Icônes (onglet rond, `apple-touch-icon`) | en place (coquillage) |
| Adresse canonique | **absente** |
| Balises Open Graph / Twitter, image de partage | **absentes** |
| Données structurées (JSON-LD) | **absentes** |
| `robots.txt`, `sitemap.xml` | **absents** |
| `h1` | **monté seulement après l'ouverture de la porte** (logo « MAHJO ») |
| Vidéo d'accueil | pas de `poster` ; ≈ 5,5 Mo (ordinateur), 1,4 Mo (téléphone) |
| Lecteurs YouTube | chargés seulement au défilement ou au clic (à conserver) |
| Boutique | une seule fiche de test, indisponible, description provisoire |
| Domaine `mahjomusic.com` | acheté chez OVH, **pas encore connecté à Vercel** |
| `vercel.json` | renvoie toutes les adresses vers `index.html` |

## 1. Tête du document
- [ ] `<html lang="fr">`
- [ ] `<meta name="viewport" content="width=device-width, initial-scale=1">`
- [ ] `<title>` unique, ≈ 50–60 caractères
- [ ] `<meta name="description">`, ≈ 140–160 caractères (aujourd'hui 64 : à enrichir)
- [ ] `<link rel="canonical" href="https://mahjomusic.com/">` en URL **absolue**, sans `www`
- [ ] `og:title`, `og:description`, `og:url`, `og:image`, `og:image:alt`, `og:type`, `og:site_name`, `og:locale` (`fr_FR`)
- [ ] `twitter:card` = `summary_large_image`
- [ ] Aucun `noindex`, aucune balise en double

## 2. Contenu et sémantique
- [ ] Un seul `h1`, présent dès le chargement (masqué visuellement si besoin)
- [ ] `h2` → `h3` sans saut ; les sections ont un `h2` (certains sont masqués visuellement : c'est voulu, ne pas y mettre de mots-clés)
- [ ] Repères `header`, `nav`, `main`, `footer`
- [ ] Liens externes avec `rel="noopener"` (les liens de réseaux sociaux et d'écoute le font déjà)

## 3. Images et médias
- [ ] `alt` descriptif sur les vraies images ; `alt=""` sur les images décoratives (les vignettes de clips sont décoratives : c'est voulu)
- [ ] Dimensions ou `aspect-ratio` réservés (les cadres du site le font déjà)
- [ ] `loading="lazy"` sous la première vue, jamais sur l'élément principal
- [ ] Vidéo d'accueil : image de repli (`poster`), `muted`, `playsinline`, version légère pour téléphone (déjà en place)

## 4. Fichiers à la racine (`public/`)
- [ ] `robots.txt` : autorise tout, pointe vers le sitemap
- [ ] `sitemap.xml` : **une seule adresse**, `https://mahjomusic.com/`
- [ ] Image de partage 1200×630 (JPG ou PNG)

## 5. Exploration et domaine
- [ ] Domaine connecté à Vercel ? HTTPS actif ?
- [ ] `www` redirige vers `mahjomusic.com` (et non l'inverse) ; http redirige vers https
- [ ] Une adresse inconnue renvoie-t-elle une vraie 404 ? (`vercel.json`)
- [ ] L'adresse provisoire `.vercel.app` n'est ni partagée ni soumise à Google

## 6. Performance (voir performance.md)
- [ ] Élément principal de la première vue identifié (la vidéo d'accueil ou son image de repli)
- [ ] Polices : 5 fichiers auto-hébergés (`woff2`), `font-display` vérifié
- [ ] Pas de script tiers inutile dans la tête ; les lecteurs YouTube restent différés

## 7. Données structurées (voir structured-data.md)
- [ ] `MusicGroup` avec `sameAs` des quatre profils ; valeurs réelles uniquement
- [ ] Aucune liste d'œuvres écrite à la main ; aucun `Product` tant que la boutique n'est pas réelle
- [ ] JSON valide ; URLs absolues

## 8. Hors code (à mentionner)
- [ ] Search Console (propriété vérifiée par `TXT` DNS, sitemap envoyé) ; Bing
- [ ] Aperçus de partage testés **après** la connexion du domaine
- [ ] Liens vers le site dans les biographies des profils ; chaîne YouTube d'artiste ; Spotify for Artists
- [ ] Consentement si un outil de mesure est ajouté (RGPD)
