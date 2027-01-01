// Ce que chaque plan montre. Positions et tailles en % de l'image.
import type { Balade } from '../moteur/balade';
import { aFait } from '../moteur/taches';
import type { Condition, Plan } from '../moteur/types';
import type { Cadre } from './cadre';
import type { Telephone } from './objets/telephone';
import type { Voyant } from './objets/voyants';
import type { Promenade } from './promenade';

/** Un plan affiché : le bureau du dirigeant, ou un décor simple. */
export interface Vue {
  element: HTMLElement;
  /** Le téléphone du plan, s'il y en a un que le joueur peut décrocher. */
  telephone?: Telephone;
  /** Les allées et venues d'Axem Bot, s'il en a dans ce plan. */
  promenade?: Promenade;
  /** À appeler quand on quitte le plan : plus rien ne sonne ni ne bouge. */
  arreter(): void;
}
export interface Element extends Cadre {
  /** Un dessin, ou un personnage de `visages.ts` : il prend alors son humeur du moment. */
  nom: string;
  /** Il se tient derrière le meuble de `devant`. */
  loin?: boolean;
  /** Posé sur le bureau : il se floute avec le décor quand on regarde quelqu'un de près. */
  pose?: boolean;
  /** Plus proche que le reste du bureau : il se floute moins. */
  avant?: boolean;
  /** En degrés. */
  tourne?: number;
}
export interface DefinitionPlan {
  decor: string;
  /** Le texte de l'ordinateur posé sur le bureau. */
  ecran?: readonly string[];
  flou?: boolean;
  /** La partie du décor vue de près : le point qui reste en place (en %) et l'agrandissement. */
  gros?: { x: number; y: number; zoom: number };
  /** Le contour (en %) d'un meuble du décor qui passe devant les éléments. */
  devant?: string;
  axembot?: 'grand' | 'petit' | 'table';
  /** Les lieux qu'Axem Bot visite quand il ne parle pas. */
  balade?: Balade;
  elements?: readonly Element[];
  /** Un téléphone qui peut sonner. `sonneries` : combien il en fait seul, à l'arrivée sur le plan, si `quand` est vrai. */
  telephone?: Cadre & { sonneries?: number; quand?: Condition };
  /** `imprime` : elle sort son papier à l'arrivée sur le plan. */
  imprimante?: Cadre & { imprime?: boolean };
  zones?: Readonly<Record<string, Cadre>>;
  /** L'écran au mur de la salle de réunion, que le joueur peut regarder de près. */
  tableau?: boolean;
  /** Des voyants qui clignotent sur le décor, derrière tout le reste. */
  voyants?: readonly Voyant[];
}

export type PlanBureau = Extract<Plan, 'login' | 'calme' | 'chaos' | 'noir' | 'lueur' | 'fenetre' | 'matin' | 'fin'>;
type PlanSimple = Exclude<Plan, PlanBureau>;

/** Un personnage vu de près. Tous sont dessinés jusqu'à mi-cuisse : le bas de l'image cache toujours la coupe. */
const EN_FACE = { x: 30, y: 6, l: 40, h: 118 };

const VU_DE_PRES: DefinitionPlan = { decor: 'decor-openspace', flou: true, axembot: 'petit' };
/** Chacun chez soi : le même dessin de l'open space, vu de plus près. */
const CHEZ_MARC: DefinitionPlan = { ...VU_DE_PRES, gros: { x: 100, y: 82, zoom: 2.8 } };
const COIN_CAFE: DefinitionPlan = { ...VU_DE_PRES, gros: { x: 44, y: 62, zoom: 3 } };

/** Le canapé et le bureau de Nadia, relevés sur le dessin : Serge et Axem Bot se tiennent derrière. */
const CANAPE = '20% 70%, 20% 43.3%, 29.4% 43.3%, 29.4% 40.8%, 34.15% 42.6%, 34.15% 60.2%, 39.3% 60.2%, 40% 60.9%, 40.2% 62.4%, 40.75% 62.8%, 40.75% 70%, 20% 70%';
/** La cloison tout à gauche : elle coupe l'écran de Nadia. */
const CLOISON = '0% 70%, 0% 30%, 7.1% 30.7%, 6.55% 100%, 0% 100%, 0% 70%';

const CHEZ_NADIA: DefinitionPlan = { ...VU_DE_PRES, gros: { x: 0, y: 82, zoom: 2.4 }, devant: CLOISON };

const surBureau = (nom: string, x: number, y: number, l: number, h: number, tourne = 0): Element => ({ nom, x, y, l, h, tourne, pose: true });

/** Le bureau de Marc, dans l'open space puis vu de près : des dossiers partout, et des post-it sur ce qui dépasse. */
const FOUILLIS: readonly Element[] = [
  surBureau('postit', 73.3, 58.5, 1.7, 3, -5),
  surBureau('postit', 78, 63.5, 1.7, 3, 4),
  surBureau('postit-corne', 91.8, 48.5, 2, 3.4, 3),
  surBureau('postit', 94.5, 49.5, 1.7, 3, -4),
  surBureau('postit', 97.3, 48.3, 1.7, 3, 6),
  surBureau('pile-dossiers', 73, 60.5, 6.6, 13.5),
  surBureau('ecran-tableur', 89.2, 56, 9, 15.5),
  surBureau('postit', 89.6, 65, 1.6, 2.8, -7),
  surBureau('postit-corne', 96.6, 57, 1.8, 3.1, 4),
  surBureau('pile-dossiers', 95.6, 62.5, 6, 12.5),
  surBureau('dossier', 90.3, 70.2, 5, 5.8),
  surBureau('postit-froisse', 78.6, 73, 1.5, 2.6),
];
const FOUILLIS_DE_PRES: readonly Element[] = [
  surBureau('postit', 19, 13, 4.6, 8, -5),
  surBureau('postit', 65, 16, 4.6, 8, 4),
  surBureau('postit-corne', 71, 21, 5.4, 9, -3),
  surBureau('postit', 28, 17, 4.6, 8, 5),
  { ...surBureau('pile-dossiers', 21.5, 25, 17, 37), avant: true },
  surBureau('ecran-tableur', 62, 26, 25, 37),
  surBureau('postit', 63, 45, 4.4, 7.8, -7),
  surBureau('postit-corne', 81.5, 27, 5, 8.6, 4),
  { ...surBureau('pile-dossiers', 83, 33, 16, 33), avant: true },
  surBureau('dossier', 65, 55, 13, 15),
  surBureau('postit-froisse', 36, 57, 4.2, 7.4),
];
const DOSSIER = { nom: 'dossier', x: 55, y: 44, l: 17, h: 24 };
const SERGE = { nom: 'serge', ...EN_FACE };

export const IMPRIMANTE = { x: 73, y: 41, l: 21, h: 31.2 };

/** Relevés sur le dessin des serveurs. */
const VOYANTS_SERVEURS: readonly Voyant[] = [
  { x: 73.5, y: 5.8, couleur: 'vert' },
  { x: 74.4, y: 5.9, couleur: 'vert' },
  { x: 81.4, y: 9.9, couleur: 'vert' },
  { x: 94.5, y: 9.9, couleur: 'orange' },
  { x: 94.4, y: 6.2, couleur: 'vert' },
  { x: 74.6, y: 24.3, couleur: 'vert' },
  { x: 81.4, y: 27.0, couleur: 'vert' },
  { x: 94.7, y: 27.5, couleur: 'orange' },
  { x: 93.8, y: 33.4, couleur: 'vert' },
  { x: 93.8, y: 34.8, couleur: 'vert' },
  { x: 94.6, y: 33.4, couleur: 'orange' },
  { x: 89.0, y: 47.3, couleur: 'vert' },
  { x: 89.0, y: 49.3, couleur: 'orange' },
  { x: 94.6, y: 54.6, couleur: 'orange' },
  { x: 94.6, y: 56.5, couleur: 'orange' },
];

/** Axem Bot passe derrière l'écran de la salle technique. */
const ECRAN_TECHNIQUE = '28.8% 7.6%, 29.3% 6.8%, 70.9% 6.8%, 71.35% 7.6%, 71.35% 58.4%, 70.9% 59.2%, 29.3% 59.2%, 28.8% 58.4%';

/** La cloison qui ferme le bureau de Marc : on peut se glisser derrière. */
const CLOISON_MARC = '62.85% 46.6%, 72.2% 41.3%, 72.2% 100%, 70.9% 100%, 62.85% 83%, 62.85% 46.6%';

const PATIENCE = 5000;
const VISITE_OPENSPACE: Balade = {
  base: { x: 53, y: 74, pause: PATIENCE },
  passage: { x: 51, y: 38, taille: 0.7 },
  visites: [
    // Le coin détente : il se cache derrière la cloison, puis passe la tête.
    [
      { x: 42, y: 47, taille: 0.46 },
      { x: 37, y: 44, taille: 0.46, derriere: true },
      { x: 28, y: 52, taille: 0.46, derriere: true, pause: 3000 },
      { x: 33.3, y: 50.5, taille: 0.46, derriere: true, pause: 1000, penche: 9 },
      { x: 37, y: 44, taille: 0.46, derriere: true },
      { x: 42, y: 47, taille: 0.46 },
    ],
    // Chez Nadia : il lit ses mails par-dessus l'écran.
    [{ x: 30, y: 30, taille: 0.65 }, { x: 12.5, y: 48, taille: 0.6, pause: 1400 }, { x: 11, y: 49, taille: 0.6, penche: -10, pause: 1400 }, { x: 30, y: 30, taille: 0.65 }],
    // Chez Marc : il compte les post-it.
    [{ x: 72, y: 30, taille: 0.65 }, { x: 93, y: 42, taille: 0.6, pause: 1200 }, { x: 95, y: 47, taille: 0.6, penche: 10, pause: 1600 }, { x: 72, y: 30, taille: 0.65 }],
    // La porte du fond : il essaie de voir à travers la vitre.
    [{ x: 49.6, y: 53, taille: 0.36, pause: 1500 }, { x: 48.8, y: 53.5, taille: 0.36, penche: -12, pause: 1200 }],
    // Les bureaux du fond : il disparaît derrière la cloison de Marc.
    [
      { x: 57, y: 60, taille: 0.5 },
      { x: 67, y: 62, taille: 0.5, derriere: true, pause: 2000 },
      { x: 62.3, y: 58, taille: 0.5, derriere: true, pause: 900, penche: -9 },
      { x: 57, y: 60, taille: 0.5 },
    ],
    // La plante, qu'il inspecte de près.
    [{ x: 44.4, y: 51, taille: 0.42, penche: 12, pause: 1600 }],
    // Le plafond : il s'intéresse au détecteur de fumée.
    [{ x: 50.3, y: 22, taille: 0.85, pause: 1000 }, { x: 47.5, y: 21, taille: 0.85, penche: -14, pause: 1000 }],
  ],
};
const VISITE_TECHNIQUE: Balade = {
  base: { x: 81.75, y: 12, derriere: true, pause: PATIENCE },
  passage: { x: 81, y: 15, derriere: true },
  visites: [
    // Les tuyaux : il passe derrière l'écran, à l'aller et au retour.
    [
      { x: 50, y: 30, derriere: true, pause: 700 },
      { x: 20, y: 28, taille: 0.9, derriere: true, pause: 1500 },
      { x: 18.5, y: 31, taille: 0.9, derriere: true, penche: -9, pause: 1300 },
      { x: 50, y: 30, derriere: true, pause: 500 },
    ],
    // Il se cache derrière l'écran et passe la tête à gauche.
    [{ x: 50, y: 34, derriere: true, pause: 2000 }, { x: 28.5, y: 36, derriere: true, penche: -10, pause: 1200 }, { x: 50, y: 34, derriere: true }],
    // Les serveurs.
    [{ x: 88, y: 21, taille: 0.85, derriere: true, penche: 8, pause: 1600 }, { x: 78, y: 27, taille: 0.8, derriere: true, penche: -6, pause: 1400 }],
  ],
};

/** Le même bureau que celui du dirigeant, avec un autre écran. */
const SALLE_TECHNIQUE: DefinitionPlan = {
  decor: 'decor-technique',
  axembot: 'petit',
  telephone: { x: 15, y: 52, l: 13.4, h: 20.5 },
  imprimante: IMPRIMANTE,
  devant: ECRAN_TECHNIQUE,
  balade: VISITE_TECHNIQUE,
  voyants: VOYANTS_SERVEURS,
};

/** Le tour de la table de réunion : il cache le bas de ceux qui se tiennent derrière. */
const TABLE = '9.4% 86.0%, 9.5% 84.0%, 10.1% 82.0%, 10.9% 80.1%, 12.1% 78.2%, 13.5% 76.4%, 15.3% 74.7%, 17.4% 73.1%, 19.7% 71.7%, 22.2% 70.5%, 24.9% 69.4%, 27.8% 68.5%, 30.9% 67.7%, 34.0% 67.2%, 37.2% 66.9%, 40.5% 66.8%, 43.7% 66.9%, 46.9% 67.2%, 50.1% 67.7%, 53.1% 68.5%, 56.0% 69.4%, 58.8% 70.5%, 61.3% 71.7%, 63.6% 73.1%, 65.6% 74.7%, 67.4% 76.4%, 68.9% 78.2%, 70.1% 80.1%, 70.9% 82.0%, 71.4% 84.0%, 71.6% 86.0%, 71.4% 89.9%, 70.3% 93.3%, 68.1% 97.0%, 65.5% 100.3%, 14.5% 100.3%, 11.9% 97.0%, 10.3% 93.3%, 9.5% 89.9%';
const AUTOUR_DE_LA_TABLE: readonly Element[] = [
  { nom: 'nadia', x: 14, y: 35, l: 15, h: 65, loin: true },
  { nom: 'marc', x: 36, y: 33, l: 15, h: 65, loin: true },
];
const SALLE_DE_REUNION: DefinitionPlan = { decor: 'decor-reunion', axembot: 'table', devant: TABLE, tableau: true, elements: AUTOUR_DE_LA_TABLE };

export const PLANS: Readonly<Record<PlanSimple, DefinitionPlan>> = {
  axem: { decor: 'decor-axem', axembot: 'grand' },
  openspace: {
    decor: 'decor-openspace',
    axembot: 'petit',
    elements: [
      { nom: 'serge', x: 35.6, y: 47.6, l: 3.2, h: 14.4, loin: true },
      { ...surBureau('ecran-mails', 3.9, 57, 9.6, 16.5), loin: true },
      { nom: 'nadia', x: 17, y: 41, l: 14, h: 61 },
      ...FOUILLIS,
      { nom: 'marc', x: 78, y: 41, l: 14, h: 61 },
    ],
    telephone: { x: 13.6, y: 66, l: 5.4, h: 8.4, sonneries: 3, quand: (etat) => !aFait('openspace-vu')(etat) },
    devant: `${CANAPE}, ${CLOISON}, 20% 70%, 20% 100%, ${CLOISON_MARC}, 20% 100%, 20% 70%`,
    balade: VISITE_OPENSPACE,
    zones: {
      nadia: { x: 18.3, y: 40.8, l: 11.4, h: 58.7 },
      marc: { x: 79.3, y: 40.8, l: 11.4, h: 58.7 },
      couloir: { x: 46.7, y: 46.7, l: 5.7, h: 20.5 },
      serge: { x: 35.4, y: 47.2, l: 3.6, h: 13.6 },
    },
  },
  nadia: { ...CHEZ_NADIA, elements: [{ ...surBureau('ecran-mails', 9, 25, 27, 40), loin: true }, surBureau('telephone', 59, 48, 13, 18), { nom: 'nadia', ...EN_FACE }] },
  postits: { decor: 'table-nue', axembot: 'petit' },
  marc: { ...CHEZ_MARC, elements: [...FOUILLIS_DE_PRES, { nom: 'marc', ...EN_FACE }] },
  'marc-dossier': { ...CHEZ_MARC, elements: [...FOUILLIS_DE_PRES, { nom: 'marc', ...EN_FACE }, DOSSIER] },
  serge: { ...COIN_CAFE, elements: [SERGE] },
  'serge-cle': { ...COIN_CAFE, elements: [SERGE, { nom: 'cle', x: 68, y: 44, l: 18, h: 14 }] },
  porte: {
    decor: 'decor-couloir',
    axembot: 'petit',
    elements: [{ nom: 'postit', x: 46.6, y: 30, l: 7, h: 12.2, tourne: -4 }],
    zones: { porte: { x: 38.4, y: 11.5, l: 23.1, h: 81 } },
  },
  technique: { ...SALLE_TECHNIQUE, ecran: ['Équipe technique', 'Mot de passe : ••••••••'] },
  'technique-attente': { ...SALLE_TECHNIQUE, ecran: ['SAG3000', 'Demande envoyée…'] },
  /** La caméra s'approche de l'écran, où l'interface affiche le bureau puis SAG3000. */
  ordinateur: { ...SALLE_TECHNIQUE, axembot: undefined, ecran: ['Équipe technique'] },
  impression: {
    ...SALLE_TECHNIQUE,
    ecran: ['SAG3000', 'ACCÈS LIMITÉ ACCORDÉ.'],
    imprimante: { ...IMPRIMANTE, imprime: true },
  },
  reunion: SALLE_DE_REUNION,
  'reunion-valise': {
    ...SALLE_DE_REUNION,
    elements: [
      ...AUTOUR_DE_LA_TABLE,
      { nom: 'porte-ouverte', x: 92.26, y: 21.16, l: 7.74, h: 78.84, loin: true, pose: true },
      { nom: 'technicien-valise', x: 82.6, y: 31, l: 19, h: 77 },
    ],
  },
};

export const estPlanBureau = (plan: Plan): plan is PlanBureau => !(plan in PLANS);
