import type { Champ, Etat, Scenario } from '../moteur/types';
import { activite, aller, axembot, choix, demander, pause, plan, retenir, son } from './ecrire';

/** Ce que l'équipe a fait, ce que les clients en disent, et la seule chose qui attend le joueur. */
export const RAPPORT = {
  titre: 'Rapport du matin',
  faites: {
    titre: 'Fait',
    lignes: [
      ['Mails clients', 'Tous répondus par Nadia'],
      ['Facture impayée', 'Relancée par Marc, réglée'],
      ['Déclaration de TVA', 'Prête, relue par Marc'],
    ],
  },
  avis: { titre: 'Avis clients', note: 4.7, sur: 5, commentaire: '« Nadia m’a répondu dans l’heure. »', auteur: 'Dernier commentaire, hier' },
  aFaire: { titre: 'À faire', lignes: ['Décider de la remise de 12 %'] },
  fermer: 'Fermer le rapport',
} as const;

/** Ce qu'affiche l'ordinateur du bureau rangé : plus de tableur, et un seul mail qui arrive. */
export const BOITE_MATIN = { heure: '08:30', titre: 'Boîte de réception', vide: 'Aucun mail en attente.', de: 'Axem Bot', ouvrir: 'Ouvrir le mail' };

export const FICHE = {
  titre: 'Votre fiche pour AXEM IA',
  demonstration: 'Démonstration : rien n’est transmis à AXEM.',
  champs: { secteur: 'Secteur', role: 'Rôle', nom: 'Nom', societe: 'Société', email: 'Email', probleme: 'Votre problème' } as Partial<Record<Champ, string>> & { probleme: string },
  accord: 'J’accepte qu’AXEM IA me recontacte',
  bouton: 'Envoyer',
  retour: 'Revenir au bureau',
  confirmation: 'Votre fiche serait partie. Dans cette démonstration, rien n’a été transmis ni enregistré.',
};
const COORDONNEE = { mention: FICHE.demonstration, sansEcrire: { texte: 'Passer', valeur: '' } };

const RAPPELS: Readonly<Record<string, string>> = {
  prix: 'Vous m’aviez dit : les prix, c’est vous.',
  exceptions: 'Vous m’aviez dit : les exceptions, c’est vous.',
  tout: 'Vous vouliez tout relire. Votre équipe s’en est chargée. Il ne reste que ça.',
};

export const rappelLimite = ({ reponses }: Etat): string => RAPPELS[reponses.limite ?? 'tout'] ?? '';

export const matin: Scenario = {
  matin: [
    plan('matin'),
    pause(2000),
    activite('rapport'),
    axembot('Au fait, j’ai lu vos mails. Les vacances de l’équipe technique, c’est vous qui les aviez validées. Mail n° 47.'),
    axembot('Nadia a répondu à tous ses clients. Marc a envoyé ses relances, et la TVA est prête. Il reste une question, pour vous.'),
    axembot('La remise de 12 %, pour le client de Nadia qui déménage son atelier.'),
    axembot(rappelLimite),
    choix(
      { texte: 'Accorder', vers: 'matin.contact', retenir: { remise: 'accordee' } },
      { texte: 'Refuser', vers: 'matin.contact', retenir: { remise: 'refusee' } },
      { texte: 'En parler avec Nadia', vers: 'matin.contact', retenir: { remise: 'a-discuter' } },
    ),
  ],
  'matin.contact': [
    axembot('Rien ne part sans vous.'),
    axembot('Ça vaut aussi pour vous. J’ai préparé votre fiche. On s’attaque à votre projet, maintenant ?'),
    choix({ texte: 'Oui, allons-y', vers: 'matin.questions' }, { texte: 'Non merci, je garde le silence', vers: 'matin.fin' }),
  ],
  'matin.questions': [
    axembot('Il me manque trois petites choses. À quel nom ?'),
    demander('nom', { exemple: 'Ex. : Camille Martin', ...COORDONNEE }),
    axembot('Et votre société, elle s’appelle comment ?'),
    demander('societe', { exemple: 'Ex. : Menuiserie Martin', ...COORDONNEE }),
    axembot('À quelle adresse mail peut-on vous répondre ?'),
    demander('email', { exemple: 'Ex. : camille@exemple.fr', email: true, ...COORDONNEE }),
    axembot('Merci. Relisez tout. Sans votre accord, elle ne part pas.'),
    choix({ texte: 'Voir ma fiche', vers: 'matin.fiche' }, { texte: 'Finalement, je garde le silence', vers: 'matin.fin' }),
  ],
  'matin.fiche': [activite('fiche'), aller('matin.fin')],
  'matin.fin': [retenir('fin'), activite('jeter'), son('papier'), plan('fin'), activite('rejouer'), aller('debut')],
};
