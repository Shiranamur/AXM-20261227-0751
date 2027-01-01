import { expect, it } from 'vitest';
import { tracerNuage } from '../../../src/jeu/interface/nuage';

const nombres = (trace: string) => [...trace.matchAll(/0 0 1 ([\d.-]+) ([\d.-]+)/g)].map(([, x, y]) => [Number(x), Number(y)] as const);

it('le nuage reste dans sa boîte et gagne des bosses avec la taille', () => {
  for (const [largeur, hauteur] of [[140, 70], [520, 80], [600, 160]] as const) {
    for (const [x, y] of nombres(tracerNuage(largeur, hauteur))) {
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThanOrEqual(largeur);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThanOrEqual(hauteur);
    }
  }
  expect(nombres(tracerNuage(600, 160)).length).toBeGreaterThan(nombres(tracerNuage(140, 70)).length);
});
