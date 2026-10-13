import PageMenu from '../../components/layout/PageMenu/PageMenu'
import AboutText from '../../components/sections/AboutText/AboutText'
import './About.scss'

/**
 * Page "/about" (atteinte depuis le lien ABOUT de la homepage, voir
 * data/home.js) : le menu "HOME" fixé en haut à gauche, puis la section
 * "À propos" (composant AboutText) sur le fond de couleur du site. Son
 * contenu (photos, texte) est dans data/about.js.
 */
function About() {
  return (
    <main id="main-content" className="about-page">
      <PageMenu />

      {/* Titre de la page, lu uniquement par les lecteurs d'écran (classe
          .sr-only, voir styles/base/_global.scss) : il donne un nom à la page
          sans rien afficher. */}
      <h1 className="sr-only">About</h1>

      <AboutText />
    </main>
  )
}

export default About
