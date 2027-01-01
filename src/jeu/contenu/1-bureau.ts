import type { Scenario } from '../moteur/types';
import { activite, aller, pause, plan, son } from './ecrire';

export const MAILS_DEPART = 47;
export const SESSION = { titre: 'Session : Direction', texte: `Bonsoir. Vous avez ${MAILS_DEPART} mails non lus.`, bouton: 'Login' };

/** `apres` : le moment où la pensée arrive, en secondes depuis le début du plan. */
export interface Pensee {
  apres: number;
  texte: string;
  /** Reste affichée jusqu'à la suivante, au lieu de s'effacer. */
  reste?: boolean;
}
/** Du calme à la surtension. La dernière aide celui qui n'a pas encore trouvé la multiprise. */
export const PENSEES_CHAOS: readonly Pensee[] = [
  { apres: 2, texte: 'Bon. Je réponds à deux mails et je rentre.' },
  { apres: 13, texte: 'Oh non, le travail s’empile…' },
  { apres: 23, texte: 'Un à la fois. Un à la fois.' },
  { apres: 33, texte: 'Celui-là, je viens de le régler. Non ?' },
  { apres: 43, texte: 'Je ne sais même plus par où commencer.' },
  { apres: 52, texte: 'Mais ça ne s’arrête jamais !' },
  { apres: 60, texte: 'STOP. Il faut que tout s’arrête.', reste: true },
  { apres: 80, texte: 'La multiprise ! Tout est branché dessus.', reste: true },
];
/** Le cartel de l'affiche au mur, quand le joueur la regarde de près. */
export const OEUVRE = { titre: 'Esprit d’équipe', sousTitre: 'Ensemble, on finit plus tard.' };
/** Le cadre au mur, puis la souris blanche, montrent la multiprise au joueur. En secondes depuis le début du chaos. `rappel` : le délai avant qu'elle recommence. */
export const INDICE_SOURIS = { cadre: 63, souris: 65.5, rappel: 7, texte: 'Follow\nthe white\nmouse N*o' };
export const PENSEES_NOIR: readonly Pensee[] = [{ apres: 10, texte: 'Tiens, il y a de la lumière en face…', reste: true }];
/** Ce que répond la boîte mail, essai après essai. Le dernier message se répète. */
export const ERREURS_MAIL = {
  titre: 'Boîte mail',
  fermer: 'Fermer',
  messages: [
    'La boîte mail ne répond pas : trop de mails non lus.',
    'La boîte mail ne répond toujours pas.',
    'Une erreur est survenue pendant l’affichage de l’erreur.',
  ],
};
export const HEURE = '19:47';
export const TRAVERSER = 'Aller voir les bureaux de plus près';

export const POSTITS_BUREAU = [
  'Rappeler\nle client !!!\navant midi\navant ce soir',
  'Lequel ???\nM. Martin ?\nMme Martin ?\nl’autre ???',
  'À FAIRE\n– devis\n– relances\n– TVA\n– manger',
  'Penser à\nfaire une liste\n(voir l’autre\npost-it)',
  'Colonne B :\nNE PAS\nTRIER…\ntrop tard',
  '14 h : réunion\n14 h : réunion\n14 h : client\n18 h : rentrer',
] as const;
export const FICHIER_TABLEUR = 'suivi_final_v2_VRAI.xlsx';
export const TABLEUR = {
  enregistrer: 'Enregistrer',
  reste: (erreurs: number) => `Plus que ${erreurs} erreur${erreurs > 1 ? 's' : ''} à corriger`,
};

export const bureau: Scenario = {
  debut: [plan('login'), activite('login'), son('interrupteur'), plan('calme'), pause(5000), aller('bureau.chaos')],
  'bureau.chaos': [
    plan('chaos'),
    activite('multiprise'),
    plan('noir'),
    son('coupure'),
    pause(3000, 'bureau.rallumer'), // L'écran puis le voyant s'éteignent en une seconde, puis deux secondes de silence.
    son('soupir'),
    pause(1400, 'bureau.rallumer'),
    plan('lueur'),
    activite('fenetre'), // Les yeux s'habituent au noir : c'est le joueur qui va à la fenêtre.
    plan('fenetre'),
    son('saint-graal'),
    activite('traverser'),
    aller('axem.accueil'),
  ],
  /** Recliquer sur la multiprise dans le noir : le chaos reprend là où il en était. */
  'bureau.rallumer': [son('interrupteur'), aller('bureau.chaos')],
};
