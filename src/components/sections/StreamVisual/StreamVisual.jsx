import StreamButton from '../StreamButton/StreamButton'
import streamPhoto from '../../../assets/images/home/stream.jpg'
import './StreamVisual.scss'

/**
 * Zone centrale de la homepage : un cadre plus petit que la zone qui le
 * contient (voir HomeContent), avec une photo en fond et le bouton STREAM
 * superposé en son centre.
 *
 * Structure :
 *   .stream-visual        le cadre (taille limitée, ratio 16/9)
 *     ├─ <img>            la photo, qui remplit tout le cadre (et lui seul)
 *     └─ <StreamButton>   le bouton, centré par-dessus la photo
 *
 * Pour changer la photo : remplacer assets/images/home/stream.jpg (ou
 * modifier l'import ci-dessus).
 */
function StreamVisual() {
  return (
    <div className="stream-visual">
      {/* Décorative : le bouton porte le sens, la photo n'a pas à être décrite. */}
      <img className="stream-visual__img" src={streamPhoto} alt="" />
      <div className="stream-visual__button">
        <StreamButton />
      </div>
    </div>
  )
}

export default StreamVisual
