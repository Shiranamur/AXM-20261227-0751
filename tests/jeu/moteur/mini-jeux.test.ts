import { describe, expect, it } from 'vitest';
import { AUTORISATIONS } from '../../../src/jeu/contenu/4-technique';
import { basculer, demander } from '../../../src/jeu/moteur/acces';
import { nouveauxPostits, placer, postitAide, postitsFinis } from '../../../src/jeu/moteur/postits';
import { compterErreurs, corriger, nouveauTableur } from '../../../src/jeu/moteur/tableur';
import { couloirOuvert, lignesPostit } from '../../../src/jeu/moteur/taches';
import { nouvellePartie } from '../../../src/jeu/moteur/moteur';

describe('les post-it de Nadia', () => {
  it('accepte un post-it à sa place et refuse les autres', () => {
    const juste = placer(nouveauxPostits(), 2, 2);
    expect(juste).toEqual({ juste: true, partie: { places: [2], erreurs: 0 } });
    expect(placer(juste.partie, 0, 4)).toEqual({ juste: false, partie: { places: [2], erreurs: 1 } });
  });

  it('aide après trois erreurs, puis cesse d’aider', () => {
    let partie = placer(nouveauxPostits(), 0, 0).partie;
    for (let i = 0; i < 2; i++) partie = placer(partie, 4, 1).partie;
    expect(postitAide(partie, 5)).toBeUndefined();
    partie = placer(partie, 4, 1).partie;
    expect(postitAide(partie, 5)).toBe(1);
    expect(postitAide(placer(partie, 1, 1).partie, 5)).toBeUndefined();
  });

  it('se termine quand tout est placé', () => {
    expect(postitsFinis({ places: [0, 1, 2, 3], erreurs: 0 }, 5)).toBe(false);
    expect(postitsFinis({ places: [4, 1, 2, 3, 0], erreurs: 0 }, 5)).toBe(true);
  });
});

describe('le Scoped Access Granter 3000', () => {
  const permises = AUTORISATIONS.filter(({ permise }) => permise).map(({ id }) => id);

  it('valide les quatre accès, pas un de plus ni de moins', () => {
    expect(permises).toHaveLength(4);
    expect(demander(permises, AUTORISATIONS)).toBe('validee');
    expect(demander(permises.slice(1), AUTORISATIONS)).toBe('incomplete');
    expect(demander([...permises, 'pdg'], AUTORISATIONS)).toBe('incomplete');
  });

  it('coche et décoche', () => {
    expect(basculer([], 'mails')).toEqual(['mails']);
    expect(basculer(['mails', 'pdg'], 'mails')).toEqual(['pdg']);
  });
});

it('le tableur descend à une erreur, puis la dernière correction en ramène toujours plus', () => {
  let tableur = nouveauTableur(20);
  expect(new Set(tableur.filter(Boolean)).size).toBe(4); // Quatre erreurs différentes dès le début.
  expect(corriger(tableur, 3)).toEqual(tableur); // Une cellule juste ne change rien.
  const departs = [6, 8, 10, 12, 14, 16, 16].map((_, rechutes) => {
    while (compterErreurs(tableur) > 1) {
      const avant = compterErreurs(tableur);
      tableur = corriger(tableur, tableur.findIndex(Boolean), rechutes);
      expect(compterErreurs(tableur)).toBe(avant - 1);
    }
    const derniere = tableur.findIndex(Boolean);
    tableur = corriger(tableur, derniere, rechutes);
    expect(tableur[derniere]).toBeUndefined();
    return compterErreurs(tableur);
  });
  expect(departs).toEqual([6, 8, 10, 12, 14, 16, 16]);
});

describe('la liste des tâches', () => {
  const etat = nouvellePartie('openspace');

  it('ouvre le couloir seulement après Nadia et Marc', () => {
    expect(couloirOuvert(etat)).toBe(false);
    expect(couloirOuvert({ ...etat, taches: ['compta'] })).toBe(false);
    expect(couloirOuvert({ ...etat, taches: ['compta', 'client'] })).toBe(true);
  });

  it('ajoute la clé, puis le dernier geste, au bon moment', () => {
    expect(lignesPostit(etat)).toHaveLength(3);
    const complete = lignesPostit({ ...etat, taches: ['client'], faits: ['porte-vue', 'cle', 'fin'] });
    expect(complete.map(({ faite }) => faite)).toEqual([true, false, false, true, false]);
    expect(complete.at(-1)?.texte).toBe('Jeter ce post-it');
  });
});
