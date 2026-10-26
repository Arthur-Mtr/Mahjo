import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'

import ProductCard from '../../ui/ProductCard/ProductCard'
import ProductPanel from '../../ui/ProductPanel/ProductPanel'
import SectionHeading from '../../ui/SectionHeading/SectionHeading'
import { ScrollTrigger } from '../../../lib/scrollTrigger'
import { categoryNumber } from '../../../lib/shop'
import { shopCollections } from '../../../data/shop'
import './ShopSection.scss'

/**
 * Section "Shop", qui suit la section "Vidéos" sur la page unique du site (le lien SHOP du menu y mène,
 * d'où son `id="shop"`). La collection est rangée en catégories, dans l'ordre de
 * data/shop.js : deux produits côte à côte (« Basiques », « Édition limitée »), puis un
 * produit mis en avant en grand (« Premium »).
 *
 * Un clic sur un produit ouvre un panneau de détails par-dessus la page (voir
 * ui/ProductPanel) : on ne quitte jamais la section. Pour l'instant, il n'y a ni
 * panier ni paiement : seulement le visuel et les interactions. Les produits viennent
 * de data/shop.js, dont la forme est celle de l'API Shopify.
 *
 * Au scroll (GSAP + ScrollTrigger, sur le scroll fluide de hooks/useLenis.js) : le titre
 * de chaque catégorie apparaît et son filet se dessine, puis les photos se dévoilent
 * l'une après l'autre par un masque qui monte, et les noms et prix suivent. Tout se rejoue
 * en sens inverse quand on remonte, et rien ne bouge si l'utilisateur préfère un
 * mouvement réduit.
 */
function ShopSection() {
  const rootRef = useRef(null)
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

    return () => mm.revert()
  }, [])

  return (
    <section ref={rootRef} id="shop" className="shop" aria-labelledby="shop-title">
      <SectionHeading id="shop-title">Shop</SectionHeading>

      {/* Toutes les catégories reposent sur un fond bordeaux discret, un peu plus chaud que le noir de la page. */}
      <div className="shop__panel">
        {shopCollections.map((collection, index) => {
          const label = `${categoryNumber(index)} — ${collection.title}`
          const featured = collection.layout === 'feature'

          return (
            <div key={collection.id} className="shop__category">
              <div className="shop__category-head">
                <h3 className="shop__category-title">
                  <span className="shop__category-number">{categoryNumber(index)}</span>
                  <span aria-hidden="true">—</span>
                  <span className="sr-only">,</span>
                  <span>{collection.title}</span>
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
