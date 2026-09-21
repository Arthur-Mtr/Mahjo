import { createContext, useContext } from 'react'

// Expose le ref de l'instance Lenis partagée par l'application, pour que des
// composants comme SiteMenu puissent suspendre le scroll (overlay ouvert)
// sans recréer d'instance ni dupliquer la boucle d'animation.
export const LenisContext = createContext(null)

export function useLenisInstance() {
  return useContext(LenisContext)
}
