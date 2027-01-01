// Regarder une chose de près : elle s'ouvre par-dessus tout le jeu, sans arrêter ce qui s'y passe.
import { bouton, creer, trouver } from '../../commun/dom';

/** Ouvre `contenu` devant la scène et rend la fonction qui le referme. Un clic, Échap ou « Fermer » le font aussi. */
export function regarderDePres(scene: Element | null, nom: string, ...contenu: HTMLElement[]): () => void {
  const vue = creer('div', { className: 'loupe' }, ...contenu);
  const fermer = () => vue.remove();
  vue.append(bouton('Fermer', fermer, 'fermer-loupe'));
  vue.setAttribute('role', 'dialog');
  vue.setAttribute('aria-label', nom);
  vue.addEventListener('click', fermer);
  vue.addEventListener('keydown', ({ key }) => key === 'Escape' && fermer());
  scene?.after(vue);
  trouver(vue, '.fermer-loupe').focus({ preventScroll: true });
  return fermer;
}
