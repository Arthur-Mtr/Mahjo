import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import NewsImage from '../NewsImage/NewsImage'
import { currentLanguage } from '../../../i18n'
import { priceLocale, productPrice } from '../../../lib/shop'
import './ProductPanel.scss'

/**
 * Fenêtre de détails d'un produit, au centre de l'écran, par-dessus la page (on ne quitte
 * pas la section Shop) : photo, catégorie, nom, prix, description, choix de la taille.
 * Elle s'appuie sur l'élément <dialog> natif : le fond de la page est inerte, la touche
 * Échap la ferme, et un clic à côté aussi.
 *
 * Pour l'instant, il n'y a ni panier ni paiement : le bouton « Ajouter au panier » est
 * affiché mais inactif (voir `aria-disabled`). Il suffira de lui donner une action
 * (créer le panier Shopify) quand la boutique sera connectée.
 *
 * Le composant n'existe que pendant que le panneau est ouvert : le choix de la taille
 * repart donc de zéro à chaque ouverture.
 *
 * @param product        Le produit (voir data/shop.js).
 * @param categoryLabel  La catégorie, affichée au-dessus du nom : « 02 — Édition limitée ».
 * @param onClose        Appelée quand le panneau se ferme (croix, Échap, clic à côté).
 */
function ProductPanel({ product, categoryLabel, onClose }) {
  const { t, i18n } = useTranslation()
  const dialogRef = useRef(null)
  // Toujours la dernière `onClose` reçue, sans relancer l'effet d'ouverture.
  const onCloseRef = useRef(onClose)
  useEffect(() => {
    onCloseRef.current = onClose
  })

  const [size, setSize] = useState(null)
  // La description d'un produit d'EXEMPLE est traduite ; celle d'un vrai produit de Shopify s'affiche
  // telle que Shopify la fournit (on ne fabrique pas de traduction de ses contenus).
  const description = product.example
    ? t(`shop.examples.${product.handle}`, { defaultValue: product.description })
    : product.description
  const [image] = product.images
  // Le choix de la taille : l'option « Taille » (ou « Size », selon la langue de la boutique Shopify).
  const sizes = product.options.find((option) => ['taille', 'size'].includes(option.name.toLowerCase()))

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return undefined
    if (!dialog.open) dialog.showModal()
    // Échap ferme le panneau nativement : on prévient la section. L'événement `close`
    // arrive après coup : si le panneau a été rouvert entre-temps (le nettoyage est aussi
    // lancé, puis l'effet relancé, en mode développement), ce n'est pas une vraie fermeture.
    const handleClose = () => {
      if (!dialog.open) onCloseRef.current()
    }
    dialog.addEventListener('close', handleClose)
    return () => {
      dialog.removeEventListener('close', handleClose)
      dialog.close()
    }
  }, [])

  // Un clic sur le fond (le <dialog> lui-même, hors du panneau) ferme.
  const handleClick = (event) => {
    if (event.target === dialogRef.current) onClose()
  }

  return (
    <dialog
      ref={dialogRef}
      className="product-panel"
      aria-labelledby="product-panel-title"
      data-lenis-prevent
      onClick={handleClick}
    >
      <div className="product-panel__sheet">
        <button type="button" className="product-panel__close" aria-label={t('shop.close')} onClick={onClose}>
          <svg viewBox="0 0 12 12" aria-hidden="true" focusable="false">
            <path d="M1 1 L11 11 M11 1 L1 11" fill="none" stroke="currentColor" strokeWidth="1.2" />
          </svg>
        </button>

        {/* La zone qui défile s'il n'y a pas assez de hauteur : la photo à gauche, les
            détails à droite (sur téléphone, l'une sous l'autre). */}
        <div className="product-panel__scroll">
          <NewsImage
            src={image.url}
            alt={image.altText}
            placeholder={image.placeholder}
            ratio="1 / 1"
            className="product-panel__image"
          />

          <div className="product-panel__body">
            <p className="product-panel__category">{categoryLabel}</p>
            <h3 id="product-panel-title" className="product-panel__title">
              {product.title}
            </h3>
            <p className="product-panel__price">{productPrice(product, priceLocale(currentLanguage(i18n)))}</p>
            {description && <p className="product-panel__description">{description}</p>}

            {sizes && (
              <fieldset className="product-panel__sizes">
                <legend className="product-panel__label">{t('shop.size')}</legend>
                <div className="product-panel__size-list" role="radiogroup" aria-label={t('shop.size')}>
                  {sizes.values.map((value) => (
                    <button
                      key={value}
                      type="button"
                      role="radio"
                      aria-checked={size === value}
                      className={size === value ? 'product-panel__size is-selected' : 'product-panel__size'}
                      onClick={() => setSize(value)}
                    >
                      {value}
                    </button>
                  ))}
                </div>
              </fieldset>
            )}

            <button type="button" className="product-panel__cta" aria-disabled="true">
              {t('shop.addToCart')}
            </button>
            <p className="product-panel__note">{t('shop.comingSoon')}</p>
          </div>
        </div>
      </div>
    </dialog>
  )
}

export default ProductPanel
