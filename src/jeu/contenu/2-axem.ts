import type { Scenario } from '../moteur/types';
import { aller, axembot, carton, choix, clinDoeil, demander, joueur, plan, retenir, son } from './ecrire';

const TOUT = 'Tout. Absolument tout.';

export const axem: Scenario = {
  'axem.accueil': [
    son('pas'),
    plan('axem'),
    axembot('Bonjour, je suis Axem Bot, l’intelligence artificielle d’Axem IA. Comment puis-je vous aider aujourd’hui ?'),
    aller('axem.choix'),
  ],
  'axem.choix': [
    choix(
      { texte: 'Bonjour, je viens pour demander un coup de main.', vers: 'axem.contexte' },
      { texte: 'Un robot qui parle ? C’est de la magie !', vers: 'axem.magie' },
      { texte: 'Qu’est-ce que fait votre entreprise ?', vers: 'axem.entreprise' },
      { texte: 'Qui es-tu ?', vers: 'axem.identite' },
    ),
  ],
  'axem.magie': [
    axembot('La magie de l’un est l’ingénierie de l’autre. « Surnaturel » est un mot vide.'),
    axembot('C’est de Heinlein. Moi, je suis plutôt du côté ingénierie.'),
    aller('axem.choix'),
  ],
  'axem.entreprise': [
    axembot('Votre partenaire IA, de A à Z. On forme vos équipes, sur vos dossiers. Ce qui se répète tourne tout seul. On reste à vos côtés.'),
    aller('axem.choix'),
  ],
  'axem.identite': [
    clinDoeil('Je suis un assistant virtuel, doté d’un corps en pixels pour que vous ayez quelque chose à regarder. L’intégralité du budget est passée dans mon œil.'),
    aller('axem.choix'),
  ],
  'axem.contexte': [
    axembot('Avec plaisir. Vous dirigez quoi, exactement ?'),
    demander('secteur', { exemple: 'Ex. : une menuiserie' }),
    axembot('Et vous, quel est votre rôle ?'),
    demander('role', { exemple: 'Ex. : gérance' }),
    axembot('Et qu’est-ce qui vous a fait pousser notre porte ce soir ?'),
    demander('probleme', {
      exemple: 'Ex. : je passe mes soirées à relancer des devis',
      long: 300,
      mention: 'Évitez les noms et les infos confidentielles.',
      sansEcrire: { texte: TOUT, valeur: TOUT },
    }),
    axembot('Je note, avec vos mots.'),
    axembot('Souvent, derrière ce genre de problème, il y a la même chose : des informations éparpillées, et vous au milieu pour tout relier.'),
    axembot('Commençons par un cas que tout le monde connaît, les mails et les relances. Pour le vôtre, la méthode sera la même.'),
    axembot('Si je préparais les réponses et les relances, qu’est-ce qui ne devrait jamais partir sans vous ?'),
    choix(
      { texte: 'Les prix.', vers: 'axem.mission', retenir: { limite: 'prix' } },
      { texte: 'Les exceptions.', vers: 'axem.mission', retenir: { limite: 'exceptions' } },
      { texte: 'Tout, je relis tout.', vers: 'axem.mission', retenir: { limite: 'tout' } },
    ),
  ],
  'axem.mission': [
    axembot('C’est noté. Ça, ça reste entre vos mains.'),
    axembot('Pour préparer vos réponses et vos relances, il me faut trois choses. D’abord, voir comment vous travaillez vraiment. Qui répond aux mails de vos clients ?'),
    joueur('Le service client.'),
    axembot('Il me faut aussi des exemples réels : des devis, des relances, un tableur. Qui les garde ?'),
    joueur('La compta.'),
    axembot('Et des accès. Lesquels ? On le saura après les avoir écoutés. Qui peut les donner ?'),
    joueur('L’équipe technique.'),
    retenir('mission'),
    axembot('Encore un post-it ?'),
    joueur('C’est le dernier. Peut-être.'),
    axembot('Demain matin, on va voir votre équipe.'),
    joueur('On ? Vous venez avec moi ?'),
    axembot('Évidemment. Vous ouvrez les portes, j’observe et je prends des notes.'),
    carton('Le lendemain matin'),
    aller('openspace.arrivee'),
  ],
};
