import { bouton, creer, trouver } from '../../commun/dom';
import { SESSION, TRAVERSER } from '../contenu/1-bureau';
import { BROUILLON } from '../contenu/5-reunion';
import { BOITE_MATIN, RAPPORT } from '../contenu/6-matin';
import { ouvrirRapport, recevoirRapport } from '../ecrans/bureau/matin';
import { tendreFeuille } from '../ecrans/objets/imprimante';
import { IMPRIMANTE } from '../ecrans/plans';
import { demarrerAudio } from '../effets/sons';
import type { Activite } from '../moteur/types';
import type { Contexte } from './contexte';
import { ouvrirFiche } from './fiche';
import { jouerAcces, montrerIcones } from './jeu-acces';
import { jouerPostits } from './jeu-postits';
import { dessinerListe } from './postit';

function login({ scene, panneau, suite }: Contexte): void {
  const entrer = () => {
    demarrerAudio(); // Ce premier clic autorise le son.
    suite();
  };
  trouver(scene, '.login').onclick = entrer;
  // Sur un téléphone tenu droit, l'écran dessiné est trop petit pour être lu.
  panneau.append(creer('div', { className: 'fenetre portrait' }, creer('b', {}, SESSION.titre), creer('p', {}, SESSION.texte), bouton(SESSION.bouton, entrer)));
}

/** Le bouton rouge mène à la scène `vers`, ou à l'étape suivante. */
export function toucherMultiprise({ scene, suite }: Contexte, vers?: string): void {
  trouver(scene, '.toucher.multiprise').onclick = () => suite({ vers });
}

function fenetre(contexte: Contexte): void {
  trouver(contexte.scene, '.vitre').onclick = () => contexte.suite();
  toucherMultiprise(contexte, 'bureau.rallumer');
}

/** Le téléphone du plan sonne jusqu'à ce que le joueur décroche. */
function decrocher({ telephone, suite }: Contexte): void {
  void telephone?.appeler().then(() => suite());
}

/** Rien ne se passe tant que le joueur n'a pas pris la feuille dans l'imprimante. */
function feuille({ scene, suite }: Contexte): void {
  void tendreFeuille(trouver(scene, '.plan:not(.sort)'), IMPRIMANTE).then(() => suite());
}

function traverser({ panneau, suite }: Contexte): void {
  panneau.append(creer('div', { className: 'choix centre' }, bouton(TRAVERSER, () => suite(), 'option')));
}

function brouillon({ panneau, suite }: Contexte): void {
  const vide = bouton(BROUILLON.vide, () => {
    vide.replaceWith(creer('p', { className: 'mot' }, BROUILLON.mot));
    mail.append(bouton('Suite', () => suite()));
  }, 'vide');
  const mail = creer('div', { className: 'fenetre brouillon' }, creer('b', {}, BROUILLON.objet), creer('p', {}, BROUILLON.debut), vide, creer('p', {}, BROUILLON.fin));
  panneau.append(mail);
}

/** Le seul mail du matin. Le rapport s'ouvre sur l'écran de l'ordinateur. */
function rapport({ scene, panneau, suite }: Contexte): void {
  const bureau = trouver(scene, '.bureau');
  const ouvrir = () => {
    panneau.replaceChildren();
    ouvrirRapport(bureau, suite);
  };
  recevoirRapport(bureau, ouvrir);
  // Sur un téléphone tenu droit, le mail dessiné est trop petit pour être touché.
  panneau.append(creer('div', { className: 'fenetre portrait' }, creer('p', {}, RAPPORT.titre), bouton(BOITE_MATIN.ouvrir, ouvrir)));
}

function jeter({ etat, panneau, suite }: Contexte): void {
  const feuille = dessinerListe(etat);
  const derniere = trouver(feuille, 'ul:not(.notes) li:last-child');
  derniere.replaceChildren(bouton(derniere.textContent ?? '', () => suite(), 'jeter'));
  panneau.append(creer('div', { className: 'fenetre dernier-postit' }, feuille));
}

function rejouer({ panneau, suite }: Contexte): void {
  panneau.append(creer('div', { className: 'choix centre' }, creer('p', { className: 'fin' }, 'Fin'), bouton('Rejouer', () => suite(), 'option')));
}

export const ACTIVITES: Readonly<Record<Activite, (contexte: Contexte) => void>> = {
  login,
  multiprise: (contexte) => toucherMultiprise(contexte),
  fenetre,
  traverser,
  postits: jouerPostits,
  decrocher,
  icones: montrerIcones,
  sag: jouerAcces,
  feuille,
  brouillon,
  rapport,
  fiche: ouvrirFiche,
  jeter,
  rejouer,
};
