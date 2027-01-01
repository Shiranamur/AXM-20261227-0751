// L'écran au mur de la salle de réunion. Il suit la perspective du mur, et s'ouvre en grand quand on le touche.
import { bouton, creer } from '../../../commun/dom';
import { TABLEAU_DE_BORD } from '../../contenu/5-reunion';
import { cadrer } from '../cadre';
import { regarderDePres } from '../loupe';
import './tableau.css';

/** Ce qui se touche : l'écran et son cadre. */
const ZONE = { x: 77.8, y: 35, l: 11.2, h: 28 };

/** Ses tailles suivent sa propre largeur : le même dessin sert au mur et en grand. */
function dessinerTableau(): HTMLElement {
  const { titre, periode, prets, attente, question } = TABLEAU_DE_BORD;
  const chiffres = prets.map(([nombre, nom]) => creer('li', {}, creer('b', {}, nombre), nom));
  const contenu = creer('div', {}, creer('header', {}, creer('b', {}, titre), creer('span', {}, periode)), creer('ul', {}, ...chiffres), creer('p', {}, creer('span', {}, attente), creer('b', {}, question)));
  return creer('div', { className: 'tableau-de-bord' }, contenu);
}

/** Allume l'écran et rend la fonction qui referme la vue en grand. */
export function accrocherTableau(vue: HTMLElement): () => void {
  let fermer = () => {};
  const ecran = dessinerTableau();
  ecran.classList.add('au-mur');
  const zone = bouton('', () => {
    fermer = regarderDePres(vue.parentElement, TABLEAU_DE_BORD.titre, dessinerTableau());
  }, 'toucher voir-tableau');
  zone.setAttribute('aria-label', 'Regarder le tableau de bord');
  vue.append(ecran, cadrer(zone, ZONE));
  return () => fermer();
}
