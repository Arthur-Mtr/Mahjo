import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'

import { navigation } from '../../../data/navigation'
import { useLenisInstance } from '../../../context/LenisContext'
import './SiteMenu.scss'

// Navigation classique toujours accessible, indépendante du scroll de la
// homepage : un bouton fixe qui ouvre un panneau listant les 6 pages,
// permettant d'atteindre directement n'importe quelle section.
function SiteMenu() {
  const [isOpen, setIsOpen] = useState(false)
  const toggleRef = useRef(null)
  const firstLinkRef = useRef(null)
  const lenisRef = useLenisInstance()
  const { pathname } = useLocation()

  const close = () => setIsOpen(false)

  useEffect(() => {
    close()
  }, [pathname])

  useEffect(() => {
    document.documentElement.classList.toggle('is-menu-open', isOpen)

    if (isOpen) {
      lenisRef?.current?.stop()
      // rAF : laisse le navigateur retirer `inert` et appliquer la
      // transition d'ouverture avant de déplacer le focus, sinon l'appel
      // peut être ignoré silencieusement sur un élément encore inerte.
      const raf = requestAnimationFrame(() => firstLinkRef.current?.focus())
      return () => {
        cancelAnimationFrame(raf)
        document.documentElement.classList.remove('is-menu-open')
      }
    }

    lenisRef?.current?.start()
    return () => document.documentElement.classList.remove('is-menu-open')
  }, [isOpen, lenisRef])

  useEffect(() => {
    if (!isOpen) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        close()
        toggleRef.current?.focus()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen])

  return (
    <header className="site-menu">
      <button
        ref={toggleRef}
        type="button"
        className="site-menu__toggle"
        aria-expanded={isOpen}
        aria-controls="site-menu-panel"
        onClick={() => setIsOpen((prev) => !prev)}
      >
        {isOpen ? 'Fermer' : 'Menu'}
      </button>

      <div
        id="site-menu-panel"
        className={`site-menu__panel${isOpen ? ' is-open' : ''}`}
        role="dialog"
        aria-modal={isOpen || undefined}
        aria-label="Navigation principale"
        inert={isOpen ? undefined : true}
      >
        <nav>
          <ul>
            {navigation.map((item, i) => (
              <li key={item.path}>
                <Link
                  ref={i === 0 ? firstLinkRef : null}
                  to={item.path}
                  aria-current={pathname === item.path ? 'page' : undefined}
                >
                  <span className="site-menu__item-index">{item.index}</span>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  )
}

export default SiteMenu
