/** Une place dans l'image, en % de sa largeur et de sa hauteur. */
export interface Cadre {
  x: number;
  y: number;
  l: number;
  h: number;
}

export function cadrer(element: HTMLElement, { x, y, l, h }: Cadre): HTMLElement {
  Object.assign(element.style, { left: `${x}%`, top: `${y}%`, width: `${l}%`, height: `${h}%` });
  return element;
}
