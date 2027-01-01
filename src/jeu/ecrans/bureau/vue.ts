// Ce que le code ajoute au dessin du bureau : la vue derrière la vitre, et les câbles.
import { visuel } from '../visuel';

/** L'immeuble d'AXEM, recadré à la taille de la vitre : la nuit, puis le dernier matin. */
export const dessinerVue = () => [visuel('vue-fenetre', 'de-nuit'), visuel('vue-matin', 'de-jour')];

/** Ses fenêtres allumées, sur fond noir : elles brillent par-dessus l'obscurité de la pièce. */
export const dessinerEtage = () => visuel('etage-axem');

const cable = (trace: string, epaisseur: number, couleur: string) =>
  `<path d="${trace}" stroke="#23221f" stroke-width="${epaisseur}"/><path d="${trace}" stroke="${couleur}" stroke-width="${epaisseur * 0.55}"/>`;

/** Une fiche enfoncée dans une prise : un petit cylindre, vu d'au-dessus. */
const fiche = (x: number, y: number, couleur: string) => `<g transform="translate(${x} ${y}) scale(.8)" stroke="#23221f" stroke-width="2.5">
  <path d="M-17 -15V0A17 12 0 0 0 17 0V-15Z" fill="${couleur}"/><ellipse cy="-15" rx="17" ry="12" fill="${couleur}"/>
  <path d="M-11 -2v7M-6 0v8M-1 1v8" stroke-width="1.2" opacity=".6"/></g>`;

/**
 * Le câble de la lampe jusqu'à la multiprise, et celui de la multiprise, qui tombe derrière le bureau.
 * L'écran cache son propre câble. Repère : l'image entière, en 1600 × 900. Si la multiprise change de place, ces tracés changent aussi.
 */
export const dessinerCables = (): string => `<svg viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true">
  <g fill="none">${cable('M1220 464C1240 458 1256 462 1260 490', 8, '#4e4d49')}</g>
  <g fill="none">${cable('M1264 532C1240 582 1195 604 1170 582S1149 515 1159 478', 6, '#8d8672')}</g>${fiche(1161, 488, '#8d8672')}</svg>`;
