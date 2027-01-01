// Le tableur de l'intro : le compteur descend jusqu'à 1, et corriger la dernière erreur en ramène encore plus.

export const ERREURS = ['#REF!', '#DIV/0!', '#N/A', '#VALEUR!', '#NOM?', '######', '#NUL!', '#NOMBRE!'] as const;
export type Erreur = (typeof ERREURS)[number];

/** Une cellule contient une erreur, ou rien quand elle est bonne. */
export type Tableur = readonly (Erreur | undefined)[];

const erreur = (numero: number) => ERREURS[numero % ERREURS.length];

export const nouveauTableur = (taille: number): Tableur =>
  Array.from({ length: taille }, (_, i) => (i % 5 === 2 ? erreur(Math.floor(i / 5)) : undefined));

export const compterErreurs = (tableur: Tableur): number => tableur.filter(Boolean).length;

const RECHUTE = { debut: 6, hausse: 2, maximum: 16 };
const PAS = 7; // Premier avec 20, la taille du tableur : chaque erreur tombe sur une cellule différente.

/** 6 erreurs à la première rechute, puis 8, 10… La cellule qui vient d'être corrigée reste juste. */
function rechuter(tableur: Tableur, cellule: number, rechutes: number): Tableur {
  const nombre = Math.min(RECHUTE.debut + RECHUTE.hausse * rechutes, RECHUTE.maximum);
  const suivant = [...tableur];
  for (let i = 1; i <= nombre; i++) suivant[(cellule + i * PAS) % tableur.length] = erreur(i + rechutes);
  return suivant;
}

/** `rechutes` : combien de fois la dernière erreur a déjà été corrigée. */
export function corriger(tableur: Tableur, cellule: number, rechutes = 0): Tableur {
  if (!tableur[cellule]) return tableur;
  const suivant = tableur.map((valeur, i) => (i === cellule ? undefined : valeur));
  return compterErreurs(suivant) ? suivant : rechuter(suivant, cellule, rechutes);
}
