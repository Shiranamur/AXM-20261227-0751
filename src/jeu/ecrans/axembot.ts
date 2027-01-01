import { creer } from '../../commun/dom';
import { rendreSaisissable } from './mains';
import { visuel } from './visuel';

const NOM = 'axem';

/** Une main flotte seule, avec son halo. */
export const dessinerMain = (cote: 'gauche' | 'droite') =>
  creer('div', { className: `axembot-main ${cote}` }, creer('i', { className: 'halo' }), visuel(`axembot-main-${cote}`));

/** Le corps et la paupière, seuls : pour la miniature à côté de ses bulles. */
export const dessinerTete = () => creer('div', { className: 'axembot-tete' }, visuel('axembot-corps', 'axembot-corps'), creer('i', { className: 'axembot-paupiere' }));

/**
 * Axem Bot, en pièces séparées : chaque dessin se remplace seul dans assets/personnages.
 * Les halos, le nom sur la plaque et la paupière sont faits en code.
 * Le carnet ne se voit qu'en petit : c'est l'enquête, il prend des notes.
 */
export function dessinerAxembot(taille: 'grand' | 'petit' | 'table'): HTMLElement {
  const plaque = creer('div', { className: 'axembot-plaque' }, ...[...NOM].map((lettre) => creer('span', {}, lettre)));
  plaque.setAttribute('aria-hidden', 'true');
  const mains = [dessinerMain('gauche'), dessinerMain('droite')];
  const axembot = creer(
    'div',
    { className: `axembot ${taille}` },
    creer('i', { className: 'halo' }),
    visuel('axembot-corps', 'axembot-corps'),
    plaque,
    creer('i', { className: 'axembot-paupiere' }),
    ...mains,
    visuel('axembot-carnet', 'axembot-carnet'),
  );
  mains.forEach((main) => rendreSaisissable(main, axembot));
  return axembot;
}
