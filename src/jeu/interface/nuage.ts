// La bulle de pensée : un nuage tracé autour du texte, à sa taille exacte.
import { creer } from '../../commun/dom';

/** La longueur moyenne d'une bosse, et ce qui rend chacune différente de ses voisines. */
const BOSSE = 46;
const VARIATIONS = [1.25, 0.8, 1.05, 1.4, 0.75, 1.15, 0.9];
/** De combien le contour rentre dans la boîte, pour que les bosses n'en sortent pas. */
const MARGE = 11;

interface Point {
  x: number;
  y: number;
}

/** Le point situé à la fraction `t` du tour d'un ovale aux flancs aplatis. Plus l'angle est doux, moins la forme ressemble à un os. */
function surLeContour(t: number, largeur: number, hauteur: number): Point {
  const angle = t * 2 * Math.PI;
  const aplatir = (valeur: number) => Math.sign(valeur) * Math.abs(valeur) ** 0.62;
  return {
    x: largeur / 2 + aplatir(Math.cos(angle)) * (largeur / 2 - MARGE),
    y: hauteur / 2 + aplatir(Math.sin(angle)) * (hauteur / 2 - MARGE),
  };
}

const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

/** Fait le tour du contour et pose un point à chaque creux du nuage. */
function creux(largeur: number, hauteur: number): Point[] {
  const PAS = 240;
  const tour = Array.from({ length: PAS + 1 }, (_, i) => surLeContour(i / PAS, largeur, hauteur));
  const cumul = tour.map(((total) => (point: Point, i: number) => (total += i ? distance(point, tour[i - 1] ?? point) : 0))(0));
  const perimetre = cumul.at(-1) ?? 0;
  const nombre = Math.max(7, Math.round(perimetre / BOSSE));
  const tailles = Array.from({ length: nombre }, (_, i) => VARIATIONS[i % VARIATIONS.length] ?? 1);
  const total = tailles.reduce((somme, taille) => somme + taille, 0);
  let fait = 0;
  return tailles.map((taille) => {
    const cible = (fait / total) * perimetre;
    fait += taille;
    return tour[cumul.findIndex((longueur) => longueur >= cible)] ?? { x: 0, y: 0 };
  });
}

/** Le tracé SVG : un arc bombé vers l'extérieur entre deux creux voisins. */
export function tracerNuage(largeur: number, hauteur: number): string {
  const points = creux(largeur, hauteur);
  const arcs = points.map((point, i) => {
    const suivant = points[(i + 1) % points.length] ?? point;
    const rayon = (distance(point, suivant) * 0.56).toFixed(1);
    return `A${rayon} ${rayon} 0 0 1 ${suivant.x.toFixed(1)} ${suivant.y.toFixed(1)}`;
  });
  return `M${points[0]?.x.toFixed(1)} ${points[0]?.y.toFixed(1)}${arcs.join('')}Z`;
}

/** Une bulle de pensée. Son contour suit le texte, même quand la fenêtre change de taille. */
export function creerNuage(...enfants: (Node | string)[]): HTMLElement {
  const contour = creer('span', { className: 'contour' });
  const nuage = creer('div', { className: 'nuage' }, contour, ...enfants);
  const dessiner = () => {
    contour.innerHTML = `<svg aria-hidden="true"><path d="${tracerNuage(nuage.offsetWidth, nuage.offsetHeight)}"/></svg>`;
  };
  if ('ResizeObserver' in globalThis) new ResizeObserver(dessiner).observe(nuage);
  return nuage;
}
