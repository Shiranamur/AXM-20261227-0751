import { expect, it } from 'vitest';
import { revenir, ZONE_DE_FREIN } from '../../../src/jeu/moteur/retour';

const film = Array.from({ length: 200 }, (_, i) => revenir(i * 10, 200)).filter((etape) => etape !== undefined);

it('revient sans jamais dépasser sa place ni repartir en arrière', () => {
  expect(film[0]!.reste).toBe(1);
  expect(film.every(({ reste }, i) => reste >= 0 && reste <= (film[i - 1]?.reste ?? 1))).toBe(true);
  expect(film.at(-1)!.reste).toBeCloseTo(0, 3);
  expect(revenir(5000, 200)).toBeUndefined();
});

it('le halo reste éteint pendant le vol, grandit pendant le freinage, puis redevient normal', () => {
  const enVol = film.filter(({ reste }) => reste > ZONE_DE_FREIN);
  const freine = film.filter(({ reste }) => reste < ZONE_DE_FREIN);
  expect(enVol.every(({ energie }) => energie === 0)).toBe(true);
  expect(Math.max(...freine.map(({ energie }) => energie))).toBeGreaterThan(2);
  expect(freine.at(-1)!.energie).toBeCloseTo(1, 1);
  expect(freine.length).toBeGreaterThan(enVol.length); // Le freinage dure plus longtemps que le vol.
});
