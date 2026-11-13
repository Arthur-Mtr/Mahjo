# Données structurées — MAHJO

Le JSON-LD dit aux moteurs **quelle entité** décrit le site. Tout ce qu'on y met doit exister et être visible sur le site. Un seul bloc `<script type="application/ld+json">` dans `index.html` (le HTML servi, pas ajouté par JavaScript).

## Types utiles pour MAHJO

| Besoin | Type | Quand |
|---|---|---|
| L'artiste | `MusicGroup` | Toujours. Valable aussi pour une artiste solo selon Schema.org. Alternative : `Person` |
| Un titre | `MusicRecording` | Seulement si la liste est **générée** depuis `music.js` ; sinon ne pas lister |
| Un clip | `VideoObject` | Seulement si généré depuis `clips.js` (description et date de mise en ligne nécessaires) |
| Un produit | `Product` | **Pas avant** que la boutique soit réelle (vrais produits, prix, stock) |

À éviter : `FAQPage` (plus affiché en résultat enrichi pour la plupart des sites), `LocalBusiness` et les autres types commerciaux (pas pertinents), `Event` (pas de concerts sur le site).

## Modèle `MusicGroup` pour MAHJO

Les valeurs ❓ restent des placeholders tant que MAHJO ne les a pas données : **ne pas les inventer**, et retirer la ligne si la valeur n'existe pas.

```json
{
  "@context": "https://schema.org",
  "@type": "MusicGroup",
  "name": "MAHJO",
  "alternateName": "[Mahjo Music — à valider]",
  "url": "https://mahjomusic.com/",
  "description": "[description du §1 de mahjo.md, identique à la meta description]",
  "image": "https://mahjomusic.com/og-image.jpg",
  "genre": "Pop",
  "sameAs": [
    "https://www.instagram.com/mahjo__music/",
    "https://open.spotify.com/intl-fr/artist/74mmy5p9smVtJW08WVs9UQ",
    "https://music.apple.com/fr/artist/mahjo/1728676731",
    "https://www.youtube.com/@MAHJO__music"
  ]
}
```

Décisions déjà prises (voir `mahjo.md`) :
- **Le nom civil n'est pas publié** : ne pas l'ajouter (ni `alternateName`, ni `birthName`, ni autre).
- La ville n'est ajoutée (`homeLocation` ou dans la description) que si MAHJO accepte de la publier.

## Si on génère les œuvres à partir des fichiers du site

Idée : un petit script de construction lit `src/data/music.js` et `src/data/clips.js` et produit les blocs `MusicRecording` et `VideoObject`. Ajouter un titre dans ces fichiers mettrait alors le SEO à jour tout seul. Tant que ce script n'existe pas, **ne rien lister** : une liste incomplète est pire qu'une absence de liste.

Modèle `VideoObject` (clip) : `name`, `description`, `thumbnailUrl`, `uploadDate`, `embedUrl` (adresse du lecteur YouTube) — toutes valeurs réelles.

## Règles
- Valeurs réelles uniquement ; URLs **absolues** ; `sameAs` limité aux profils officiels de MAHJO.
- Valider avant de conclure : JSON syntaxiquement valide, puis (en ligne) le Rich Results Test et le validateur Schema.org.
- Si des données externes entrent dans le JSON (boutique, plus tard), échapper `<` dans la chaîne : `JSON.stringify(data).replace(/</g, '\\u003c')`.
