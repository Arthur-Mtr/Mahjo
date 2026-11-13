// Petits outils de la section "Shop" (voir data/shop.js). Ils lisent les produits tels
// que les renvoie l'API Storefront de Shopify (voir services/shopify.js) : les produits
// d'exemple de data/shop.js ont la même forme.

/** Réglage régional des prix pour une langue du site : « 35 € » en français, « €35 » en anglais. */
export const priceLocale = (language) => (language === 'en' ? 'en-GB' : 'fr-FR')

/**
 * Prix d'un produit, prêt à afficher : « 35 € », « 18,50 € » (ou « €35 », « €18.50 » en anglais).
 * Seule l'écriture change : le montant et la devise viennent de Shopify, sans conversion.
 *
 * @param money   { amount: '35.00', currencyCode: 'EUR' } (format Shopify).
 * @param locale  Réglage régional (voir `priceLocale`) ; français par défaut.
 */
export function formatPrice({ amount, currencyCode }, locale = 'fr-FR') {
  const value = Number(amount)
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: currencyCode,
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
  }).format(value)
}

/** Prix à afficher pour un produit (le plus bas de ses variantes). */
export const productPrice = (product, locale) => formatPrice(product.priceRange.minVariantPrice, locale)

/** « 01 », « 02 »... : le numéro d'une catégorie d'après sa place dans la liste. */
export const categoryNumber = (index) => String(index + 1).padStart(2, '0')

// Compare deux noms sans tenir compte des majuscules, des accents, de la ponctuation ni
// du « s » final : « Basique » et « Basiques » sont alors le même nom.
const normalizeName = (name) =>
  name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]/g, '')
    .replace(/s$/, '')

/**
 * Un produit reçu de Shopify (voir services/shopify.js), complété pour le site : la section
 * attend toujours au moins une image par produit. Sans photo dans Shopify, on garde le cadre
 * neutre « Photo ... » (voir data/shop.js).
 */
export function fromShopifyProduct(product) {
  const images = product.images.length
    ? product.images.map(({ url, altText }) => ({ url, altText: altText || product.title }))
    : [{ url: null, altText: '', placeholder: `Photo ${product.title}` }]

  return { ...product, images }
}

/**
 * Les catégories du site (data/shop.js) avec les produits venus de Shopify. Le site garde
 * ce que Shopify ne connaît pas : l'ordre des catégories, leur nom et leur mise en page
 * (`layout`). Pour chaque catégorie, on cherche la collection Shopify de même nom court
 * (`handle`) ou, à défaut, de même titre. Si on la trouve et qu'elle contient des produits,
 * ce sont eux qui s'affichent ; sinon, la catégorie garde ses produits d'exemple.
 *
 * @param local   Les catégories du site (data/shop.js).
 * @param remote  Les collections de Shopify (getCollections dans services/shopify.js).
 */
export function mergeCollections(local, remote) {
  return local.map((collection) => {
    const match =
      remote.find((item) => item.handle === collection.handle) ??
      remote.find((item) => normalizeName(item.title) === normalizeName(collection.title))

    return match?.products.length ? { ...collection, products: match.products.map(fromShopifyProduct) } : collection
  })
}
