import { useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

import { useLenis } from './hooks/useLenis'
import { LenisContext } from './context/LenisContext'
import SiteMenu from './components/layout/SiteMenu/SiteMenu'
import Home from './pages/Home/Home'
import Music from './pages/Music/Music'
import About from './pages/About/About'
import Videos from './pages/Videos/Videos'
import Live from './pages/Live/Live'
import Press from './pages/Press/Press'
import Contact from './pages/Contact/Contact'

function App() {
  const lenisRef = useLenis()
  const { pathname } = useLocation()

  // Repositionne instantanément en haut de page à chaque changement de route
  // et recalcule les ScrollTrigger (seule la homepage en possède pour l'instant).
  useEffect(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true })
    } else {
      window.scrollTo(0, 0)
    }
    ScrollTrigger.refresh()
  }, [pathname, lenisRef])

  return (
    <LenisContext.Provider value={lenisRef}>
      <a className="skip-link" href="#main-content">
        Aller au contenu
      </a>
      <SiteMenu />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/music" element={<Music />} />
        <Route path="/about" element={<About />} />
        <Route path="/videos" element={<Videos />} />
        <Route path="/live" element={<Live />} />
        <Route path="/press" element={<Press />} />
        <Route path="/contact" element={<Contact />} />
      </Routes>
    </LenisContext.Provider>
  )
}

export default App
