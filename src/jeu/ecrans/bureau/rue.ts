// La rue, quand le joueur regarde par la fenêtre : l'immeuble d'AXEM en face, son étage allumé.
import { creer } from '../../../commun/dom';
import { dessinerAxembot } from '../axembot';
import { adresse, visuel } from '../visuel';
import './rue.css';

/** Un petit Axem Bot se promène à l'étage. On ne le voit qu'à travers les carreaux : le reste est découpé par `vitres-axem`. */
function dessinerEtage(): HTMLElement {
  const etage = creer('div', { className: 'etage' }, dessinerAxembot('petit'));
  etage.style.setProperty('--vitres', `url("${adresse('vitres-axem')}")`);
  return etage;
}

export function dessinerRue(): HTMLElement {
  // La souris du bureau prend le passage piéton, puis grimpe le long de la gouttière jusqu'à l'étage d'AXEM.
  const souris = visuel('souris-fuite', 'souris-rue', 'souris-surprise');
  return creer('div', { className: 'rue' }, creer('div', { className: 'zoom' }, visuel('decor-rue', 'decor'), dessinerEtage(), souris));
}
