import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { useTranslation } from 'react-i18next'

import ProductCard from '../../ui/ProductCard/ProductCard'
import ProductPanel from '../../ui/ProductPanel/ProductPanel'
import SectionHeading from '../../ui/SectionHeading/SectionHeading'
import { ScrollTrigger } from '../../../lib/scrollTrigger'
import { categoryNumber } from '../../../lib/shop'
import { useShopCollections } from '../../../hooks/useShopCollections'
import './ShopSection.scss'

/**
 * Section "Shop", qui suit la section "Musique" sur la page unique du site (le lien SHOP du menu y mène,
 * d'où son `id="shop"`). La collection est rangée en catégories, dans l'ordre de
 * data/shop.js : deux produits côte à côte (« Basiques », « Édition limitée »), puis un
 * produit mis en avant en grand (« Premium »).
 *
 * Un clic sur un produit ouvre un panneau de détails par-dessus la page (voir
 * ui/ProductPanel) : on ne quitte jamais la section. Pour l'instant, il n'y a ni
 * panier ni paiement : seulement le visuel et les interactions. Les produits viennent
 * de Shopify (voir hooks/useShopCollections.js) ; tant qu'ils ne sont pas arrivés, ou si Shopify ne
 * répond pas, ce sont les produits d'exemple de data/shop.js, de même forme.
 *
 * Au scroll (GSAP + ScrollTrigger, sur le scroll fluide de hooks/useLenis.js) : le titre
 * de chaque catégorie apparaît et son filet se dessine, puis les photos se dévoilent
 * l'une après l'autre par un masque qui monte, et les noms et prix suivent. Tout se rejoue
 * en sens inverse quand on remonte, et rien ne bouge si l'utilisateur préfère un
 * mouvement réduit.
 */
function ShopSection() {
  const { t } = useTranslation()
  const rootRef = useRef(null)
  // Les catégories : les produits d'exemple, puis ceux de Shopify dès qu'ils arrivent.
  const { collections, ready } = useShopCollections()
  // Le produit dont le panneau est ouvert (avec sa catégorie), ou null.
  const [opened, setOpened] = useState(null)
  // L'élément qui avait le focus à l'ouverture, pour le lui rendre à la fermeture.
  const openerRef = useRef(null)

  const handleOpen = useCallback((product, categoryLabel) => {
    openerRef.current = document.activeElement
    setOpened({ product, categoryLabel })
  }, [])

  const handleClose = useCallback(() => {
    setOpened(null)
    openerRef.current?.focus?.()
  }, [])

  // Les polices et les images changent la hauteur de la page après le premier
  // affichage : les positions de départ et d'arrivée des animations sont alors
  // recalculées.
  useEffect(() => {
    const refresh = () => ScrollTrigger.refresh()
    document.fonts?.ready.then(refresh)
    window.addEventListener('load', refresh)
    return () => window.removeEventListener('load', refresh)
  }, [])

  useLayoutEffect(() => {
    const root = rootRef.current
    const mm = gsap.matchMedia(root)

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const reveal = { toggleActions: 'play none none reverse' }

      // En-tête de chaque catégorie : le texte monte en fondu, le filet se dessine.
      gsap.utils.toArray('.shop__category', root).forEach((category) => {
        const trigger = { trigger: category, start: 'top 85%', ...reveal }
        gsap.from(category.querySelector('.shop__category-title'), {
          autoAlpha: 0,
          y: 20,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: trigger,
        })
        gsap.from(category.querySelector('.shop__category-rule'), {
          scaleX: 0,
          transformOrigin: 'left center',
          duration: 1.4,
          ease: 'power3.inOut',
          scrollTrigger: trigger,
        })
      })

      // Produits : la photo se dévoile du bas vers le haut, puis le nom et le prix
      // apparaissent. Dans une paire, le second produit arrive un peu après le premier.
      gsap.utils.toArray('.product-card', root).forEach((card) => {
        const trigger = { trigger: card, start: 'top 88%', ...reveal }
        const featured = card.classList.contains('product-card--featured')
        const delay = card.matches('.shop__item:nth-child(2) .product-card') ? 0.15 : 0

        gsap.fromTo(
          card.querySelector('.product-card__frame'),
          { clipPath: 'inset(100% 0% 0% 0%)' },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: featured ? 1.8 : 1.4,
            delay,
            ease: 'power3.inOut',
            scrollTrigger: trigger,
          },
        )
        gsap.from(card.querySelector('.product-card__info'), {
          autoAlpha: 0,
          y: 16,
          duration: 0.9,
          delay: delay + 0.5,
          ease: 'power3.out',
          scrollTrigger: trigger,
        })
      })
    })

    // Les produits ont changé (ceux de Shopify remplacent ceux d'exemple) : la hauteur de la
    // section aussi, donc les positions de départ des animations sont recalculées.
    const refresh = window.requestAnimationFrame(() => ScrollTrigger.refresh())

    return () => {
      window.cancelAnimationFrame(refresh)
      mm.revert()
    }
  }, [collections])

  return (
    <section ref={rootRef} id="shop" className="shop" aria-labelledby="shop-title">
      <SectionHeading id="shop-title">{t('shop.heading')}</SectionHeading>

      {/* Toutes les catégories reposent sur un fond bordeaux discret, un peu plus chaud que le noir de la page. */}
      <div className={ready ? 'shop__panel' : 'shop__panel is-loading'}>
        {collections.map((collection, index) => {
          // Le nom de la catégorie s'écrit dans la langue en cours ; la recherche de la collection
          // Shopify correspondante (voir lib/shop.js) se fait, elle, sur le nom d'origine.
          const categoryTitle = t(`shop.categories.${collection.handle}`, { defaultValue: collection.title })
          const label = `${categoryNumber(index)} — ${categoryTitle}`
          const featured = collection.layout === 'feature'

          return (
            <div key={collection.id} className="shop__category">
              <div className="shop__category-head">
                <h3 className="shop__category-title">
                  <span className="shop__category-number">{categoryNumber(index)}</span>
                  <span aria-hidden="true">—</span>
                  <span className="sr-only">,</span>
                  <span>{categoryTitle}</span>
                </h3>
                <span className="shop__category-rule" aria-hidden="true" />
              </div>

              <ul className={featured ? 'shop__grid shop__grid--feature' : 'shop__grid'}>
                {collection.products.map((product) => (
                  <li key={product.id} className="shop__item">
                    <ProductCard product={product} featured={featured} onOpen={(item) => handleOpen(item, label)} />
                  </li>
                ))}
              </ul>
            </div>
          )
        })}
      </div>

      {opened && <ProductPanel product={opened.product} categoryLabel={opened.categoryLabel} onClose={handleClose} />}
    </section>
  )
}

export default ShopSection
