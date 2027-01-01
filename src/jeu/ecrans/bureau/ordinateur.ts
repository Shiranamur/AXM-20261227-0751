// Ce qu'affiche l'ordinateur pendant le chaos : les mails et la barre des tâches.
import { attendre, creer, trouver } from '../../../commun/dom';
import { HEURE, MAILS_DEPART } from '../../contenu/1-bureau';
import { AUTRES_MAILS, type Mail, MAILS_HISTOIRE } from '../../contenu/mails';
import { jouerSon } from '../../effets/sons';
import { ordonner } from '../../moteur/mails';
import { delaiMail } from '../../moteur/pression';

const NOTIFICATIONS_VISIBLES = 3;

export function compterMails(element: HTMLElement, nombre: number): void {
  trouver(element, '.compteur').textContent = String(nombre);
}

/** L'ordinateur du soir : la boîte déborde déjà, et l'heure n'avance pas. */
export function preparerSoiree(element: HTMLElement): void {
  trouver(element, '.mails').replaceChildren();
  trouver(element, '.heure').textContent = HEURE;
  compterMails(element, MAILS_DEPART);
}

/** Affiche une notification. Un clic traite le mail et la fait disparaître. */
function notifier(element: HTMLElement, { de, objet }: Mail, traiter: () => void): void {
  const mails = trouver(element, '.mails');
  const mail = creer('button', { type: 'button' }, creer('b', {}, de), creer('span', {}, objet));
  mail.addEventListener('click', () => {
    mail.remove();
    traiter();
  });
  mails.append(mail);
  if (mails.childElementCount > NOTIFICATIONS_VISIBLES) mails.firstElementChild?.remove();
}

/** Prépare une boîte mail dans un nouvel ordre. Chaque appel reçoit un mail, puis attend le suivant. */
export function ouvrirBoite(element: HTMLElement): (tour: number, niveau: number) => Promise<void> {
  const mails = ordonner(MAILS_HISTOIRE, AUTRES_MAILS, Math.random);
  let nonLus = MAILS_DEPART;
  const changer = (ecart: number) => {
    nonLus += ecart;
    compterMails(element, nonLus);
  };
  const traiter = () => {
    changer(-1);
    jouerSon('traite');
  };
  return async (tour, niveau) => {
    mails.slice(tour % mails.length, (tour % mails.length) + 1).forEach((mail) => notifier(element, mail, traiter));
    changer(1);
    jouerSon('mail');
    await attendre(delaiMail(niveau, Math.random));
  };
}
