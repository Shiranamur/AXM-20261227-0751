// Le trajet d'une balade : une suite de haltes, parcourue à vitesse constante.
/** Une place dans l'image : le centre, en %, et la taille par rapport à la place de base. */
export interface Halte {
  x: number;
  y: number;
  taille?: number;
  /** Il passe derrière le meuble de devant. */
  derriere?: boolean;
  /** Le temps d'arrêt, en ms. */
  pause?: number;
  /** En degrés. */
  penche?: number;
}

export interface Balade {
  /** Là où il attend, avant et après chaque tour. */
  base: Halte;
  /** Le point par lequel il passe entre deux visites, pour ne pas traverser les gens. */
  passage: Halte;
  visites: readonly (readonly Halte[])[];
}

export interface Pose {
  offset: number;
  transform: string;
  zIndex: number;
  easing: string;
}

/** En centièmes de la largeur de l'image, par seconde. */
const VITESSE = 17;
const PAS_LE_PLUS_COURT = 450;
/** L'image est en 16:9 : 1 % de sa hauteur vaut 0,5625 % de sa largeur. */
const HAUTEUR = 0.5625;

const dureeEntre = (a: Halte, b: Halte) => Math.max((Math.hypot(b.x - a.x, (b.y - a.y) * HAUTEUR) / VITESSE) * 1000, PAS_LE_PLUS_COURT);
const profondeur = (a: Halte, b: Halte = a) => (a.derriere || b.derriere ? -1 : 0);

/** Mélange les visites, sans refaire en premier celle qui vient de finir. */
export function melanger<T>(visites: readonly T[], derniere?: T, hasard = Math.random): T[] {
  const reste = [...visites];
  const ordre: T[] = [];
  while (reste.length) ordre.push(...reste.splice(Math.floor(hasard() * reste.length), 1));
  if (ordre[0] === derniere) ordre.push(...ordre.splice(0, 1));
  return ordre;
}

/** Un tour complet : la base, chaque visite, puis la base. */
export const faireLeTour = ({ base, passage }: Balade, visites: readonly (readonly Halte[])[]): Halte[] => [
  base,
  ...visites.flatMap((visite) => [passage, ...visite]),
  passage,
  { ...base, pause: 0 },
];

/** Les poses de l'animation, comptées depuis la base, et sa durée. */
export function tracer(base: Halte, haltes: readonly Halte[]): { poses: Pose[]; duree: number } {
  const poses: Pose[] = [];
  let temps = 0;
  const poser = (halte: Halte, zIndex: number, easing: string) => {
    const { x, y, taille = 1, penche = 0 } = halte;
    const transform = `translate(${(x - base.x).toFixed(2)}cqw, ${((y - base.y) * HAUTEUR).toFixed(2)}cqw) scale(${taille}) rotate(${penche}deg)`;
    poses.push({ offset: temps, transform, zIndex, easing });
  };
  haltes.forEach((halte, i) => {
    const avant = haltes[i - 1];
    if (avant) temps += dureeEntre(avant, halte);
    poser(halte, profondeur(halte, avant), 'linear');
    temps += halte.pause ?? 0;
    poser(halte, profondeur(halte, haltes[i + 1]), 'ease-in-out');
  });
  return { poses: poses.map((pose) => ({ ...pose, offset: Math.min(pose.offset / temps, 1) })), duree: temps };
}
