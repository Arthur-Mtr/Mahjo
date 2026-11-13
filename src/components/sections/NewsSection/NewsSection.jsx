import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'

import SectionHeading from '../../ui/SectionHeading/SectionHeading'
import NewsHero from '../NewsHero/NewsHero'
import NewsArticle from '../NewsArticle/NewsArticle'
import { ScrollTrigger } from '../../../lib/scrollTrigger'
import { newsItems } from '../../../data/news'
import './NewsSection.scss'

/**
 * Section "News", la première de la page unique du site, juste sous la homepage (le
 * lien NEWS du menu y mène, d'où son `id="news"`). Elle présente l'actualité de
 * l'artiste, en pleine largeur : pour l'instant une seule (la première de
 * data/news.js), pas de grille d'articles. De haut en bas :
 *
 *   1. le titre de la section, comme "À propos" et "Musique" ;
 *   2. le hero : grande photo et titre de l'actualité (NewsHero) ;
 *   3. la présentation du morceau : à gauche la citation (NewsManifesto) et le
 *      texte, à droite la photo secondaire et l'écoute (NewsArticle).
 *
 * Les animations liées au scroll sont dans chacun de ces blocs (GSAP +
 * ScrollTrigger, sur le scroll fluide de hooks/useLenis.js).
 */
function NewsSection() {
  const { t } = useTranslation()
  const base = newsItems[0]

  // La structure de l'actualité vient de data/news.js, ses textes des traductions (clés
  // `news.*`) : on les assemble ici, pour que NewsHero, NewsManifesto et NewsArticle reçoivent un
  // objet complet, comme avant. Les paragraphes (listes de morceaux : texte, gras, italique) sont
  // lus tels quels depuis les traductions.
  const item = {
    ...base,
    eyebrow: t('news.eyebrow'),
    intro: t('news.intro'),
    heroImage: { ...base.heroImage, alt: t('news.heroAlt') },
    manifesto: { quote: t('news.quote'), caption: t('news.manifestoCaption') },
    article: {
      ...base.article,
      paragraphs: t('news.paragraphs', { returnObjects: true }),
      image: { ...base.article.image, alt: t('news.imageAlt') },
      listen: {
        ...base.article.listen,
        label: t('news.listen'),
        unavailable: t('news.listenUnavailable'),
      },
    },
  }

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
      <SectionHeading id="news-title" align="center">
        {t('news.heading')}
      </SectionHeading>

      <NewsHero item={item} />
      <NewsArticle article={item.article} manifesto={item.manifesto} />
    </section>
  )
}

export default NewsSection
