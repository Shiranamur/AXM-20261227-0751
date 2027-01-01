// La pression de l'intro : un moment de calme, puis elle monte de 0 à 1 et reste au maximum.
// Tout le reste (mails, lampe, grésillement) en dépend. Durées en millisecondes.
export type Hasard = () => number;

export const REPIT = 10000;
export const MONTEE = 50000;

export const pression = (ecoule: number): number => Math.min(1, Math.max(0, (ecoule - REPIT) / MONTEE));

const entre = (debut: number, fin: number, niveau: number) => debut + (fin - debut) * niveau;

/** Le délai avant le mail suivant : de plus en plus court, irrégulier, avec des rafales quand la pression monte. */
export function delaiMail(niveau: number, hasard: Hasard): number {
  if (hasard() < 0.25 * niveau) return 120 + hasard() * 160;
  return entre(4500, 650, niveau) * (0.5 + hasard());
}

const RELANCES = [10000, 5000, 5000, 3000];
const RELANCE_FINALE = 2000;

/** Le répit après un appel raccroché : 10 secondes, 5, 5, 3, puis toujours 2. */
export const delaiRelance = (appelsFinis: number): number => RELANCES[appelsFinis - 1] ?? RELANCE_FINALE;

export const delaiVacillement = (niveau: number, hasard: Hasard): number => entre(4000, 400, niveau) + hasard() * 900;
