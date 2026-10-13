import { useRef } from 'react'

import PageMenu from '../../components/layout/PageMenu/PageMenu'
import AboutText from '../../components/sections/AboutText/AboutText'
import { useAboutFade } from '../../hooks/useAboutFade'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'
import aboutPhoto from '../../assets/images/about/about.jpg'
import './About.scss'

/**
 * Page "/about" (atteinte depuis le lien ABOUT de la homepage, voir
 * data/home.js). Elle est composée de deux sections, l'une à la suite de
 * l'autre dans la page :
 *
 *   1. l'introduction (`.about`) : la photo principale, en fond de tout
 *      l'écran. En scrollant, elle reste fixe pendant qu'un dégradé de la
 *      couleur du site apparaît en fondu sur son bas (voir
 *      hooks/useAboutFade.js), jusqu'à la fondre dans la section suivante ;
 *   2. la section "À propos" (composant AboutText) : elle ne se découvre
 *      qu'une fois le dégradé terminé, quand la photo est libérée. Même
 *      rouge que le dégradé, donc sans coupure. Son contenu (texte,
 *      emplacements photo) est dans data/about.js.
 *
 * Pour changer la photo principale : remplacer assets/images/about/about.jpg
 * (idéalement au format 16:9, comme l'actuelle).
 *
 * Si l'utilisateur préfère un mouvement réduit, le dégradé n'est pas animé :
 * il reste simplement en place, fixe, en bas de la photo, et la page défile
 * normalement.
 */
function About() {
  const sectionRef = useRef(null)
  const fadeRef = useRef(null)
  const prefersReducedMotion = usePrefersReducedMotion()

  useAboutFade({ sectionRef, fadeRef, enabled: !prefersReducedMotion })

  return (
    <main id="main-content" className="about-page">
      <section ref={sectionRef} className="about">
        {/* Dans la section : le menu reste accroché à la photo qu'il surmonte.
            Il suit donc la photo quand elle est libérée et défile avec la page. */}
        <PageMenu />

        {/* width/height : dimensions réelles du fichier, pour que le navigateur
            connaisse son ratio avant le chargement. */}
        <img
          className="about__photo"
          src={aboutPhoto}
          width="1920"
          height="1080"
          alt="Portrait photographique"
        />

        {/* Dégradé du rouge du site, transparent en haut et plein en bas :
            purement décoratif, d'où aria-hidden. */}
        <div ref={fadeRef} className="about__fade" aria-hidden="true" />

        {/* Titre de la page, lu uniquement par les lecteurs d'écran (classe
            .sr-only, voir styles/base/_global.scss) : il donne un nom à la page
            sans rien afficher par-dessus la photo. */}
        <h1 className="sr-only">About</h1>
      </section>

      <AboutText />
    </main>
  )
}

export default About
