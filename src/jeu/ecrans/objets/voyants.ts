// Les voyants des serveurs : ils s'allument par-dessus ceux du dessin, chacun à son rythme.
import { creer } from '../../../commun/dom';

export interface Voyant {
  /** Le milieu du voyant, en % de l'image. */
  x: number;
  y: number;
  couleur: 'vert' | 'orange';
}

/** Des durées sans rapport entre elles : l'œil ne voit jamais le même motif revenir. */
const RYTHMES = [1.3, 2.9, 0.9, 4.1, 1.7, 3.3, 2.3];

export function creerVoyants(voyants: readonly Voyant[]): HTMLElement {
  const points = voyants.map(({ x, y, couleur }, i) => {
    const point = creer('i', { className: couleur });
    const rythme = RYTHMES[i % RYTHMES.length] ?? 1;
    Object.assign(point.style, { left: `${x}%`, top: `${y}%`, animationDuration: `${rythme}s`, animationDelay: `${-i * 0.7}s` });
    return point;
  });
  const element = creer('div', { className: 'voyants' }, ...points);
  element.setAttribute('aria-hidden', 'true');
  return element;
}
