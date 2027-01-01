// L'ordinateur du bureau rangé : une boîte vide, un seul mail, et le rapport qui s'ouvre sur l'écran.
import { bouton, creer, trouver } from '../../../commun/dom';
import { souder } from '../../../commun/typographie';
import { BOITE_MATIN, RAPPORT } from '../../contenu/6-matin';
import { jouerSon } from '../../effets/sons';
import { compterMails } from './ordinateur';

const lire = (element: HTMLElement, ouvert: boolean) => element.classList.toggle('lecture', ouvert);

/** La fiche de contact prend tout l'écran, et la caméra s'en approche. Sans fiche, l'écran redevient celui du matin. */
export function montrerContact(element: HTMLElement, fiche?: HTMLElement): void {
  trouver(element, '.page-contact').replaceChildren(...(fiche ? [fiche] : []));
  element.classList.toggle('contact', fiche !== undefined);
}

export function rangerOrdinateur(element: HTMLElement): void {
  montrerContact(element);
  lire(element, false);
  compterMails(element, 0);
  trouver(element, '.heure').textContent = BOITE_MATIN.heure;
  trouver(element, '.boite').replaceChildren(creer('b', {}, BOITE_MATIN.titre), creer('p', {}, BOITE_MATIN.vide));
}

export function recevoirRapport(element: HTMLElement, ouvrir: () => void): void {
  const mail = bouton('', ouvrir, 'mail-rapport');
  mail.append(creer('span', { className: 'marque' }, BOITE_MATIN.de), creer('strong', {}, RAPPORT.titre));
  trouver(element, '.boite p').replaceWith(mail);
  compterMails(element, 1);
  jouerSon('mail');
}

const bloc = (nom: string, titre: string, ...enfants: Node[]) => creer('section', { className: nom }, creer('h3', {}, titre), ...enfants);

function dessinerFaites(): HTMLElement {
  const lignes = RAPPORT.faites.lignes.map(([tache, detail]) => creer('li', {}, creer('b', {}, tache), creer('span', {}, detail)));
  return bloc('faites', RAPPORT.faites.titre, creer('ul', {}, ...lignes));
}

/** Les étoiles se remplissent selon la note : 4,7 sur 5 laisse la dernière entamée. */
function dessinerAvis(): HTMLElement {
  const { titre, note, sur, commentaire, auteur } = RAPPORT.avis;
  const etoiles = creer('span', { className: 'etoiles' }, '★'.repeat(sur));
  etoiles.style.setProperty('--note', `${(note / sur) * 100}%`);
  etoiles.setAttribute('aria-hidden', 'true');
  const moyenne = creer('p', { className: 'note' }, creer('b', {}, note.toLocaleString('fr-FR')), ` sur ${sur}`, etoiles);
  return bloc('avis', titre, moyenne, creer('p', {}, souder(commentaire)), creer('small', {}, auteur));
}

const dessinerAFaire = () => bloc('a-faire', RAPPORT.aFaire.titre, creer('ul', {}, ...RAPPORT.aFaire.lignes.map((ligne) => creer('li', {}, souder(ligne)))));

export function ouvrirRapport(element: HTMLElement, suite: () => void): void {
  const fermer = bouton(RAPPORT.fermer, () => {
    rangerOrdinateur(element);
    suite();
  });
  trouver(element, '.rapport').replaceChildren(creer('h2', {}, RAPPORT.titre), dessinerFaites(), dessinerAvis(), dessinerAFaire(), fermer);
  compterMails(element, 0);
  lire(element, true);
  fermer.focus({ preventScroll: true });
}
