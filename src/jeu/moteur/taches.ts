import type { Condition, Etat, Fait, Tache } from './types';

export interface LignePostit {
  texte: string;
  faite: boolean;
}

export const TITRE_POSTIT = 'Le dernier post-it avant l’IA (peut-être)';

const TACHES: readonly { tache: Tache; texte: string }[] = [
  { tache: 'client', texte: 'Parler au service client' },
  { tache: 'compta', texte: 'Parler à la compta' },
  { tache: 'technique', texte: 'Voir l’équipe technique' },
];

export const aFait = (fait: Fait): Condition => (etat) => etat.faits.includes(fait);
export const tacheFaite = (tache: Tache): Condition => (etat) => etat.taches.includes(tache);

/** Les accès se demandent seulement après avoir écouté Nadia et Marc. */
export const couloirOuvert: Condition = (etat) => tacheFaite('client')(etat) && tacheFaite('compta')(etat);

export function lignesPostit(etat: Etat): LignePostit[] {
  const lignes = TACHES.map(({ tache, texte }) => ({ texte, faite: tacheFaite(tache)(etat) }));
  if (aFait('porte-vue')(etat)) lignes.push({ texte: 'Demander la clé au concierge', faite: aFait('cle')(etat) });
  if (aFait('fin')(etat)) lignes.push({ texte: 'Jeter ce post-it', faite: false });
  return lignes;
}
