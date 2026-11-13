import i18next from 'i18next'
import LanguageDetector from 'i18next-browser-languagedetector'
import { initReactI18next } from 'react-i18next'

import en from './locales/en.json'
import fr from './locales/fr.json'

// Langues proposées par le site. Le français est la langue d'origine ; l'anglais sert de
// langue par défaut à tous les visiteurs dont le navigateur n'est pas en français.
export const LANGUAGES = ['fr', 'en']
export const FALLBACK_LANGUAGE = 'en'

// Clé du `localStorage` où est gardé le choix MANUEL du visiteur (le sélecteur FR / EN).
// Elle n'est écrite que par `setLanguage` : la langue simplement détectée à la première
// visite n'est jamais enregistrée, pour que la langue du navigateur continue de
// s'appliquer tant que le visiteur n'a rien choisi.
export const STORAGE_KEY = 'mahjo-language'

/**
 * Crée une instance i18next configurée pour le site. Le site utilise l'instance prête à
 * l'emploi exportée plus bas ; cette fonction existe pour pouvoir en créer une autre
 * (par exemple pour tester la détection de la langue avec un autre navigateur simulé).
 *
 * Choix de la langue, dans l'ordre :
 *   1. le choix manuel gardé dans le `localStorage` ;
 *   2. la langue du navigateur : `fr`, `fr-FR`, `fr-CA`... donnent le français ;
 *   3. sinon l'anglais.
 */
export function createI18n() {
  const instance = i18next.createInstance()

  instance
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
      resources: { fr: { translation: fr }, en: { translation: en } },
      supportedLngs: LANGUAGES,
      nonExplicitSupportedLngs: true, // « fr-FR » est compris comme « fr »
      load: 'languageOnly',
      fallbackLng: FALLBACK_LANGUAGE,
      detection: {
        order: ['localStorage', 'navigator'],
        lookupLocalStorage: STORAGE_KEY,
        caches: [], // on n'enregistre pas la langue détectée (voir STORAGE_KEY)
      },
      interpolation: { escapeValue: false }, // React échappe déjà le texte
      initAsync: false, // les traductions sont dans le code : l'initialisation est immédiate
      returnNull: false,
      react: { useSuspense: false },
    })

  return instance
}

const i18n = createI18n()

// La langue réellement utilisée, réduite à `fr` ou `en` (jamais « fr-FR »).
export const currentLanguage = (instance = i18n) =>
  LANGUAGES.includes(instance.resolvedLanguage) ? instance.resolvedLanguage : FALLBACK_LANGUAGE

/**
 * Change la langue du site, tout de suite et sans recharger la page, et garde ce choix
 * pour les prochaines visites. Un `localStorage` indisponible (navigation privée, par
 * exemple) n'empêche pas le changement : on ne perd que la mémoire du choix.
 */
export function setLanguage(language) {
  if (!LANGUAGES.includes(language)) return
  try {
    window.localStorage.setItem(STORAGE_KEY, language)
  } catch {
    // le choix reste valable pour la visite en cours
  }
  i18n.changeLanguage(language)
}

// L'attribut `lang` de la page suit la langue : lecteurs d'écran, correction orthographique
// et traduction automatique du navigateur s'en servent.
const syncDocumentLanguage = () => {
  document.documentElement.lang = currentLanguage()
}
i18n.on('languageChanged', syncDocumentLanguage)
if (i18n.isInitialized) syncDocumentLanguage()
else i18n.on('initialized', syncDocumentLanguage)

export default i18n
