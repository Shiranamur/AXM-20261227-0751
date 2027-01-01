import { expect, it } from 'vitest';
import { melanger, ordonner } from '../../../src/jeu/moteur/mails';

const suite = (...valeurs: number[]) => () => valeurs.shift() ?? 0.5;

it('mélange sans rien perdre', () => {
  expect(melanger(['a', 'b', 'c'], suite(0.9, 0.1, 0.5))).toEqual(['b', 'c', 'a']);
});

it('garde les groupes de l’histoire soudés, au début', () => {
  expect(ordonner([['1'], ['2', '3']], ['a', 'b', 'c'], suite(0.1, 0.2, 0.3))).toEqual(['1', 'a', '2', '3', 'b', 'c']);
});
