// Affiche un dessin de assets/, ou une surface unie pour un nom sans dessin.
import { creer } from '../../commun/dom';

const IMAGES = import.meta.glob<string>('../assets/**/*.{png,jpg,webp,svg}', { eager: true, query: '?url', import: 'default' });

const nomDe = (chemin: string) => chemin.replace(/^.*\/|\.\w+$/g, '');
const PAR_NOM = new Map(Object.entries(IMAGES).map(([chemin, url]) => [nomDe(chemin), url]));

export const adresse = (nom: string): string | undefined => PAR_NOM.get(nom);

/** `secours` : un dessin existant à montrer tant que le vrai n'est pas prêt. */
export function visuel(nom: string, classe = '', secours = ''): HTMLElement {
  const src = adresse(nom) ?? adresse(secours);
  if (src) return creer('img', { src, alt: '', className: `visuel ${classe}`, draggable: false });
  return creer('div', { className: `visuel uni ${classe}` });
}
