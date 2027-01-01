import { creer, trouver } from '../../../commun/dom';
import { ERREURS_MAIL } from '../../contenu/1-bureau';
import { jouerSon } from '../../effets/sons';

/** La boîte mail plante à chaque ouverture. Un clic n'importe où sur l'erreur la ferme. */
export function brancherBoiteMail(element: HTMLElement): void {
  const erreur = trouver(element, '.erreur');
  let essais = 0;

  trouver(element, '.onglet-mails').addEventListener('click', () => {
    const message = ERREURS_MAIL.messages[Math.min(essais, ERREURS_MAIL.messages.length - 1)] ?? '';
    essais++;
    erreur.replaceChildren(
      creer('b', {}, ERREURS_MAIL.titre),
      creer('p', {}, message),
      creer('button', { type: 'button' }, ERREURS_MAIL.fermer),
    );
    erreur.hidden = false;
    jouerSon('refus');
  });
  erreur.addEventListener('click', () => (erreur.hidden = true));
}
