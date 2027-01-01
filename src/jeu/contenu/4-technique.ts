import type { Autorisation } from '../moteur/acces';
import { aFait } from '../moteur/taches';
import type { Scenario, Zone } from '../moteur/types';
import { activite, aller, allerSi, axembot, carton, choix, cocher, explorer, joueur, lesYeuxFermes, machine, pause, pensee, plan, postit, retenir, son, technique } from './ecrire';

export const ICONES = ['Nouveau dossier (7)', 'NE PAS OUVRIR', 'SAG3000', 'NE PAS OUVRIR (2)'] as const;

export const SAG = {
  titre: 'Scoped Access Granter 3000',
  bouton: 'Demander',
  trop: 'Non, non, c’est trop…',
  manque: 'Il m’en manque une. Je dois lire les mails, le tableur et les factures, et préparer des brouillons.',
};

export const AUTORISATIONS: readonly Autorisation[] = [
  { id: 'mails', texte: 'Lire vos mails', permise: true },
  { id: 'envoi', texte: 'Envoyer des mails sans relecture', permise: false },
  { id: 'brouillons', texte: 'Préparer des brouillons', permise: true },
  { id: 'supprimer', texte: 'Supprimer des fichiers', permise: false },
  { id: 'tableur', texte: 'Lire le tableur de suivi', permise: true },
  { id: 'salaires', texte: 'Consulter les salaires', permise: false },
  { id: 'factures', texte: 'Lire les factures', permise: true },
  { id: 'pdg', texte: 'Devenir PDG', permise: false, refus: 'Le poste est déjà pris.' },
];

const PORTE: Zone = { id: 'porte', nom: 'La porte', vers: (etat) => (aFait('cle')(etat) ? 'technique.arrivee' : 'porte.fermee') };

export const bureauTechnique: Scenario = {
  'porte.choisir': [son('pas'), plan('porte'), allerSi(aFait('porte-vue'), 'porte'), aller('porte.arrivee')],
  'porte.arrivee': [
    joueur('L’équipe technique, ça ira vite.'),
    postit('Nous sommes en vacances, le mot de passe de l’entreprise est au dos du post-it.'),
    joueur('…'),
    axembot('Je note.'),
    aller('porte'),
  ],
  porte: [explorer(PORTE)],
  'porte.fermee': [pensee('Le concierge a sûrement les clés.'), retenir('porte-vue'), aller('openspace')],

  'technique.arrivee': [
    son('porte'),
    plan('technique'),
    choix({ texte: 'Essayer le mot de passe du post-it', vers: 'technique.piege' }),
  ],
  'technique.piege': [
    lesYeuxFermes('Je n’ai rien vu.'),
    activite('decrocher'),
    son('vacances'),
    technique('Bonjour, c’est l’équipe technique. On vient de recevoir une alerte : quelqu’un essaie le mot de passe de notre post-it ?'),
    joueur('… C’est moi.'),
    technique('C’est un piège. Il n’ouvre que la machine à café.'),
    axembot('Je les aime beaucoup.'),
    technique('Pour un vrai accès, connectez-vous avec votre compte et ouvrez SAG3000 sur le bureau. Choisissez, et nous, on valide.'),
    son('raccrocher'),
    plan('ordinateur'),
    activite('icones'),
    activite('sag'),
    plan('technique-attente'),
    activite('decrocher'),
    son('vacances'),
    technique('Quatre accès, pas un de plus. Validé.'),
    joueur('Bonnes vacances.'),
    son('raccrocher'),
    machine('ACCÈS LIMITÉ ACCORDÉ.'),
    son('impression'),
    plan('impression'),
    pause(5000), // Le temps du bruit et du papier qui sort.
    activite('feuille'),
    joueur('Pourquoi c’est tout pixelisé ?'),
    axembot('Un secret, ça ne se montre pas.'),
    cocher('technique'),
    axembot('J’ai tout ce qu’il me faut. Laissez-nous trois semaines, à votre équipe et à moi.'),
    joueur('À bientôt, alors !'),
    carton('Trois semaines plus tard'),
    aller('reunion'),
  ],
};
