import type { Telephone } from '../ecrans/objets/telephone';
import type { Etat, Reponse } from '../moteur/types';

/** Ce dont une étape a besoin pour s'afficher et rendre la main au moteur. */
export interface Contexte {
  etat: Etat;
  scene: HTMLElement;
  panneau: HTMLElement;
  /** Le téléphone du plan affiché, s'il y en a un. */
  telephone?: Telephone;
  /** À appeler une fois l'étape finie. Les appels suivants sont ignorés. */
  suite: (reponse?: Reponse) => void;
}
