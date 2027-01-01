import type { Arret, Etape, EtapeAuto, Etat, Moment, Reponse, Scenario, Son } from './types';

const LIMITE_ETAPES = 500;
const AUTOMATIQUES: ReadonlySet<string> = new Set(['plan', 'visage', 'son', 'fait', 'tache', 'note', 'aller']);

export function nouvellePartie(scene: string): Etat {
  return { scene, index: 0, plan: 'login', faits: [], taches: [], notes: [], reponses: {}, visages: { nadia: 'neutre', marc: 'neutre' } };
}

/** Ajoute sans jamais mettre deux fois la même chose. */
export function ajouter<T>(liste: readonly T[], ...valeurs: readonly T[]): readonly T[] {
  return [...new Set([...liste, ...valeurs])];
}

type Appliquer<T extends EtapeAuto['type']> = (etat: Etat, etape: Extract<EtapeAuto, { type: T }>) => Partial<Etat>;

const EFFETS: { [T in EtapeAuto['type']]: Appliquer<T> } = {
  plan: (_, { plan }) => ({ plan }),
  visage: (etat, { qui, visage }) => ({ visages: { ...etat.visages, [qui]: visage } }),
  son: () => ({}),
  fait: (etat, { fait }) => ({ faits: ajouter(etat.faits, fait) }),
  tache: (etat, { tache }) => ({ taches: ajouter(etat.taches, tache) }),
  note: (etat, { note }) => ({ notes: ajouter(etat.notes, note) }),
  aller: (etat, { vers, si }) => (si && !si(etat) ? {} : { scene: vers, index: 0 }),
};

function appliquer(etat: Etat, etape: EtapeAuto): Etat {
  const effet = EFFETS[etape.type] as Appliquer<EtapeAuto['type']>;
  return { ...etat, index: etat.index + 1, ...effet(etat, etape as never) };
}

function lire(etat: Etat, scenario: Scenario): Etape {
  const etape = scenario[etat.scene]?.[etat.index];
  if (!etape) throw new Error(`Étape introuvable : ${etat.scene}, n° ${etat.index}`);
  return etape;
}

const estAutomatique = (etape: Etape): etape is EtapeAuto => AUTOMATIQUES.has(etape.type);

/** Enchaîne les étapes automatiques jusqu'à la prochaine qui attend le joueur. */
export function derouler(depart: Etat, scenario: Scenario): Moment {
  const sons: Son[] = [];
  let etat = depart;
  for (let i = 0; i < LIMITE_ETAPES; i++) {
    const etape = lire(etat, scenario);
    if (!estAutomatique(etape)) return { etat, sons, arret: etape satisfies Arret };
    if (etape.type === 'son') sons.push(etape.son);
    etat = appliquer(etat, etape);
  }
  throw new Error(`Le scénario tourne en rond : ${depart.scene}`);
}

/** Enregistre la réponse du joueur et passe à la suite. */
export function repondre(etat: Etat, { vers, retenir, notes = [] }: Reponse = {}): Etat {
  const position = vers === undefined ? { index: etat.index + 1 } : { scene: vers, index: 0 };
  return {
    ...etat,
    ...position,
    notes: ajouter(etat.notes, ...notes),
    reponses: { ...etat.reponses, ...retenir },
  };
}
