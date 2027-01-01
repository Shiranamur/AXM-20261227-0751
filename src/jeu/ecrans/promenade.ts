// Axem Bot fait le tour de la pièce quand il ne parle pas. Les lieux qu'il visite sont dans `plans.ts`.
import { type Balade, faireLeTour, type Halte, melanger, tracer } from '../moteur/balade';

const RETOUR = 600;

export interface Promenade {
  /** Il repart de sa place, après sa pause. Sans effet s'il est déjà en route. */
  partir(): void;
  /** Il revient vite à sa place, d'où qu'il soit. */
  rappeler(): void;
  arreter(): void;
}

const immobile = () => globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

export function creerPromenade(axembot: HTMLElement, balade: Balade): Promenade {
  let tour: Animation | undefined;
  let derniere: readonly Halte[] | undefined;

  const faireUnTour = () => {
    const visites = melanger(balade.visites, derniere);
    derniere = visites.at(-1);
    const { poses, duree } = tracer(balade.base, faireLeTour(balade, visites));
    tour = axembot.animate?.(poses as unknown as Keyframe[], duree);
    if (tour) tour.onfinish = faireUnTour;
  };
  const arreter = () => {
    tour?.cancel();
    tour = undefined;
  };

  return {
    arreter,
    partir() {
      if (!tour && !immobile()) faireUnTour();
    },
    rappeler() {
      if (!tour) return;
      const depart = getComputedStyle(axembot).transform;
      arreter();
      axembot.animate([{ transform: depart }, { transform: 'none' }], { duration: RETOUR, easing: 'cubic-bezier(.3, 0, .2, 1.2)' });
    },
  };
}
