import type { Scenario } from '../moteur/types';
import { activite, aller, axembot, joueur, marc, nadia, plan, sInquiete, son, sourit, technicien } from './ecrire';

export const BROUILLON = {
  objet: 'Votre devis',
  debut: 'Bonjour, vous trouverez votre devis en pièce jointe.',
  vide: 'Ajouter un mot',
  mot: 'Bon courage pour le déménagement, et gardez-nous une place pour le café !',
  fin: 'Nadia, service client',
};

/** L'écran au mur de la salle de réunion : ce qu'Axem Bot a préparé, et ce qui attend le joueur. */
export const TABLEAU_DE_BORD = {
  titre: 'Tableau de bord',
  periode: 'Cette semaine',
  prets: [
    ['24', 'réponses prêtes'],
    ['8', 'relances prêtes'],
    ['61', 'factures triées'],
  ],
  attente: 'En attente de vous',
  question: 'Remise de 12 %',
} as const;

export const reunion: Scenario = {
  reunion: [
    plan('reunion'),
    sourit('nadia'),
    sourit('marc'),
    nadia('Donc là, le brouillon est prêt. Le devis est joint.'),
    axembot('Petit rappel : a-t-il appelé récemment ?'),
    nadia('Hier. Il déménage son atelier, il ne parlait que de ça.'),
    activite('brouillon'),
    nadia('C’est un client régulier, on s’entend bien. Le petit mot, c’est moi.'),
    sInquiete('marc'),
    marc('Et le reste ?'),
    sourit('marc'),
    nadia('Le reste, c’était déjà fait.'),
    axembot('Et je garde mon œil dessus. Si quelque chose coince, je vous préviens.'),
    sInquiete('nadia'),
    nadia('Il ne manque que votre réponse, pour ses 12 %.'),
    joueur('…'),
    son('porte'),
    plan('reunion-valise'),
    sInquiete('marc'),
    technicien('Alors, nos accès, ils ont tenu ?'),
    sourit('nadia'),
    sourit('marc'),
    axembot('Tous les quatre.'),
    aller('matin'),
  ],
};
