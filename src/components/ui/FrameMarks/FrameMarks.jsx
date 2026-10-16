import './FrameMarks.scss'

/**
 * Marques de coin d'un cadre, comme un viseur de caméra : quatre petits coins fins,
 * posés autour du cadre parent. À placer dans un élément en `position: relative`.
 * La distance au cadre se règle avec `--mark-gap` sur ce parent (vers l'extérieur ;
 * une valeur négative les place à l'intérieur). Décoratif : masqué aux lecteurs
 * d'écran.
 *
 * @param className  Classe(s) supplémentaires (pour cibler les marques, par exemple
 *                   dans une animation).
 */
function FrameMarks({ className = '' }) {
  return (
    <div className={className ? `frame-marks ${className}` : 'frame-marks'} aria-hidden="true">
      <span />
      <span />
      <span />
      <span />
    </div>
  )
}

export default FrameMarks
