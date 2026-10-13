// Point unique de branchement de la newsletter sur un service d'emailing.
//
// Aujourd'hui aucun service n'est connecté : `subscribeToNewsletter` répond
// donc toujours "unavailable", et le formulaire (NewsletterForm) l'affiche
// tel quel — il ne simule jamais une inscription réussie.
//
// Pour connecter un vrai service (Mailchimp, Brevo, MailerLite...), il
// suffit de remplacer le corps de cette fonction par l'appel correspondant
// (idéalement via une API/route côté serveur, pour ne pas exposer de clé
// secrète dans le navigateur) et de retourner l'un de ces statuts :
//   - { status: 'success' }      inscription enregistrée ;
//   - { status: 'error' }        le service a répondu, mais en échec ;
//   - { status: 'unavailable' }  service non disponible / non configuré.
// NewsletterForm n'a alors rien d'autre à changer.
// eslint-disable-next-line no-unused-vars
export async function subscribeToNewsletter(email) {
  return { status: 'unavailable' }
}
