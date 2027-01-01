// L'affiche dans le cadre au mur. Le joueur peut la regarder de près, avec son cartel, comme au musée.
import { bouton, creer, trouver } from '../../../commun/dom';
import { OEUVRE } from '../../contenu/1-bureau';
import { cadrer } from '../cadre';
import { regarderDePres } from '../loupe';
import { visuel } from '../visuel';

const CADRE = { x: 79.3, y: 5.5, l: 19.5, h: 25.5 };

export interface Oeuvre {
  fermer(): void;
}

const creerCartel = () => creer('div', { className: 'cartel' }, creer('b', {}, OEUVRE.titre), creer('span', {}, OEUVRE.sousTitre));

/** Accroche l'affiche dans le cadre. Un clic l'ouvre en grand. */
export function accrocherOeuvre(element: HTMLElement): Oeuvre {
  trouver(element, '.affiche').before(creer('div', { className: 'poster' }, visuel('affiche-motivation')));
  let fermer = () => {};
  const regarder = () => {
    fermer = regarderDePres(element.parentElement, OEUVRE.titre, visuel('affiche-motivation'), creerCartel());
  };
  const cadre = bouton('', regarder, 'toucher cadre-au-mur');
  cadre.setAttribute('aria-label', 'Regarder l’affiche');
  trouver(element, '.camera').append(cadrer(cadre, CADRE));
  return { fermer: () => fermer() };
}
