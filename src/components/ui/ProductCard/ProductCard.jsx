import { useTranslation } from 'react-i18next'

import NewsImage from '../NewsImage/NewsImage'
import { currentLanguage } from '../../../i18n'
import { priceLocale, productPrice } from '../../../lib/shop'
import './ProductCard.scss'

/**
 * Carte d'un produit de la section "Shop" : sa photo (ou son cadre neutre, tant qu'il n'y
 * en a pas), puis son nom et son prix. Au survol, la photo s'agrandit à peine et un
 * « Voir » apparaît ; un clic (ou la touche Entrée) ouvre le panneau de détails
 * (ProductPanel). Toute la carte est cliquable, par un seul bouton posé par-dessus.
 *
 * @param product    Le produit (voir data/shop.js).
 * @param featured   `true` : version imposante (grande photo horizontale sur ordinateur).
 * @param onOpen     Appelée au clic, avec le produit.
 * @param className  Classe(s) supplémentaires, pour que le parent positionne ou anime la carte.
 */
function ProductCard({ product, featured = false, onOpen, className = '' }) {
  const { t, i18n } = useTranslation()
  const [image] = product.images
  const price = productPrice(product, priceLocale(currentLanguage(i18n)))
  const classes = ['product-card', featured ? 'product-card--featured' : '', className].filter(Boolean).join(' ')

  return (
    <article className={classes}>
      <div className="product-card__frame">
        <NewsImage
          src={image.url}
          alt={image.altText}
          placeholder={image.placeholder}
          ratio={featured ? '2.4 / 1' : '1 / 1'}
          mobileRatio={featured ? '4 / 3' : '1 / 1'}
          className="product-card__image"
        />
        <span className="product-card__more" aria-hidden="true">
          {t('shop.view')}
        </span>
      </div>

      <div className="product-card__info">
        <h4 className="product-card__title">{product.title}</h4>
        <p className="product-card__price">{product.availableForSale ? price : t('shop.soldOut')}</p>
      </div>

      {/* Le bouton qui recouvre la carte : un seul élément à atteindre au clavier. */}
      <button
        type="button"
        className="product-card__hit"
        aria-haspopup="dialog"
        aria-label={t('shop.viewDetails', { title: product.title, price })}
        onClick={() => onOpen(product)}
      />
    </article>
  )
}

export default ProductCard
