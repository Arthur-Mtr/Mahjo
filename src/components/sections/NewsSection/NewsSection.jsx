import { useEffect } from 'react'

import SectionHeading from '../../ui/SectionHeading/SectionHeading'
import NewsHero from '../NewsHero/NewsHero'
import NewsArticle from '../NewsArticle/NewsArticle'
import NewsTimeline from '../NewsTimeline/NewsTimeline'
import { ScrollTrigger } from '../../../lib/scrollTrigger'
import { newsItems } from '../../../data/news'
import './NewsSection.scss'

/**
 * Section "News", qui suit la section "Musique" sur la page unique du site (le
 * lien NEWS du menu y mène, d'où son `id="news"`). Elle présente l'actualité de
 * l'artiste, en pleine largeur : pour l'instant une seule (la première de
 * data/news.js), pas de grille d'articles. De haut en bas :
 *
 *   1. le titre de la section, comme "À propos" et "Musique" ;
 *   2. le hero : grande photo et titre de l'actualité (NewsHero) ;
 *   3. la présentation du morceau : à gauche la citation (NewsManifesto) et le
 *      texte, à droite la photo secondaire et l'écoute (NewsArticle) ;
 *   4. la frise "À venir" (NewsTimeline).
 *
 * Les animations liées au scroll sont dans chacun de ces blocs (GSAP +
 * ScrollTrigger, sur le scroll fluide de hooks/useLenis.js).
 */
function NewsSection() {
  const item = newsItems[0]

  // Les polices et les images changent la hauteur de la page après le premier
  // affichage : les positions de départ et d'arrivée des animations sont alors
  // recalculées.
  useEffect(() => {
    const refresh = () => ScrollTrigger.refresh()
    document.fonts?.ready.then(refresh)
    window.addEventListener('load', refresh)
    return () => window.removeEventListener('load', refresh)
  }, [])

  return (
    <section id="news" className="news-section" aria-labelledby="news-title">
      <SectionHeading id="news-title" index="03" align="center">
        News
      </SectionHeading>

      <NewsHero item={item} />
      <NewsArticle article={item.article} manifesto={item.manifesto} />
      <NewsTimeline timeline={item.timeline} />
    </section>
  )
}

export default NewsSection
