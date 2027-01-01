// Mini-jeu de Nadia : remettre cinq post-it dans l'ordre.

export interface PostitNadia {
  texte: string;
  erreur: string;
  reussite?: { qui: 'nadia' | 'axembot'; texte: string };
  note?: string;
}

export interface PartiePostits {
  /** Les numéros des post-it bien placés. Le n° 0 va dans le premier emplacement. */
  places: readonly number[];
  erreurs: number;
}

export interface Coup {
  partie: PartiePostits;
  juste: boolean;
}

const ERREURS_AVANT_AIDE = 3;

export const nouveauxPostits = (): PartiePostits => ({ places: [], erreurs: 0 });

export function placer(partie: PartiePostits, postit: number, emplacement: number): Coup {
  if (postit !== emplacement) return { juste: false, partie: { ...partie, erreurs: partie.erreurs + 1 } };
  return { juste: true, partie: { places: [...partie.places, postit], erreurs: 0 } };
}

/** Le post-it qui tremble pour aider, après trois erreurs. */
export function postitAide(partie: PartiePostits, total: number): number | undefined {
  if (partie.erreurs < ERREURS_AVANT_AIDE) return undefined;
  return Array.from({ length: total }, (_, i) => i).find((i) => !partie.places.includes(i));
}

export const postitsFinis = (partie: PartiePostits, total: number): boolean => partie.places.length === total;
