import { bouton, creer } from '../../commun/dom';
import { aFait, lignesPostit, TITRE_POSTIT } from '../moteur/taches';
import type { Etat } from '../moteur/types';

export function dessinerListe(etat: Etat): HTMLElement {
  const lignes = lignesPostit(etat).map(({ texte, faite }) => creer('li', { className: faite ? 'faite' : '' }, `${faite ? '☑' : '☐'} ${texte}`));
  const notes = etat.notes.map((note) => creer('li', {}, note));
  return creer('div', { className: 'feuille' }, creer('b', {}, TITRE_POSTIT), creer('ul', {}, ...lignes), creer('ul', { className: 'notes' }, ...notes));
}

/** Le bouton post-it, toujours à l'écran une fois la mission reçue. */
export class BoutonPostit {
  private readonly contenu = creer('div', { className: 'contenu', hidden: true });
  private readonly declencheur = bouton('Post-it', () => this.basculer(), 'ouvrir-postit');
  readonly element = creer('div', { className: 'mon-postit', hidden: true }, this.declencheur, this.contenu);

  constructor() {
    this.declencheur.setAttribute('aria-expanded', 'false');
  }

  mettreAJour(etat: Etat): void {
    this.element.hidden = !aFait('mission')(etat);
    this.contenu.replaceChildren(dessinerListe(etat));
  }

  private basculer(): void {
    this.contenu.hidden = !this.contenu.hidden;
    this.declencheur.setAttribute('aria-expanded', String(!this.contenu.hidden));
  }
}
