// Mini-jeu : Scoped Access Granter 3000.

export interface Autorisation {
  id: string;
  texte: string;
  permise: boolean;
  /** Une réplique à la place de « Non, non, c'est trop… » */
  refus?: string;
}

export type Demande = 'validee' | 'incomplete';

export function basculer(cochees: readonly string[], id: string): readonly string[] {
  return cochees.includes(id) ? cochees.filter((autre) => autre !== id) : [...cochees, id];
}

export function demander(cochees: readonly string[], autorisations: readonly Autorisation[]): Demande {
  const completes = autorisations.every(({ id, permise }) => permise === cochees.includes(id));
  return completes ? 'validee' : 'incomplete';
}
