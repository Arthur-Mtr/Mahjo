// Petits outils de la section "Shop" (voir data/shop.js). Ils lisent les produits tels
// que les renvoie l'API Storefront de Shopify : le jour où les données viennent de
// Shopify, ils n'ont pas à changer.

/**
 * Prix d'un produit, prêt à afficher : « 35 € », « 18,50 € ».
 *
 * @param money  { amount: '35.00', currencyCode: 'EUR' } (format Shopify).
 */
export function formatPrice({ amount, currencyCode }) {
  const value = Number(amount)
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: currencyCode,
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
  }).format(value)
}

/** Prix à afficher pour un produit (le plus bas de ses variantes). */
export const productPrice = (product) => formatPrice(product.priceRange.minVariantPrice)

/** « 01 », « 02 »... : le numéro d'une catégorie d'après sa place dans la liste. */
export const categoryNumber = (index) => String(index + 1).padStart(2, '0')
