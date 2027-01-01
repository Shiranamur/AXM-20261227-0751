import { attendre } from '../../../commun/dom';
import { jouerSon } from '../../effets/sons';
import type { Cadre } from '../cadre';
import { type Couches, creerObjet } from './objet';

export interface Lampe {
  /** Une baisse de lumière, brève et irrégulière. */
  vaciller(): Promise<void>;
  allumer(allumee: boolean): void;
}

/** Sa lumière suit `--lampe`, que le décor choisit. Le joueur peut l'éteindre et la rallumer. */
export function creerLampe(cadre: Cadre, couches: Couches): Lampe {
  const { bouton, marquer, regler } = creerObjet('lampe', 'Allumer ou éteindre la lampe', cadre, couches);
  let allumee = true;

  const allumer = (valeur: boolean) => {
    allumee = valeur;
    marquer('eteinte', !valeur);
  };
  bouton.addEventListener('click', () => {
    allumer(!allumee);
    jouerSon('interrupteur');
  });

  return {
    allumer,
    async vaciller() {
      regler('--lampe', 0.25 + Math.random() * 0.3);
      await attendre(120 + Math.random() * 160);
      regler('--lampe');
    },
  };
}
