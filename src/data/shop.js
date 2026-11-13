// Section "Shop" (voir components/sections/ShopSection) : la collection, rangée en
// catégories. Pour l'instant, ce sont des données écrites à la main (prix par défaut,
// pas de vraies photos) ; plus tard, elles viendront de Shopify.
//
// La forme de ces données est calquée sur celle de l'API Storefront de Shopify
// (https://shopify.dev/docs/api/storefront), pour que la connexion se fasse en
// remplaçant ce fichier par un appel à l'API (voir lib/shop.js), sans toucher aux
// composants :
//
//   collection  ← `collection(handle)` : { id, handle, title, products }
//                 + `layout` (propre au site, voir ci-dessous), qui n'existe pas chez Shopify :
//                 on le gardera ici, indexé par `handle`.
//   product     ← un produit de la collection :
//                   - `id`, `handle`, `title`, `description` : comme chez Shopify ;
//                   - `example: true`       : propre au site. Marque un produit d'EXEMPLE : sa
//                                             description est traduite par le site (clés
//                                             `shop.examples.<handle>`). Un vrai produit de Shopify
//                                             n'a pas ce champ : son texte s'affiche tel que Shopify
//                                             le fournit, sans traduction fabriquée ;
//                   - `availableForSale`    : `false` grise le produit (« Épuisé ») ;
//                   - `priceRange.minVariantPrice` : { amount: '35.00', currencyCode: 'EUR' } ;
//                   - `options`             : [{ name: 'Taille', values: ['S', 'M'] }].
//                                             Vide pour un produit sans choix (le mug) ;
//                   - `images`              : [{ url, altText }] ; `url: null` tant qu'il
//                                             n'y a pas de photo : un cadre neutre avec le
//                                             texte `placeholder` (propre au site) occupe
//                                             exactement la place de la photo.
//
// `layout` d'une collection :
//   - 'pair'    : deux produits côte à côte ;
//   - 'feature' : un seul produit, mis en avant en grand.
//
// L'ordre des collections et des produits est celui de la page ; le numéro de chaque
// catégorie (01, 02...) est calculé d'après cet ordre.

// Interrupteur du Shop. `false` : la section Shop et le lien SHOP du menu sont
// cachés (rien n'est supprimé, et le site n'interroge pas Shopify). Passer à
// `true` le jour du lancement pour tout réafficher : la section, le lien du menu,
// et le dégradé de fond prévu pour la page avec le Shop (voir pages/Home).
export const shopEnabled = false

const SIZES = { name: 'Taille', values: ['S', 'M', 'L', 'XL'] }

// Un prix au format Shopify.
const price = (amount) => ({ minVariantPrice: { amount: amount.toFixed(2), currencyCode: 'EUR' } })

export const shopCollections = [
  {
    id: 'gid://shopify/Collection/basiques',
    handle: 'basiques',
    title: 'Basiques',
    layout: 'pair',
    products: [
      {
        id: 'gid://shopify/Product/t-shirt-basique',
        example: true, // produit d'exemple : sa description est traduite (voir i18n/locales, `shop.examples`)
        handle: 't-shirt-basique',
        title: 'T-shirt',
        description: 'Un essentiel de la collection MAHJO. Description détaillée (matière, coupe) à venir.',
        availableForSale: true,
        priceRange: price(35),
        options: [SIZES],
        images: [{ url: null, altText: '', placeholder: 'Photo T-shirt' }],
      },
      {
        id: 'gid://shopify/Product/tote-bag',
        example: true, // produit d'exemple : sa description est traduite (voir i18n/locales, `shop.examples`)
        handle: 'tote-bag',
        title: 'Tote bag',
        description: 'Un essentiel de la collection MAHJO. Description détaillée (matière, dimensions) à venir.',
        availableForSale: true,
        priceRange: price(20),
        options: [],
        images: [{ url: null, altText: '', placeholder: 'Photo tote bag' }],
      },
    ],
  },
  {
    id: 'gid://shopify/Collection/edition-limitee',
    handle: 'edition-limitee',
    title: 'Édition limitée',
    layout: 'pair',
    products: [
      {
        id: 'gid://shopify/Product/t-shirt-edition-limitee',
        example: true, // produit d'exemple : sa description est traduite (voir i18n/locales, `shop.examples`)
        handle: 't-shirt-edition-limitee',
        title: 'T-shirt',
        description: 'Une pièce de l’édition limitée MAHJO. Description détaillée (matière, tirage) à venir.',
        availableForSale: true,
        priceRange: price(45),
        options: [SIZES],
        images: [{ url: null, altText: '', placeholder: 'Photo T-shirt' }],
      },
      {
        id: 'gid://shopify/Product/mug',
        example: true, // produit d'exemple : sa description est traduite (voir i18n/locales, `shop.examples`)
        handle: 'mug',
        title: 'Mug',
        description: 'Une pièce de l’édition limitée MAHJO. Description détaillée (matière, contenance) à venir.',
        availableForSale: true,
        priceRange: price(18),
        options: [],
        images: [{ url: null, altText: '', placeholder: 'Photo mug' }],
      },
    ],
  },
  {
    id: 'gid://shopify/Collection/premium',
    handle: 'premium',
    title: 'Premium',
    layout: 'feature',
    products: [
      {
        id: 'gid://shopify/Product/hoodie',
        example: true, // produit d'exemple : sa description est traduite (voir i18n/locales, `shop.examples`)
        handle: 'hoodie',
        title: 'Hoodie',
        description: 'La pièce signature de la collection MAHJO. Description détaillée (matière, coupe) à venir.',
        availableForSale: true,
        priceRange: price(85),
        options: [SIZES],
        images: [{ url: null, altText: '', placeholder: 'Photo hoodie' }],
      },
    ],
  },
]
