import type { PostitNadia } from '../moteur/postits';
import { aFait, couloirOuvert, tacheFaite } from '../moteur/taches';
import type { Condition, Etat, Scenario, Zone } from '../moteur/types';
import { activite, aller, allerSi, axembot, choix, cocher, explorer, joueur, marc, nadia, noter, plan, retenir, serge, sInquiete, son, sourit } from './ecrire';

export const POSTITS_NADIA: readonly PostitNadia[] = [
  { texte: 'Lire le mail du client', erreur: 'Ça, c’est par là que je commence.', note: 'Accès : lire vos mails' },
  {
    texte: 'Retrouver son devis dans le tableur',
    erreur: 'Le devis de qui ? Il faut d’abord lire le mail.',
    reussite: { qui: 'nadia', texte: 'Le tableur, c’est la compta qui le tient.' },
  },
  { texte: 'Écrire la réponse', erreur: 'La réponse vient juste après le devis.', note: 'Accès : préparer des brouillons' },
  {
    texte: 'Noter la date de relance',
    erreur: 'Je la note dès que la réponse est partie.',
    reussite: { qui: 'axembot', texte: 'Ça, je peux le préparer.' },
  },
  {
    texte: 'Relancer si le client n’a pas répondu',
    erreur: 'Ça, c’est quand j’ai tout essayé.',
    reussite: { qui: 'nadia', texte: 'Je relis toujours avant d’envoyer.' },
    note: 'Jamais d’envoi sans relecture',
  },
];
export const POSTIT_MANQUANT = 'Vérifier que le client n’a pas déjà appelé';

const si = (condition: Condition, scene: string) => (etat: Etat) => (condition(etat) ? scene : undefined);
const sauf = (condition: Condition, scene: string) => si((etat) => !condition(etat), scene);

const sceneCouloir = (etat: Etat) => (couloirOuvert(etat) ? 'porte.choisir' : 'openspace.trop-tot');

const ZONES: readonly Zone[] = [
  { id: 'nadia', nom: 'Service client', vers: sauf(tacheFaite('client'), 'nadia.bonjour') },
  { id: 'marc', nom: 'Compta', vers: sauf(tacheFaite('compta'), 'marc.bonjour') },
  { id: 'couloir', nom: 'Équipe technique', vers: sceneCouloir },
  { id: 'serge', nom: 'Le concierge', vers: sauf(aFait('cle'), 'serge.choisir') },
];

export const openspace: Scenario = {
  'openspace.arrivee': [son('pas'), plan('openspace'), axembot('Après vous. Je ne connais personne.'), retenir('openspace-vu'), aller('openspace')],
  openspace: [plan('openspace'), explorer(...ZONES)],
  'openspace.trop-tot': [axembot('Pas encore. Je ne saurais pas quoi demander.'), aller('openspace')],

  'nadia.bonjour': [
    plan('nadia'),
    joueur('Bonjour Nadia, vous allez bien ?'),
    nadia('Ça sonne, donc ça va. Et c’est… un robot, derrière vous ?'),
    joueur('Je vous présente Axem Bot. Il vient voir comment on travaille. Nadia s’occupe du service client.'),
    axembot('Bonjour Nadia. Je ne touche à rien, je regarde.'),
    nadia('Vous venez me remplacer ?'),
    axembot('Non. Vous connaissez votre métier mieux que personne. Je viens le comprendre, pour vous aider.'),
    sourit('nadia'),
    aller('nadia.choix'),
  ],
  'nadia.choix': [
    choix(
      { texte: 'Montrez-nous comment vous faites.', vers: 'nadia.postits' },
      { texte: 'Vous recevez combien de mails par jour ?', vers: 'nadia.mails' },
      { texte: 'Qu’est-ce qui vous prend le plus de temps ?', vers: 'nadia.temps' },
    ),
  ],
  'nadia.mails': [sourit('nadia'), nadia('Je ne compte plus les mails. Je compte les post-it.'), aller('nadia.choix')],
  'nadia.temps': [
    sInquiete('nadia'),
    nadia('Chercher. La question est dans un mail, le devis dans un tableur, et la réponse dans ma tête.'),
    allerSi(aFait('remise'), 'nadia.choix'),
    nadia('Et attendre. J’ai un client qui veut 12 % de remise. Il me faut votre oui, je vous ai écrit.'),
    aller('nadia.remise'),
  ],
  'nadia.remise': [
    joueur('J’ai dû le rater.'),
    sourit('nadia'),
    nadia('C’était juste après le mail du gâteau.'),
    axembot('Une remise, ça se décide. Le reste, ça se prépare.'),
    retenir('remise'),
    allerSi(aFait('postits-ranges'), 'nadia.fin'),
    aller('nadia.choix'),
  ],
  'nadia.postits': [
    sInquiete('nadia'),
    nadia('Tout est sur mes post-it. Ils étaient dans l’ordre, avant qu’on ouvre la fenêtre.'),
    plan('postits'),
    activite('postits'),
    retenir('postits-places'),
    axembot('Entre le 2 et le 3, vous avez marqué une pause. Vous faites quoi, à ce moment-là ?'),
    sourit('nadia'),
    nadia('Ah oui, ça, je le fais de tête. Je vérifie que le client n’a pas déjà appelé.'),
    retenir('postits-ranges'),
    axembot('Ce n’était écrit nulle part. C’est pour ça qu’on vient vous voir.'),
    axembot('Celle-là, je ne peux pas la deviner. Je vous la rappellerai avant chaque envoi.'),
    son('reussite'),
    plan('nadia'),
    sourit('nadia'),
    nadia('C’est la première fois qu’on me demande comment je fais.'),
    joueur('… Je note aussi.'),
    allerSi(aFait('remise'), 'nadia.fin'),
    sInquiete('nadia'),
    nadia('Tant que je vous tiens : j’ai un client qui veut 12 % de remise. Il me faut votre oui, je vous ai écrit.'),
    aller('nadia.remise'),
  ],
  'nadia.fin': [axembot('Donc je lis, je prépare, et c’est vous qui envoyez.'), cocher('client'), aller('openspace')],

  'marc.bonjour': [
    plan('marc'),
    marc('Si c’est pour une facture, c’est la pile de gauche.'),
    joueur('Bonjour Marc, c’est moi.'),
    marc('Ah. Alors c’est la pile de droite.'),
    joueur('Je vous présente Axem Bot. Marc tient notre comptabilité.'),
    axembot('Bonjour Marc. Je cherche des exemples réels. Un tableur de suivi, si vous en avez un.'),
    marc('Un ? J’en ai plusieurs. Lequel vous voulez ?'),
    aller('marc.choix'),
  ],
  'marc.choix': [
    choix(
      { texte: 'suivi_final.xlsx', vers: 'marc.ancien' },
      { texte: 'suivi_final_v2.xlsx', vers: 'marc.ancien-nouveau' },
      { texte: 'suivi_final_v2_VRAI.xlsx', vers: 'marc.vrai' },
    ),
  ],
  'marc.ancien': [marc('Ah non, celui-là, c’est l’ancien.'), aller('marc.choix')],
  'marc.ancien-nouveau': [marc('Celui-là, c’est l’ancien nouveau.'), aller('marc.choix')],
  'marc.vrai': [
    plan('marc-dossier'),
    sourit('marc'),
    marc('Voilà, le bon. Jusqu’à mardi, en tout cas.'),
    axembot('Pourquoi jusqu’à mardi ?'),
    sInquiete('marc'),
    marc('Tous les mardis, quelqu’un en fait une copie. On n’a jamais su qui.'),
    joueur('…'),
    axembot('Il me faut aussi de vrais mails de relance. Des bons, et des ratés.'),
    marc('Des ratés ?'),
    axembot('Surtout ceux-là. C’est en voyant vos corrections que j’apprends vos règles.'),
    marc('J’ai relancé un client qui avait payé la veille. Deux fois.'),
    axembot('Parfait.'),
    marc('Pas pour lui.'),
    axembot('On masquera les noms avant de s’en servir.'),
    marc('Et chaque trimestre, pour la TVA, je cherche des factures dans les mails de tout le monde.'),
    axembot('Et si elles vous attendaient déjà, triées ?'),
    sourit('marc'),
    marc('Je pourrais ranger mon bureau.'),
    axembot('Donc le tableur de suivi, et les factures. Pas les salaires.'),
    noter('Accès : lire le tableur de suivi'),
    noter('Accès : lire les factures'),
    cocher('compta'),
    aller('openspace'),
  ],

  'serge.choisir': [son('pas'), plan('serge'), allerSi(aFait('porte-vue'), 'serge.cle'), aller('serge.bonjour')],
  'serge.bonjour': [
    joueur('Bonjour Serge, vous allez bien ?'),
    serge('Toujours. Si une porte vous résiste, vous savez où me trouver.'),
    retenir('serge-salue'),
    aller('openspace'),
  ],
  'serge.cle': [
    joueur((etat) => `${aFait('serge-salue')(etat) ? 'Re-bonjour' : 'Bonjour'} Serge. Je vous présente Axem Bot. On cherche l’équipe technique.`),
    serge('L’équipe technique ? En vacances. Tout le monde le sait.'),
    joueur('Visiblement, pas tout le monde.'),
    plan('serge-cle'),
    serge('Voilà la clé. Elle ouvre leur porte, pas les autres. Et vous me la rapportez ce soir.'),
    axembot('Une seule porte, pour une durée limitée. J’aime beaucoup Serge.'),
    retenir('cle'),
    aller('openspace'),
  ],
};
