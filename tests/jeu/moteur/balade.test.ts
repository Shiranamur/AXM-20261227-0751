import { expect, it } from 'vitest';
import { type Balade, faireLeTour, melanger, tracer } from '../../../src/jeu/moteur/balade';

const BASE = { x: 50, y: 80, pause: 5000 };
const CACHETTE = { x: 20, y: 40, taille: 0.5, derriere: true, pause: 3000 };
const BALADE: Balade = { base: BASE, passage: { x: 50, y: 40 }, visites: [[CACHETTE]] };

it('visite tous les lieux, sans recommencer par le dernier', () => {
  expect(melanger(['a', 'b', 'c'], 'c').sort()).toEqual(['a', 'b', 'c']);
  expect(melanger(['a', 'b', 'c'], 'a', () => 0)).toEqual(['b', 'c', 'a']);
});

it('attend à sa place, passe derrière le meuble, puis revient', () => {
  const { poses, duree } = tracer(BASE, faireLeTour(BALADE, BALADE.visites));
  const temps = poses.map(({ offset }) => offset * duree);
  expect(temps[1]).toBeCloseTo(5000);
  const cache = poses.findIndex(({ transform }) => transform.includes('scale(0.5)'));
  expect(temps[cache + 1]! - temps[cache]!).toBeCloseTo(3000);
  expect([poses[0]!.zIndex, poses[cache]!.zIndex, poses.at(-1)!.zIndex]).toEqual([0, -1, 0]);
  expect(poses.at(-1)).toMatchObject({ offset: 1, transform: poses[0]!.transform });
  expect(temps).toEqual([...temps].sort((a, b) => a - b));
});
