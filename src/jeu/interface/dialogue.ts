import { bouton, creer } from '../../commun/dom';
import { marquer, souder } from '../../commun/typographie';
import { jouerReplique } from '../effets/sons';
import type { Arret, Etat, Personnage } from '../moteur/types';
import type { Contexte } from './contexte';
import { creerNuage } from './nuage';
import { dessinerPortrait } from './portrait';

type Replique = Extract<Arret, { type: 'dire' }>;
type Choix = Extract<Arret, { type: 'choix' }>;
type Contenu = (Node | string)[];

/** Dans un texte du scénario, `*clin d'œil*` est un geste : il s'affiche en italique. */
const mettreEnForme = (texte: string): Contenu => souder(texte).split('*').flatMap((bout, i) => (i % 2 ? creer('em', {}, `*${bout}*`) : marquer(bout)));

/** Les textes qui citent le joueur passent tels quels : ses astérisques restent les siens. */
const lireTexte = ({ texte }: Replique, etat: Etat): Contenu => (typeof texte === 'string' ? mettreEnForme(texte) : marquer(souder(texte(etat))));

/**
 * Une bulle de BD : sa pointe vise la miniature de celui qui parle, à gauche. Celle du joueur descend vers lui, hors de l'image.
 * Avec `suite`, un clic n'importe où dessus passe à la suite. Sans, elle reste affichée pendant que le joueur fait autre chose.
 */
function creerBulle(qui: Personnage, etat: Etat, contenu: Contenu, suite?: () => void): HTMLElement {
  const texte = creer('p', { className: 'texte' }, ...contenu);
  const enfants = suite ? [texte, bouton('Suite', suite, 'suivant')] : [texte];
  const bulle = qui === 'pensee' ? creerNuage(...enfants) : creer('div', { className: 'parole' }, ...enfants);
  bulle.classList.add('bulle');
  const boite = creer('div', { className: `dialogue de-${qui} ${suite ? '' : 'statique'}` }, dessinerPortrait(qui, etat), bulle);
  if (suite) boite.addEventListener('click', suite);
  return boite;
}

export function montrerReplique(replique: Replique, { etat, panneau, suite }: Contexte): void {
  jouerReplique(replique.qui);
  panneau.append(creerBulle(replique.qui, etat, lireTexte(replique, etat), () => suite()));
  panneau.querySelector<HTMLElement>('.suivant')?.focus({ preventScroll: true });
}

/** Garde à l'écran la réplique qui vient d'être dite, pendant que le joueur y répond. */
export function rappelerReplique(replique: Replique, { etat, panneau }: Contexte): void {
  panneau.append(creerBulle(replique.qui, etat, lireTexte(replique, etat)));
}

/** Une réaction pendant un mini-jeu : elle remplace la bulle précédente, à côté du jeu et jamais dedans. */
export function reagir({ etat, panneau }: Pick<Contexte, 'etat' | 'panneau'>, qui: Personnage, texte: string, suite?: () => void): void {
  panneau.querySelector('.dialogue')?.remove();
  jouerReplique(qui);
  const boite = creerBulle(qui, etat, mettreEnForme(texte), suite);
  boite.setAttribute('role', 'status');
  panneau.append(boite);
}

export function montrerChoix({ options }: Choix, { panneau, suite }: Contexte): void {
  const boutons = options.map(({ texte, vers, retenir }) => bouton(souder(texte), () => suite({ vers, retenir }), 'option'));
  panneau.append(creer('div', { className: 'choix' }, ...boutons));
  boutons[0]?.focus({ preventScroll: true });
}
