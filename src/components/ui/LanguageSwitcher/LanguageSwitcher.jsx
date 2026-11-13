import { useTranslation } from 'react-i18next'

import { LANGUAGES, currentLanguage, setLanguage } from '../../../i18n'
import './LanguageSwitcher.scss'

/**
 * Sélecteur de langue « FR / EN ». Deux boutons, dont celui de la langue en cours est
 * mis en avant (et annoncé comme « activé » aux lecteurs d'écran avec `aria-pressed`).
 * Le changement est immédiat, sans rechargement, et le choix est gardé pour les
 * prochaines visites (voir i18n/index.js).
 *
 * Chaque bouton a pour nom accessible la langue écrite dans sa propre langue
 * (« Français », « English ») et porte l'attribut `lang` correspondant, pour que le
 * lecteur d'écran la prononce correctement.
 *
 * @param className  Classe(s) supplémentaires : c'est le parent qui positionne le sélecteur.
 */
function LanguageSwitcher({ className = '' }) {
  const { t, i18n } = useTranslation()
  const active = currentLanguage(i18n)

  return (
    <div className={className ? `language-switcher ${className}` : 'language-switcher'} role="group" aria-label={t('language.label')}>
      {LANGUAGES.map((language, index) => (
        <span key={language} className="language-switcher__item">
          {index > 0 && (
            <span className="language-switcher__separator" aria-hidden="true">
              /
            </span>
          )}
          <button
            type="button"
            className={language === active ? 'language-switcher__button is-active' : 'language-switcher__button'}
            lang={language}
            aria-label={t(`language.${language}`, { lng: language })}
            aria-pressed={language === active}
            onClick={() => setLanguage(language)}
          >
            {language.toUpperCase()}
          </button>
        </span>
      ))}
    </div>
  )
}

export default LanguageSwitcher
