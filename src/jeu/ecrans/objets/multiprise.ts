import { attendre } from '../../../commun/dom';
import { type Cadre, cadrer } from '../cadre';
import { type Couches, creerObjet } from './objet';

const RETARD_VOYANT = 1000;

export interface Multiprise {
  /** Son voyant s'éteint d'un coup, quand l'écran a fini de se refermer (une seconde, dans bureau.css). */
  couper(): Promise<void>;
}

/** Son voyant suit `--voyant`. L'activité « multiprise » du scénario écoute le clic. `zone` : la partie qui se touche, si le reste est caché. */
export function creerMultiprise(cadre: Cadre, couches: Couches, zone = cadre): Multiprise {
  const { bouton, regler } = creerObjet('multiprise', 'Bouton de la multiprise', cadre, couches);
  cadrer(bouton, zone);
  return {
    async couper() {
      regler('--voyant', 1);
      await attendre(RETARD_VOYANT);
      regler('--voyant');
    },
  };
}
