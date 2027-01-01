// L'imprimante de la salle technique. Trois poses : prête, le papier sort, le papier est sorti.
// Ce qui est écrit sur la feuille est pixelisé dans les images elles-mêmes : un secret ne se montre pas.
import { creer, trouver } from '../../../commun/dom';
import { jouerSon } from '../../effets/sons';
import { type Cadre, cadrer } from '../cadre';
import { visuel } from '../visuel';
import './objets.css';

const POSES = ['imprimante-1', 'imprimante-2', 'imprimante-3'];
/** La zone de clic déborde de la feuille, pour rester facile à toucher sur un téléphone. */
const DEBORD = 3;
/** La feuille une fois en main, au milieu de l'image. */
const EN_MAIN = { x: 35, y: 3, l: 30, h: 75 };

/** `imprime` : le papier sort en trois temps pendant cinq secondes, la durée du son « impression ». */
export function creerImprimante(cadre: Cadre, imprime: boolean): HTMLElement {
  return cadrer(creer('div', { className: `imprimante ${imprime ? 'imprime' : ''}` }, ...POSES.map((nom) => visuel(nom, 'pose-imprimante'))), cadre);
}

/** La feuille attend dans l'imprimante. Un clic, et elle arrive devant le joueur, qui la garde jusqu'à la fin du plan. */
export function tendreFeuille(plan: HTMLElement, cadre: Cadre): Promise<void> {
  const imprimante = trouver(plan, '.imprimante');
  const feuille = visuel('imprimante-feuille', 'pose-imprimante a-prendre');
  imprimante.classList.replace('imprime', 'servie');
  imprimante.append(feuille);

  const bouton = creer('button', { type: 'button', className: 'toucher prendre-feuille' });
  bouton.setAttribute('aria-label', 'Prendre la feuille');
  plan.append(cadrer(bouton, { x: cadre.x - DEBORD, y: cadre.y, l: cadre.l + DEBORD * 2, h: cadre.h + DEBORD }));
  return new Promise((prise) => {
    bouton.onclick = () => {
      jouerSon('papier');
      feuille.remove();
      bouton.remove();
      plan.append(cadrer(visuel('feuille-secrete', 'feuille-en-main'), EN_MAIN));
      prise();
    };
  });
}
