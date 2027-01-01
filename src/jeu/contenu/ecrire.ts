// De petits raccourcis pour que le scénario se lise comme un texte de théâtre.
import type { Activite, Arret, Champ, Condition, Etat, EtapeAuto, Expressif, Fait, Option, Personnage, Plan, Son, Tache, Zone } from '../moteur/types';

type Texte = string | ((etat: Etat) => string);

const parole = (qui: Personnage) => (texte: Texte): Arret => ({ type: 'dire', qui, texte });

export const joueur = parole('joueur');
export const pensee = parole('pensee');
export const axembot = parole('axembot');
export const lesYeuxFermes = (texte: string): Arret => ({ type: 'dire', qui: 'axembot', texte, oeil: 'ferme' });
export const clinDoeil = (texte: string): Arret => ({ type: 'dire', qui: 'axembot', texte: `${texte} *clin d’œil*`, oeil: 'clin' });
export const nadia = parole('nadia');
export const marc = parole('marc');
export const serge = parole('serge');
export const technique = parole('technique');
/** L'équipe technique au téléphone, puis en personne. */
export const technicien = parole('technicien');
export const machine = parole('machine');
export const postit = parole('postit');

export const choix = (...options: Option[]): Arret => ({ type: 'choix', options });
export const demander = (champ: Champ, question: Omit<Extract<Arret, { type: 'demander' }>, 'type' | 'champ'>): Arret => ({ type: 'demander', champ, ...question });
export const activite = (nom: Activite): Arret => ({ type: 'activite', activite: nom });
export const explorer = (...zones: Zone[]): Arret => ({ type: 'explorer', zones });
export const pause = (duree: number, rallumer?: string): Arret => ({ type: 'pause', duree, rallumer });
export const carton = (texte: string): Arret => ({ type: 'carton', texte });

export const plan = (nom: Plan): EtapeAuto => ({ type: 'plan', plan: nom });
/** L'humeur change avec la réplique qui suit, et reste jusqu'au prochain changement, même d'une scène à l'autre. */
export const sourit = (qui: Expressif): EtapeAuto => ({ type: 'visage', qui, visage: 'sourire' });
export const sInquiete = (qui: Expressif): EtapeAuto => ({ type: 'visage', qui, visage: 'neutre' });
export const son = (nom: Son): EtapeAuto => ({ type: 'son', son: nom });
export const retenir = (fait: Fait): EtapeAuto => ({ type: 'fait', fait });
export const cocher = (tache: Tache): EtapeAuto => ({ type: 'tache', tache });
export const noter = (note: string): EtapeAuto => ({ type: 'note', note });
export const aller = (vers: string): EtapeAuto => ({ type: 'aller', vers });
export const allerSi = (si: Condition, vers: string): EtapeAuto => ({ type: 'aller', vers, si });
