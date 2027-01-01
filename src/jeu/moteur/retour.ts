// Le retour d'une main lâchée : elle file vers sa place, puis son halo la freine sur la fin du chemin.
export interface Retour {
  /** La part du chemin qui reste à faire, de 1 à 0. */
  reste: number;
  /** La force du halo : 0 éteint, 1 normal, plus quand il freine. */
  energie: number;
}

/** Le freinage commence à cette part du chemin. */
export const ZONE_DE_FREIN = 0.2;
const FREINAGE = 750;
/** La force du halo au plus fort du freinage, et à quel moment. Au-delà de 1, deux anneaux de plus apparaissent. */
const ENERGIE_MAX = 2.1;
const SOMMET = 0.22;

const borner = (valeur: number) => Math.min(Math.max(valeur, 0), 1);
/** Plus elle vient de loin, plus elle met de temps, sans jamais traîner. */
const dureeDuVol = (distance: number) => Math.min(170 + distance * 0.4, 380);

function energie(freinage: number): number {
  if (freinage < SOMMET) return ENERGIE_MAX * Math.sin((Math.PI / 2) * (freinage / SOMMET));
  return 1 + ((ENERGIE_MAX - 1) * (1 + Math.cos(Math.PI * ((freinage - SOMMET) / (1 - SOMMET))))) / 2;
}

/** Où en est la main, `ms` après avoir été lâchée à `distance` pixels. Rien quand elle est arrivée. */
export function revenir(ms: number, distance: number): Retour | undefined {
  const vol = dureeDuVol(distance);
  if (ms < vol) return { reste: 1 - (1 - ZONE_DE_FREIN) * (borner(ms / vol) ** 2), energie: 0 };
  const freinage = (ms - vol) / FREINAGE;
  if (freinage >= 1) return undefined;
  return { reste: ZONE_DE_FREIN * (1 - freinage) ** 4, energie: energie(freinage) };
}
