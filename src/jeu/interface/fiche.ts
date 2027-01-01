// La fiche de contact, déjà remplie avec les réponses du joueur. Il relit, corrige, et donne son accord.
// Démonstration : aucune donnée n'est envoyée ni gardée.
import { bouton, creer, trouver } from '../../commun/dom';
import { marquer } from '../../commun/typographie';
import { FICHE } from '../contenu/6-matin';
import { montrerContact } from '../ecrans/bureau/matin';
import type { Champ } from '../moteur/types';
import { REGLAGES } from '../reglages';
import type { Contexte } from './contexte';

const ligne = (etiquette: string, saisie: HTMLElement, className = '') => creer('label', { className }, etiquette, saisie);

/** Écrire dans l'écran dessiné serait trop petit sur un téléphone tenu droit : la fiche reste alors dessous. */
const tientSurEcran = () => REGLAGES.ficheSurEcran && !globalThis.matchMedia?.('(max-aspect-ratio: 1/1)').matches;

export function ouvrirFiche({ etat, scene, panneau, suite }: Contexte): void {
  const bureau = trouver(scene, '.bureau');
  const fermer = () => {
    montrerContact(bureau);
    suite();
  };
  const valeur = (champ: Champ) => ({ name: champ, value: etat.reponses[champ] ?? '', autocomplete: 'off' }) as const;
  const champ = (nom: Champ, type = 'text') => ligne(FICHE.champs[nom] ?? '', creer('input', { ...valeur(nom), type, required: true, maxLength: 80 }));

  const accord = creer('label', { className: 'accord' }, creer('input', { type: 'checkbox', name: 'accord', required: true }), creer('span', {}, ...marquer(FICHE.accord)));
  const retour = () => bouton(FICHE.retour, fermer, 'bouton discret');
  const boutons = creer('div', { className: 'boutons' }, creer('button', { className: 'bouton' }, FICHE.bouton), retour());
  const entete = [creer('h2', {}, ...marquer(FICHE.titre)), creer('p', { className: 'demonstration' }, ...marquer(FICHE.demonstration))];

  const fiche = creer(
    'form',
    { className: 'fiche' },
    ...entete,
    champ('secteur'),
    champ('role'),
    champ('nom'),
    champ('societe'),
    champ('email', 'email'),
    ligne(FICHE.champs.probleme, creer('textarea', { ...valeur('probleme'), rows: 2, maxLength: 300 }), 'large'),
    accord,
    boutons,
  );
  fiche.addEventListener('submit', (evenement) => {
    evenement.preventDefault();
    fiche.replaceChildren(...entete, creer('p', { className: 'large' }, FICHE.confirmation), retour());
  });
  if (tientSurEcran()) return montrerContact(bureau, fiche);
  fiche.classList.add('fenetre');
  panneau.append(fiche);
}
