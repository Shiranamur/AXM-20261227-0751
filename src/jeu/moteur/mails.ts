// L'ordre des mails de l'intro.
import type { Hasard } from './pression';

export function melanger<T>(liste: readonly T[], hasard: Hasard): T[] {
  return liste
    .map((valeur) => ({ valeur, rang: hasard() }))
    .sort((a, b) => a.rang - b.rang)
    .map(({ valeur }) => valeur);
}

/** Glisse un mail ordinaire entre chaque groupe de l'histoire, puis enchaîne avec tous les autres. */
export function ordonner<T>(histoire: readonly (readonly T[])[], autres: readonly T[], hasard: Hasard): T[] {
  const melanges = melanger(autres, hasard);
  const debut = histoire.flatMap((groupe, i) => [...groupe, ...melanges.slice(i, i + 1)]);
  return [...debut, ...melanges.slice(histoire.length)];
}
