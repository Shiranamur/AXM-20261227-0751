// Un objet du décor que le joueur peut toucher. Il apporte son dessin, sa lumière et sa zone de clic :
// le poser ailleurs ne demande qu'une place dans l'image. Son apparence est dans objets.css.
import { creer } from '../../../commun/dom';
import { type Cadre, cadrer } from '../cadre';
import { visuel } from '../visuel';
import './objets.css';

/** Les couches d'un décor où un objet pose ses morceaux. */
export interface Couches {
  dessins: HTMLElement;
  /** La carte de lumière, multipliée sur le décor. Seuls les décors de nuit en ont une. */
  lumieres?: HTMLElement;
  /** Ce qui brille par-dessus tout. */
  lueurs: HTMLElement;
  boutons: HTMLElement;
}

/** Un décor simple n'a qu'une couche : tout va au même endroit. */
export const couchesSimples = (vue: HTMLElement): Couches => ({ dessins: vue, lueurs: vue, boutons: vue });

export interface Objet {
  bouton: HTMLButtonElement;
  /** Met ou enlève un état (« sonne », « eteinte »…) sur tous les morceaux de l'objet. */
  marquer(etat: string, actif: boolean): void;
  /** Règle une lumière de l'objet, ou la rend au décor. */
  regler(lumiere: string, niveau?: number): void;
}

/** `etiquette` dit ce que fait le clic. `nom` choisit le dessin dans assets/objets et le style dans objets.css. */
export function creerObjet(nom: string, etiquette: string, cadre: Cadre, { dessins, lumieres, lueurs, boutons }: Couches): Objet {
  const poser = <T extends HTMLElement>(element: T, couche?: HTMLElement): T => {
    couche?.append(cadrer(element, cadre));
    return element;
  };
  const bouton = creer('button', { type: 'button', className: `toucher ${nom}` });
  bouton.setAttribute('aria-label', etiquette);
  const morceaux = [
    poser(visuel(nom, `objet objet-${nom}`), dessins),
    poser(creer('i', { className: `lumiere lumiere-${nom}` }), lumieres),
    poser(creer('i', { className: `lueur lueur-${nom}` }), lueurs),
    poser(bouton, boutons),
  ];
  return {
    bouton,
    marquer: (etat, actif) => morceaux.forEach((morceau) => morceau.classList.toggle(etat, actif)),
    regler: (lumiere, niveau) => morceaux.forEach((morceau) => morceau.style.setProperty(lumiere, niveau === undefined ? '' : String(niveau))),
  };
}
