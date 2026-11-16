import LegalNotice from '../LegalNotice/LegalNotice'
import { privacySections, privacyTitle, privacyUpdatedAt } from '../../data/privacy'

/**
 * Route "/confidentialite" : politique de confidentialité, liée depuis le formulaire de newsletter
 * et le pied de page. Elle réutilise la mise en page des mentions légales (même composant, même
 * avis « français seulement » en anglais) ; son contenu est dans data/privacy.js, dont le texte est
 * un brouillon à faire valider avant publication.
 */
function PrivacyPolicy() {
  return <LegalNotice title={privacyTitle} updatedAt={privacyUpdatedAt} sections={privacySections} />
}

export default PrivacyPolicy
