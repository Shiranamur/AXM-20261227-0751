// Pour relire vite : ajouter #test à l'adresse affiche des boutons vers chaque écran.
import { demarrerAudio } from './effets/sons';
import { bouton, creer } from '../commun/dom';
import type { Jeu } from './jeu';
import { REGLAGES } from './reglages';
import { nouvellePartie } from './moteur/moteur';
import type { Etat } from './moteur/types';

const REPONSES = { secteur: 'Menuiserie', role: 'Gérance', probleme: 'Je passe mes soirées à relancer des devis', limite: 'prix' };
const NOTES = ['Accès : lire vos mails', 'Accès : préparer des brouillons', 'Jamais d’envoi sans relecture', 'Accès : lire le tableur de suivi', 'Accès : lire les factures'];

const depuis = (scene: string, avance: Partial<Etat> = {}): Etat => ({ ...nouvellePartie(scene), reponses: REPONSES, ...avance });
const ENQUETE: Partial<Etat> = { faits: ['mission', 'openspace-vu', 'remise', 'postits-ranges'], taches: ['client', 'compta'], notes: NOTES, visages: { nadia: 'sourire', marc: 'sourire' } };
const TERMINEE: Partial<Etat> = { ...ENQUETE, taches: ['client', 'compta', 'technique'] };

export const RACCOURCIS: Readonly<Record<string, Etat>> = {
  '1. Bureau': depuis('debut'),
  '2. AXEM': depuis('axem.accueil'),
  '3. Open space': depuis('openspace.arrivee', { faits: ['mission'] }),
  'Post-it': depuis('nadia.postits', { faits: ['mission'], plan: 'postits' }),
  '4. Porte': depuis('porte.choisir', ENQUETE),
  'SAG3000': depuis('technique.piege', { ...ENQUETE, plan: 'technique' }),
  '5. Réunion': depuis('reunion', TERMINEE),
  '6. Matin': depuis('matin', TERMINEE),
  'Fiche': depuis('matin.fiche', { ...TERMINEE, plan: 'matin', reponses: { ...REPONSES, nom: 'Camille Martin', societe: 'Menuiserie Martin', email: 'camille@exemple.fr' } }),
};

/** Compare les deux présentations de la fiche de fin. */
function interrupteurFiche(): HTMLElement {
  const nom = () => `Fiche de fin : ${REGLAGES.ficheSurEcran ? 'sur l’écran' : 'à part'}`;
  const element = bouton(nom(), () => {
    REGLAGES.ficheSurEcran = !REGLAGES.ficheSurEcran;
    element.textContent = nom();
  }, 'raccourci reglage');
  return element;
}

export function ajouterRaccourcis(racine: HTMLElement, jeu: Jeu): void {
  const boutons = Object.entries(RACCOURCIS).map(([nom, etat]) => bouton(nom, () => {
    demarrerAudio();
    jeu.demarrer(etat);
  }, 'raccourci'));
  racine.after(creer('nav', { className: 'raccourcis' }, ...boutons, interrupteurFiche()));
}
