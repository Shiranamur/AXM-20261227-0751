// La souris d'ordinateur a une queue. Quand on la prend, la tête et les pattes sortent, et elle court se cacher derrière la multiprise.
import { attendre, creer } from '../../../commun/dom';
import { jouerSon } from '../../effets/sons';
import { type Cadre, cadrer } from '../cadre';
import { visuel } from '../visuel';
import type { Couches } from './objet';

const DUREE_SURPRISE = 650;
const DUREE_COURSE = 1200;
const DUREE_SAUT = 450;

/** Une pose par dessin : ces noms sont ceux des images attendues dans assets/objets. */
const POSES = ['souris-cachee', 'souris-surprise', 'souris-fuite'] as const;
type Pose = (typeof POSES)[number];

/** La fuite réutilise le dessin de la surprise tant qu'elle n'a pas le sien. */
const couche = (pose: Pose) => creer('div', { className: pose }, visuel(pose, '', 'souris-surprise'));

export interface Souris {
  /** La remet à sa place, comme si de rien n'était. */
  revenir(): void;
  /** Elle court jusqu'au bouton rouge de la multiprise et saute derrière. Si elle y est déjà, elle ressort et y resaute. */
  guider(): Promise<void>;
}

export function creerSouris(cadre: Cadre, { dessins, boutons }: Couches): Souris {
  const souris = cadrer(creer('div', { className: 'souris' }, ...POSES.map(couche)), cadre);
  const zone = creer('button', { type: 'button', className: 'toucher prendre-souris' });
  zone.setAttribute('aria-label', 'Prendre la souris');
  dessins.append(souris);
  boutons.append(cadrer(zone, cadre));
  let fuites = 0;

  const montrer = (pose: 'souris-cachee' | 'souris-surprise' | 'course' | 'saut' | 'partie') => {
    souris.dataset.pose = pose;
    zone.hidden = pose !== 'souris-cachee';
  };
  const revenir = () => {
    fuites++;
    montrer('souris-cachee');
  };
  /** Enchaîne des poses, sauf si un autre mouvement commence entre-temps. */
  const enchainer = async (...poses: readonly (readonly [Parameters<typeof montrer>[0], number])[]) => {
    const fuite = ++fuites;
    jouerSon('couinement');
    for (const [pose, duree] of poses) {
      montrer(pose);
      await attendre(duree);
      if (fuite !== fuites) return;
    }
    montrer('partie');
  };
  const guider = () => {
    const surprise = souris.dataset.pose === 'souris-cachee' ? DUREE_SURPRISE : 0;
    return enchainer(...(surprise ? [['souris-surprise', surprise] as const] : []), ['course', DUREE_COURSE], ['saut', DUREE_SAUT]);
  };

  zone.addEventListener('click', () => void guider());
  revenir();
  return { revenir, guider };
}
