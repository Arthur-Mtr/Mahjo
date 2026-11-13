# Framework et hébergement — MAHJO (React 19 + Vite 8, Vercel)

Règle commune : ce qui sert aux robots de partage et à l'indexation (title, description, canonical, Open Graph, JSON-LD) doit se trouver dans **le HTML servi**.

## React 19 + Vite 8, site d'une page
- Tout le SEO va dans **`index.html`** (à la racine du projet). C'est ce que lisent tous les robots, et c'est suffisant.
- Aucun composant SEO ni bibliothèque (`react-helmet-async` inutile) : une seule page, et React 19 sait déjà gérer les balises si un jour une route en a besoin.
- Fichiers statiques (`robots.txt`, `sitemap.xml`, image de partage, icônes) dans **`public/`** : ils sont servis à la racine du site.
- Le `h1` accessible se met dans le composant de la page d'accueil (le logo n'est aujourd'hui monté qu'après l'ouverture de la porte) ; l'image de repli de la vidéo se règle dans le composant de l'écran d'accueil.
- Vérifier le résultat dans `dist/index.html` après un build.

## Vercel
- **HTTPS** : automatique une fois le domaine connecté.
- **`www` vers l'adresse sans `www`** : dans le projet Vercel, Settings, Domains : ajouter `mahjomusic.com` comme domaine principal, ajouter `www.mahjomusic.com` en redirection vers lui.
- **`vercel.json`** : le projet contient une règle qui renvoie **toutes** les adresses vers `index.html` (réécriture). Deux effets à connaître :
  1. **Elle est nécessaire à la page `/mentions-legales`** : cette page n'existe que dans l'application (route côté navigateur). Sans la règle, ouvrir directement `mahjomusic.com/mentions-legales` (lien partagé, actualisation de la page) afficherait une erreur 404 de Vercel.
  2. **Elle rend toute adresse inconnue « valide »** : `mahjomusic.com/nimportequoi` répond « OK » avec la page d'accueil, ce que Google appelle une **fausse 404** (« soft 404 »).
  Trois choix :
  - **Garder la règle** : tout fonctionne, la fausse 404 reste un défaut mineur pour un site neuf.
  - **La remplacer par une règle visant seulement `/mentions-legales`** (recommandé) : cette page continue de s'ouvrir, les autres adresses inconnues renvoient une vraie 404 (page de Vercel, ou une `404.html` personnalisée aux couleurs du site). Les anciennes adresses que l'application redirigeait vers l'accueil donneraient alors une 404.
  - **La supprimer** : à éviter, elle casse `/mentions-legales` en accès direct.
  Ne pas trancher sans l'accord d'Arthur (décision notée dans `mahjo.md`).
- L'adresse provisoire `.vercel.app` reste accessible après la connexion du domaine : si besoin, une redirection vers `mahjomusic.com` évite deux versions visibles par Google (réglage optionnel, après la connexion).

## Connexion du domaine (acheté chez OVH)
1. Dans Vercel : ajouter le domaine ; Vercel indique les enregistrements DNS à créer.
2. Chez OVH, zone DNS du domaine : créer ou modifier les enregistrements comme indiqué (en général un enregistrement `A` pour l'adresse sans `www` et un `CNAME` pour `www`). Supprimer les anciens enregistrements qui pointent vers la page d'attente OVH.
3. Attendre la propagation (de quelques minutes à quelques heures), puis vérifier : HTTPS, redirection de `www`, balises dans le HTML servi.
4. **Si on déplace les serveurs de noms vers Vercel**, l'enregistrement `TXT` de Search Console devra être refait là-bas.

## Search Console (une fois le domaine connecté)
- Choisir la propriété « domaine » et vérifier par un enregistrement `TXT` DNS (le plus simple chez OVH).
- Envoyer le sitemap, demander l'indexation de l'accueil.

## Contrôles finaux
- Le HTML construit contient les balises voulues, sans doublon.
- Les URLs de `canonical`, `og:url`, `og:image` et du sitemap sont absolues, sans `www`, en `https://mahjomusic.com`.
- Aucun `noindex`.
