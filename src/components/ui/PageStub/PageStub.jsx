import { Link } from 'react-router-dom'
import './PageStub.scss'

// Page d'attente honnête : la homepage est la priorité actuelle du projet.
// Chaque page listée dans data/navigation.js doit exister et être atteignable,
// mais son contenu détaillé sera développé dans une phase ultérieure.
function PageStub({ index, label }) {
  return (
    <main id="main-content" className="page-stub">
      <span className="page-stub__index">{index}</span>
      <h1 className="page-stub__title">{label}</h1>
      <p className="page-stub__note">Cette page est en cours de conception et sera développée prochainement.</p>
      <Link className="page-stub__back" to="/">
        ← Retour à l'accueil
      </Link>
    </main>
  )
}

export default PageStub
