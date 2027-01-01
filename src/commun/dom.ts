type Enfant = Node | string;

/** Crée un élément. Les textes sont insérés comme du texte, jamais comme du HTML. */
export function creer<B extends keyof HTMLElementTagNameMap>(
  balise: B,
  proprietes: Partial<HTMLElementTagNameMap[B]> = {},
  ...enfants: Enfant[]
): HTMLElementTagNameMap[B] {
  const element = Object.assign(document.createElement(balise), proprietes);
  element.append(...enfants);
  return element;
}

export function bouton(texte: string, action: () => void, className = 'bouton'): HTMLButtonElement {
  const element = creer('button', { type: 'button', className }, texte);
  element.addEventListener('click', action);
  return element;
}

export function trouver<T extends HTMLElement = HTMLElement>(racine: ParentNode, selecteur: string): T {
  const trouve = racine.querySelector<T>(selecteur);
  if (!trouve) throw new Error(`Élément introuvable : ${selecteur}`);
  return trouve;
}

export const attendre = (ms: number) => new Promise<void>((suite) => setTimeout(suite, ms));
