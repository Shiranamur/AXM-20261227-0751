import { expect, it } from 'vitest';
import { delaiMail, delaiRelance, delaiVacillement, MONTEE, pression, REPIT } from '../../../src/jeu/moteur/pression';

const suite = (...valeurs: number[]) => () => valeurs.shift() ?? 0.5;

it('laisse un répit, monte de 0 à 1, puis reste au maximum', () => {
  expect([0, REPIT, REPIT + MONTEE / 2, REPIT + MONTEE, MONTEE * 3].map(pression)).toEqual([0, 0, 0.5, 1, 1]);
});

it('rapproche tout quand la pression monte', () => {
  for (const delai of [delaiMail, delaiVacillement]) expect(delai(1, suite())).toBeLessThan(delai(0, suite()) / 3);
});

it('ajoute des rafales de mails, jamais au début', () => {
  expect(delaiMail(1, suite(0.1, 0))).toBe(120);
  expect(delaiMail(0, suite(0, 0))).toBe(2250);
});

it('relance les appels après 10 s, 5 s, 5 s, 3 s, puis toujours 2 s', () => {
  expect([1, 2, 3, 4, 5, 20].map(delaiRelance)).toEqual([10000, 5000, 5000, 3000, 2000, 2000]);
});
