import { attendre } from '../../../commun/dom';
import { jouerSon } from '../../effets/sons';
import type { Cadre } from '../cadre';
import { type Couches, creerObjet } from './objet';

const DUREE_SONNERIE = 1000;
const SILENCE = 2000;

export interface Telephone {
  /**
   * Un appel : une seconde de sonnerie, de vibration et de lumière toutes les trois secondes.
   * Il dure jusqu'au clic du joueur, ou s'arrête après `fois` sonneries. Rend vrai si le joueur a décroché.
   */
  appeler(fois?: number): Promise<boolean>;
  /** Arrête l'appel en cours tout de suite. */
  taire(): void;
}

export function creerTelephone(cadre: Cadre, couches: Couches): Telephone {
  const { bouton, marquer } = creerObjet('telephone', 'Décrocher le téléphone', cadre, couches);
  let terminer = (_decroche: boolean) => {};
  let couperSon = () => {};
  bouton.disabled = true;

  const sonner = async (fois: number, enCours: () => boolean) => {
    for (let i = 0; i < fois && enCours(); i++) {
      marquer('sonne', true);
      couperSon = jouerSon('sonnerie');
      await attendre(DUREE_SONNERIE);
      if (!enCours()) return;
      marquer('sonne', false);
      await attendre(SILENCE);
    }
    if (enCours()) terminer(false);
  };

  const raccrocher = () => {
    bouton.disabled = true;
    marquer('appel', false);
    marquer('sonne', false);
    couperSon();
  };

  bouton.addEventListener('click', () => {
    terminer(true);
    jouerSon('interrupteur');
  });

  return {
    taire: () => terminer(false),
    appeler(fois = Infinity) {
      terminer(false);
      bouton.disabled = false;
      marquer('appel', true);
      return new Promise((repondre) => {
        let enCours = true;
        terminer = (decroche) => {
          if (!enCours) return;
          enCours = false;
          raccrocher();
          repondre(decroche);
        };
        void sonner(fois, () => enCours);
      });
    },
  };
}
