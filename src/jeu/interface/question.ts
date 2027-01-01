// Une question d'Axem Bot : le joueur écrit sa réponse dans sa propre bulle.
import { bouton, creer } from '../../commun/dom';
import { marquer } from '../../commun/typographie';
import type { Arret } from '../moteur/types';
import type { Contexte } from './contexte';

type Question = Extract<Arret, { type: 'demander' }>;
type Saisie = HTMLInputElement | HTMLTextAreaElement;

const LONGUEUR = 80;

function creerSaisie({ champ, exemple, long, email }: Question): Saisie {
  const commun = { name: champ, required: true, placeholder: exemple, autocomplete: 'off' } as const;
  const saisie = long
    ? creer('textarea', { ...commun, maxLength: long, rows: 2 })
    : creer('input', { ...commun, maxLength: LONGUEUR, type: email ? 'email' : 'text' });
  saisie.setAttribute('aria-label', 'Votre réponse');
  return saisie;
}

export function poserQuestion(question: Question, { panneau, suite }: Contexte): void {
  const { champ, mention, sansEcrire } = question;
  const saisie = creerSaisie(question);
  const retenir = (valeur: string) => suite({ retenir: { [champ]: valeur } });
  const actions = creer('div', { className: 'actions' }, creer('button', { className: 'repondre' }, 'Répondre'));
  if (sansEcrire) actions.prepend(bouton(sansEcrire.texte, () => retenir(sansEcrire.valeur), 'repondre discret'));
  const bulle = creer('div', { className: 'bulle parole' }, saisie, ...(mention ? [creer('small', {}, ...marquer(mention))] : []), actions);
  const formulaire = creer('form', { className: 'dialogue de-joueur reponse' }, bulle);

  formulaire.addEventListener('submit', (evenement) => {
    evenement.preventDefault();
    if (saisie.value.trim()) retenir(saisie.value.trim());
  });
  // Entrée répond, même dans la grande zone de texte. Maj + Entrée va à la ligne.
  saisie.addEventListener('keydown', (evenement) => {
    const { key, shiftKey, isComposing } = evenement as KeyboardEvent;
    if (key !== 'Enter' || shiftKey || isComposing) return;
    evenement.preventDefault();
    formulaire.requestSubmit();
  });
  panneau.append(formulaire);
  saisie.focus({ preventScroll: true });
}
