# MAHJO — informations du projet

Repris de la fiche SEO remplie par Arthur (13 novembre 2026), mis à jour après l'application du SEO au site. À tenir à jour : c'est la source des faits du projet.
Légende : ✅ connu · ❓ à compléter · ✏️ proposition à valider. **Aucun mot de passe, jeton ou clé dans ce fichier.**

## 1. Identité

| Élément | Valeur |
|---|---|
| Nom de scène | MAHJO ✅ |
| Nom civil / nom d'actrice | Cité dans le texte « À propos » du site ; **décision : ne pas le publier** dans les données structurées ✅ |
| Activité | Artiste : musique, clips, boutique ✅ |
| Genre musical | Pop ✅ |
| Ville / région | Paris ✅ — à publier (description, données structurées) ou à seulement connaître ? ❓ |
| Langue du site | Français (`fr`) ✅ |
| Description (≈ 140–160 car.) | ✅ **Appliquée** : « Site officiel de MAHJO : retrouvez sa musique, ses clips et son actualité, avec les liens vers Spotify, Apple Music et YouTube. » (127 car., sans date, sans « concerts » ni « boutique »). La même sert pour Google, Open Graph et Twitter |
| Titre de la page | ✅ « MAHJO — Site officiel » : **inchangé, décision d'Arthur** |

Ne rien écrire que MAHJO n'ait validé : pas de biographie, de récompense ou de chiffre inventés.

## 2. Domaine et hébergement

- Domaine final : `https://mahjomusic.com` ✅ — **sans `www`** ✅
- Hébergeur : **Vercel** ✅. Domaine acheté chez **OVH**.
- État au 13 novembre 2026 : le domaine **n'est pas encore connecté** à Vercel (il pointe vers une page d'attente OVH, le HTTPS ne répond pas, et il redirige vers la version avec `www`, à l'inverse du choix fait). Le site est en ligne sur une adresse provisoire Vercel (`.vercel.app`). **Revérifier avant chaque affirmation sur l'état en ligne.**
- Connexion à faire (Vercel, Settings, Domains) : `mahjomusic.com` comme domaine principal, `www` en redirection vers lui, enregistrements DNS chez OVH comme Vercel l'indique ; HTTPS automatique ensuite.
- Adresses inconnues : `vercel.json` envoie toutes les adresses vers `index.html`. **Attention : cette règle est aussi ce qui permet à la page `/mentions-legales` de s'ouvrir en accès direct** (voir `frameworks.md`).

## 3. Entité et données structurées

- Type : `MusicGroup` (valable aussi pour une artiste solo) ✅ — alternative : `Person`
- `name` : MAHJO ✅ · `alternateName` : « Mahjo » renseigné ✅ — ✏️ à remplacer par un vrai second nom, par exemple « Mahjo Music » (le nom du domaine et du compte Instagram), car « Mahjo » n'apporte rien de plus
- `url` : `https://mahjomusic.com/` ✅
- `image` : `https://mahjomusic.com/og-image.jpg` ✅
- `genre` : Pop ✅
- `sameAs` (profils officiels) ✅ :
  - Instagram : https://www.instagram.com/mahjo__music/
  - Spotify : https://open.spotify.com/intl-fr/artist/74mmy5p9smVtJW08WVs9UQ
  - Apple Music : https://music.apple.com/fr/artist/mahjo/1728676731
  - YouTube : https://www.youtube.com/@MAHJO__music
- **Œuvres (titres, clips)** : ne pas les recopier. Source : `src/data/music.js` et `src/data/clips.js`. Les décrire dans les données structurées (`MusicRecording`, `VideoObject`) **seulement** si on les génère automatiquement à partir de ces fichiers ; sinon ne pas les lister.
- **Boutique** : pas de `Product` tant que la boutique n'est pas réelle.

## 4. Partage sur les réseaux (aperçu du lien)

- ✅ **Image de partage 1200×630** : `public/og-image.jpg`, tirée de la photo du hero de la section News (visuel du single « Woman Ka Lead » : à renouveler après ce cycle).
- `og:title` / `og:description` : reprendre le titre et la description du §1
- `og:type` : `website` (ou `music.musician`) ✏️
- `og:locale` : `fr_FR` ✅ · `og:site_name` : MAHJO ✅
- ✅ Texte alternatif de l'image de partage : repris de la photo du hero de News
- Test des aperçus : **après** la connexion du domaine seulement

## 5. Consignes pour Claude

- Site d'**une page principale** (React 19 + Vite 8) : tout le SEO va dans `index.html`. Il existe aussi une page `/mentions-legales` (route côté navigateur, titre géré par la page elle-même) : **volontairement absente du sitemap**, son adresse canonique est celle de l'accueil. Pas de composant SEO par page.
- **Ne pas modifier les textes visibles** ni le design sans accord.
- **Ne rien inventer** : aucune donnée structurée sans contenu réel et visible.
- **Aucune dépendance en plus** sans besoin démontré.
- Les polices et les vidéos du site sont hébergées avec lui : ne pas les remplacer par des services externes.
- Lecteurs YouTube : ils ne se chargent que quand on en a besoin (au défilement ou au clic) : conserver ce comportement.
- Respecter les liens et adresses de ce fichier : ne pas les « corriger ».

## 6. État du SEO du site (appliqué le 13 novembre 2026)

**Fait et vérifié sur le site construit** : description, adresse canonique, Open Graph et Twitter (avec image et texte alternatif), JSON-LD `MusicGroup` (genre Pop, 4 profils), `robots.txt`, `sitemap.xml` (accueil seul), titre principal « MAHJO » masqué présent dès le chargement (le logo n'est plus un `h1`), `alt` descriptifs sur les pochettes des morceaux et repli sur le nom du produit pour les images de boutique.

**Reste à traiter** :
- [ ] **La vidéo d'accueil n'a pas de `poster`** (≈ 5,5 Mo sur ordinateur, 1,4 Mo sur téléphone ; fond noir avant lecture) : image légère de repli.
- [ ] **Performance non mesurée** (Lighthouse / PageSpeed), `font-display` des polices non vérifié.
- [ ] **Boutique désactivée** (`shopEnabled = false`) : aucune donnée de produit à publier ; la fiche de test Shopify (« T-shirt MAHJO », indisponible) ne doit pas être indexée.
- [ ] **`vercel.json`** : voir §8 et `frameworks.md`.

## 7. Hors site (à faire par Arthur ou MAHJO, une fois le site en ligne sur le domaine)

- [ ] **Google Search Console** : ajouter et vérifier le site, envoyer le sitemap, demander l'indexation de l'accueil
- [ ] **Bing Webmaster Tools** (import possible depuis Search Console)
- [ ] **Nom ambigu** (« Mahjo » / mahjong) : même nom partout
- [ ] **Lien du site** dans la bio Instagram, Spotify (Spotify for Artists), Apple Music, la description de la chaîne YouTube, TuneCore / bfan
- [ ] **Chaîne YouTube officielle d'artiste** et **Spotify for Artists** (alimentent la fiche artiste de Google)
- [ ] Fiches de référence : MusicBrainz, Discogs, Genius ; Wikipedia seulement si les critères sont remplis
- [ ] Articles de presse ou blogs qui renvoient vers le site

## 8. Décisions en attente

- [ ] ❓ **Mesure d'audience** (par exemple Google Analytics) : oui / non. Si oui, bandeau de consentement obligatoire (RGPD)
- [ ] ❓ **Page de confidentialité** : le lien du formulaire de newsletter est vide (sujet légal, à anticiper)
- [ ] ❓ **Pages séparées plus tard** (une par titre ou par actualité) : très utile pour le référencement d'une artiste, mais change l'architecture du site
- [ ] ❓ **`vercel.json`** : garder la règle telle quelle, ou la remplacer par une règle visant seulement `/mentions-legales` (les adresses inconnues renvoient alors une vraie 404). **Ne pas simplement la supprimer : la page des mentions légales ne s'ouvrirait plus en accès direct.**

## 9. Ce qui manque encore

| Manque | Qui |
|---|---|
| Connexion du domaine `mahjomusic.com` à Vercel, puis vérification en ligne | Arthur |
| Search Console, liens dans les biographies des profils | Arthur / MAHJO |
| Publication de la ville (la description retenue ne la cite pas) | MAHJO |
| Choix mesure d'audience, page de confidentialité, pages séparées | Arthur / MAHJO |
| Décision sur `vercel.json` | Arthur |
| `poster` de la vidéo d'accueil, mesure de performance | Claude (sur demande) |
