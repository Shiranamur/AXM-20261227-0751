import { expect, it } from 'vitest';
import { PLANS } from '../../../src/jeu/ecrans/plans';
import { expressions } from '../../../src/jeu/ecrans/visages';
import { adresse } from '../../../src/jeu/ecrans/visuel';

const dessinsDe = (nom: string) => {
  const visages = expressions(nom).map(([, dessin]) => dessin);
  return visages.length ? visages : [nom];
};

it('seule la table de Nadia n’a pas de dessin', () => {
  const noms = Object.values(PLANS).flatMap(({ decor, elements = [] }) => [decor, ...elements.flatMap(({ nom }) => dessinsDe(nom))]);
  expect([...new Set(noms.filter((nom) => !adresse(nom)))]).toEqual(['table-nue']);
});
